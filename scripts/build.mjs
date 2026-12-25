import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';
import { minify } from 'terser';
import archiver from 'archiver';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

const paths = {
  cssSrc: path.join(rootDir, 'src/sass'),
  cssOut: path.join(rootDir, 'assets/css'),
  jsSrc: path.join(rootDir, 'src/js'),
  jsOut: path.join(rootDir, 'assets/js'),
  fontSrc: path.join(rootDir, 'src/font'),
  fontOut: path.join(rootDir, 'assets/font'),
  distOut: path.join(rootDir, 'dist'),
  nodeModules: path.join(rootDir, 'node_modules')
};

const cssEntries = [
  { in: 'style.scss', out: 'style.css' },
  { in: 'gitalk.scss', out: 'gitalk.css' }
];

const mainJsInputs = [
  path.join(paths.jsSrc, 'libs/reframe.min.js'),
  path.join(paths.nodeModules, 'han-css/dist/han.min.js'),
  path.join(paths.jsSrc, 'script.js')
];

const hljsInput = path.join(paths.jsSrc, 'libs/highlight.pack.js');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function buildCss({ isDev = false } = {}) {
  ensureDir(paths.cssOut);

  for (const entry of cssEntries) {
    const inputFile = path.join(paths.cssSrc, entry.in);
    const outputFile = path.join(paths.cssOut, entry.out);
    const mapFile = `${outputFile}.map`;

    const result = sass.compile(inputFile, {
      loadPaths: [paths.cssSrc, paths.nodeModules],
      style: isDev ? 'expanded' : 'compressed',
      sourceMap: isDev
    });

    if (isDev && result.sourceMap) {
      fs.writeFileSync(mapFile, JSON.stringify(result.sourceMap), 'utf8');
      fs.writeFileSync(
        outputFile,
        `${result.css}\n/*# sourceMappingURL=${path.basename(mapFile)} */\n`,
        'utf8'
      );
    } else {
      fs.writeFileSync(outputFile, result.css, 'utf8');
      if (fs.existsSync(mapFile)) {
        fs.rmSync(mapFile);
      }
    }

    const size = fs.statSync(outputFile).size;
    console.log(`[css] assets/css/${entry.out} (${formatKB(size)})`);
  }
}

async function buildJs({ isDev = false } = {}) {
  ensureDir(paths.jsOut);

  // 1. Main bundle (reframe + han + akira script)
  const bundleSources = {};
  for (const file of mainJsInputs) {
    bundleSources[path.relative(rootDir, file)] = fs.readFileSync(file, 'utf8');
  }

  const mainResult = await minify(bundleSources, {
    compress: !isDev,
    mangle: !isDev,
    format: { comments: false }
  });

  if (!mainResult.code) {
    throw new Error('Failed to build assets/js/script.js');
  }

  const mainOut = path.join(paths.jsOut, 'script.js');
  fs.writeFileSync(mainOut, mainResult.code, 'utf8');
  console.log(`[js]  assets/js/script.js (${formatKB(fs.statSync(mainOut).size)})`);

  // 2. Lazy-loaded Highlight.js bundle
  const hljsSource = fs.readFileSync(hljsInput, 'utf8');
  const hljsResult = await minify(hljsSource, {
    compress: !isDev,
    mangle: !isDev,
    format: { comments: false }
  });

  if (!hljsResult.code) {
    throw new Error('Failed to build assets/js/highlight.min.js');
  }

  const hljsOut = path.join(paths.jsOut, 'highlight.min.js');
  fs.writeFileSync(hljsOut, hljsResult.code, 'utf8');
  console.log(`[js]  assets/js/highlight.min.js (${formatKB(fs.statSync(hljsOut).size)})`);
}

function copyAssets() {
  ensureDir(paths.fontOut);
  ensureDir(path.join(paths.cssOut, 'font'));
  ensureDir(paths.jsOut);

  fs.cpSync(paths.fontSrc, paths.fontOut, { recursive: true });
  fs.cpSync(
    path.join(paths.nodeModules, 'han-css/dist/font'),
    path.join(paths.cssOut, 'font'),
    { recursive: true }
  );
  fs.copyFileSync(
    path.join(paths.nodeModules, 'han-css/dist/han.min.css'),
    path.join(paths.cssOut, 'han.min.css')
  );
  fs.copyFileSync(
    path.join(paths.nodeModules, 'gitalk/dist/gitalk.min.js'),
    path.join(paths.jsOut, 'gitalk.min.js')
  );

  console.log('[copy] fonts, han.min.css, gitalk.min.js');
}

function clean() {
  fs.rmSync(paths.distOut, { recursive: true, force: true });
  console.log('[clean] removed dist/');
}

async function buildAll({ isDev = false } = {}) {
  const start = performance.now();
  buildCss({ isDev });
  copyAssets();
  await buildJs({ isDev });
  console.log(`[done] ${isDev ? 'dev' : 'prod'} build finished in ${Math.round(performance.now() - start)}ms`);
}

async function buildZip() {
  await buildAll({ isDev: false });
  ensureDir(paths.distOut);

  const archivePath = path.join(paths.distOut, `${pkg.name}.zip`);
  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(archivePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', resolve);
    archive.on('error', reject);

    archive.pipe(output);
    archive.glob('**/*', {
      cwd: rootDir,
      dot: false,
      ignore: [
        'node_modules/**',
        'src/**',
        'scripts/**',
        'dist/**',
        '.git/**',
        '.gitignore',
        '.DS_Store',
        '.DS_store',
        'package-lock.json',
        'assets/css/*.map'
      ]
    });
    archive.finalize();
  });

  console.log(`[zip] dist/${pkg.name}.zip (${formatKB(fs.statSync(archivePath).size)})`);
}

function debounce(fn, delay) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

async function watchMode() {
  await buildAll({ isDev: true });
  console.log('[watch] watching src/sass and src/js...');

  const rebuildCss = debounce(() => {
    try {
      buildCss({ isDev: true });
    } catch (err) {
      console.error('[css error]', err.message);
    }
  }, 100);

  const rebuildJs = debounce(async () => {
    try {
      await buildJs({ isDev: true });
    } catch (err) {
      console.error('[js error]', err.message);
    }
  }, 100);

  fs.watch(paths.cssSrc, { recursive: true }, rebuildCss);
  fs.watch(paths.jsSrc, { recursive: true }, rebuildJs);
}

const command = process.argv[2] || 'build';

switch (command) {
  case 'build':
    await buildAll({ isDev: false });
    break;
  case 'dev':
    await watchMode();
    break;
  case 'zip':
    await buildZip();
    break;
  case 'clean':
    clean();
    break;
  default:
    console.error(`Unknown command: ${command}`);
    process.exit(1);
}

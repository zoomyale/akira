(function () {
  'use strict';

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      // Ignore storage errors in restricted environments
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Ignore storage errors in restricted environments
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var html = document.documentElement;

    /* ========================================================================
       Preload Ghost sodo-search stylesheet to eliminate first-click delay
       ======================================================================== */
    var sodoScript = document.querySelector('script[data-sodo-search]');
    if (sodoScript && sodoScript.dataset && sodoScript.dataset.styles) {
      var stylesUrl = sodoScript.dataset.styles;
      var preloadLink = document.createElement('link');
      preloadLink.rel = 'preload';
      preloadLink.as = 'style';
      preloadLink.href = stylesUrl;
      document.head.appendChild(preloadLink);
    }

    /* ========================================================================
       Menu
       ======================================================================== */
    var menu = document.getElementById('menu');
    var navMenu = document.querySelector('.nav-menu');
    var navClose = document.querySelector('.nav-close');

    function toggleMenu() {
      html.classList.toggle('menu-active');
    }

    function closeMenu() {
      html.classList.remove('menu-active');
    }

    if (menu) menu.addEventListener('click', toggleMenu);
    if (navMenu) navMenu.addEventListener('click', toggleMenu);
    if (navClose) navClose.addEventListener('click', toggleMenu);

    window.addEventListener('resize', closeMenu, { passive: true });
    window.addEventListener('orientationchange', closeMenu);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && html.classList.contains('menu-active')) {
        closeMenu();
      }
    });

    /* ========================================================================
       Parallax Cover
       ======================================================================== */
    var cover = document.querySelector('.cover');
    if (cover) {
      var coverHeight = cover.offsetHeight;
      var coverTicking = false;

      function updateParallax() {
        var scrollTop = window.scrollY || html.scrollTop || 0;
        var coverPosition = scrollTop > 0 ? Math.floor(scrollTop * 0.25) : 0;
        cover.style.transform = 'translate3d(0, ' + coverPosition + 'px, 0)';
        if (scrollTop < coverHeight) {
          html.classList.add('cover-active');
        } else {
          html.classList.remove('cover-active');
        }
      }

      function onCoverScroll() {
        if (!coverTicking) {
          coverTicking = true;
          window.requestAnimationFrame(function () {
            updateParallax();
            coverTicking = false;
          });
        }
      }

      function onCoverResize() {
        coverHeight = cover.offsetHeight;
        onCoverScroll();
      }

      updateParallax();
      window.addEventListener('scroll', onCoverScroll, { passive: true });
      window.addEventListener('resize', onCoverResize, { passive: true });
      window.addEventListener('orientationchange', onCoverResize);
    }

    /* ========================================================================
       Gallery
       ======================================================================== */
    var galleryImages = document.querySelectorAll('.kg-gallery-image img');
    galleryImages.forEach(function (image) {
      var container = image.closest('.kg-gallery-image');
      if (container && image.hasAttribute('width') && image.hasAttribute('height')) {
        var width = parseFloat(image.getAttribute('width'));
        var height = parseFloat(image.getAttribute('height'));
        if (width > 0 && height > 0) {
          container.style.flex = (width / height) + ' 1 0%';
        }
      }
    });

    /* ========================================================================
       Theme Switcher & Ghost Comments Theme Sync
       ======================================================================== */
    var themeToggle = document.querySelector('.js-theme');
    var themeText = themeToggle ? themeToggle.querySelector('.theme-text') : null;
    var darkMediaQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

    function syncCommentsTheme() {
      var commentsScript = document.querySelector('script[data-ghost-comments]');
      if (!commentsScript) return;

      var mode = 'light';
      if (html.classList.contains('theme-dark')) {
        mode = 'dark';
      } else if (html.classList.contains('theme-light')) {
        mode = 'light';
      } else if (darkMediaQuery && darkMediaQuery.matches) {
        mode = 'dark';
      }

      if (commentsScript.getAttribute('data-color-scheme') !== mode) {
        commentsScript.setAttribute('data-color-scheme', mode);
      }

      var computedAccent = getComputedStyle(html).getPropertyValue('--ghost-accent-color').trim();
      if (computedAccent && commentsScript.getAttribute('data-accent-color') !== computedAccent) {
        commentsScript.setAttribute('data-accent-color', computedAccent);
      }
    }

    function applySystemTheme() {
      html.classList.remove('theme-dark', 'theme-light');
      storageRemove('akira_theme');
      if (themeText) {
        themeText.textContent = themeToggle.getAttribute('data-system');
      }
      syncCommentsTheme();
    }

    function applyDarkTheme() {
      html.classList.remove('theme-light');
      html.classList.add('theme-dark');
      storageSet('akira_theme', 'dark');
      if (themeText) {
        themeText.textContent = themeToggle.getAttribute('data-dark');
      }
      syncCommentsTheme();
    }

    function applyLightTheme() {
      html.classList.remove('theme-dark');
      html.classList.add('theme-light');
      storageSet('akira_theme', 'light');
      if (themeText) {
        themeText.textContent = themeToggle.getAttribute('data-light');
      }
      syncCommentsTheme();
    }

    if (themeToggle) {
      switch (storageGet('akira_theme')) {
        case 'dark':
          applyDarkTheme();
          break;
        case 'light':
          applyLightTheme();
          break;
        default:
          applySystemTheme();
          break;
      }

      themeToggle.addEventListener('click', function (e) {
        e.preventDefault();
        if (!html.classList.contains('theme-dark') && !html.classList.contains('theme-light')) {
          applyDarkTheme();
        } else if (html.classList.contains('theme-dark')) {
          applyLightTheme();
        } else {
          applySystemTheme();
        }
      });
    } else {
      syncCommentsTheme();
    }

    if (darkMediaQuery) {
      var onSystemThemeChange = function () {
        if (!html.classList.contains('theme-dark') && !html.classList.contains('theme-light')) {
          syncCommentsTheme();
        }
      };
      if (typeof darkMediaQuery.addEventListener === 'function') {
        darkMediaQuery.addEventListener('change', onSystemThemeChange);
      } else if (typeof darkMediaQuery.addListener === 'function') {
        darkMediaQuery.addListener(onSystemThemeChange);
      }
    }

    /* ========================================================================
       Post & Page Content Enhancements
       ======================================================================== */
    var postContent = document.querySelector('.post-content');
    if (postContent) {
      // Responsive videos with reframe
      if (typeof window.reframe === 'function') {
        var videoSources = [
          '.post-content iframe[src*="youtube.com"]',
          '.post-content iframe[src*="youtube-nocookie.com"]',
          '.post-content iframe[src*="player.vimeo.com"]',
          '.post-content iframe[src*="player.bilibili.com"]',
          '.post-content iframe[src*="kickstarter.com"][src*="video.html"]',
          '.post-content object',
          '.post-content embed'
        ];
        var videos = document.querySelectorAll(videoSources.join(','));
        if (videos.length > 0) {
          window.reframe(videos);
        }
      }

      // Code highlighting (lazy-loaded) & line numbers
      var codeBlocks = postContent.querySelectorAll('pre code');
      if (codeBlocks.length > 0) {
        codeBlocks.forEach(function (codeBlock) {
          if (!codeBlock.classList.contains('language-text')) {
            var rawText = codeBlock.textContent || '';
            var lineCount = rawText.replace(/\n$/, '').split('\n').length;
            if (lineCount > 0) {
              var fragment = document.createDocumentFragment();
              var linesContainer = document.createElement('div');
              linesContainer.className = 'lines';
              for (var i = 1; i <= lineCount; i++) {
                var span = document.createElement('span');
                span.className = 'line';
                span.setAttribute('aria-hidden', 'true');
                span.textContent = String(i);
                fragment.appendChild(span);
              }
              linesContainer.appendChild(fragment);
              if (codeBlock.parentNode) {
                codeBlock.parentNode.appendChild(linesContainer);
              }
            }
          }
        });

        var runHighlight = function () {
          if (typeof window.hljs === 'undefined') return;
          codeBlocks.forEach(function (codeBlock) {
            window.hljs.highlightElement(codeBlock);
          });
        };

        if (typeof window.hljs !== 'undefined') {
          runHighlight();
        } else {
          var mainScript = document.getElementById('akira-script');
          var hljsUrl = mainScript ? mainScript.getAttribute('data-hljs') : '';
          if (hljsUrl) {
            var hljsScript = document.createElement('script');
            hljsScript.src = hljsUrl;
            hljsScript.async = true;
            hljsScript.onload = runHighlight;
            document.head.appendChild(hljsScript);
          }
        }
      }

      // Reading progress bar (GPU-composited via scaleX)
      var progressBar = document.querySelector('.progress-bar');
      var progressContainer = document.querySelector('.progress-container');
      if (progressBar && progressContainer) {
        var progressTicking = false;

        function updateReadingProgress() {
          var rect = postContent.getBoundingClientRect();
          var scrollTop = window.scrollY || html.scrollTop || 0;
          var postBottom = rect.top + scrollTop + postContent.offsetHeight;
          var viewportHeight = window.innerHeight;
          var denominator = postBottom - viewportHeight + viewportHeight / 3;
          var progress = denominator > 0
            ? 100 - (((postBottom - (scrollTop + viewportHeight) + viewportHeight / 3) / denominator) * 100)
            : 100;
          var clamped = Math.max(0, Math.min(progress, 100));

          progressBar.style.transform = 'scaleX(' + (clamped / 100) + ')';
          if (progress > 100) {
            progressContainer.classList.add('complete');
          } else {
            progressContainer.classList.remove('complete');
          }
        }

        function onProgressUpdate() {
          if (!progressTicking) {
            progressTicking = true;
            window.requestAnimationFrame(function () {
              updateReadingProgress();
              progressTicking = false;
            });
          }
        }

        updateReadingProgress();
        window.addEventListener('scroll', onProgressUpdate, { passive: true });
        window.addEventListener('resize', onProgressUpdate, { passive: true });
        window.addEventListener('orientationchange', onProgressUpdate);
      }
    }

    /* ========================================================================
       Native Web Share & Portal Share Fallback
       ======================================================================== */
    var shareButton = document.getElementById('share-button');
    if (shareButton) {
      if (typeof navigator.share === 'function') {
        shareButton.addEventListener('click', function () {
          navigator.share({
            title: shareButton.getAttribute('data-title') || document.title,
            url: shareButton.getAttribute('data-url') || window.location.href
          }).catch(function () {
            // User cancelled share dialog
          });
        });
      } else {
        var shareContainer = shareButton.closest('.post-share');
        if (shareContainer) {
          shareContainer.style.display = 'none';
        }
      }
    }

    var portalShareButton = document.getElementById('portal-share-button');
    if (portalShareButton) {
      portalShareButton.addEventListener('click', function (e) {
        // When Portal is loaded, let Ghost Portal handle #/share natively
        if (document.querySelector('script[data-ghost]') || document.getElementById('ghost-portal-root')) {
          return;
        }
        e.preventDefault();
        var shareUrl = portalShareButton.getAttribute('data-url') || window.location.href;
        var shareTitle = portalShareButton.getAttribute('data-title') || document.title;
        if (typeof navigator.share === 'function') {
          navigator.share({ title: shareTitle, url: shareUrl }).catch(function () {});
        } else if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(shareUrl).catch(function () {});
        }
      });
    }
  });
})();

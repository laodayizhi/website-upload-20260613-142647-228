(function () {
  var hlsPromise = null;

  function loadHlsLibrary() {
    if (window.Hls) {
      return Promise.resolve(window.Hls);
    }
    if (hlsPromise) {
      return hlsPromise;
    }
    hlsPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
      script.async = true;
      script.onload = function () {
        resolve(window.Hls);
      };
      script.onerror = function () {
        reject(new Error('video library failed'));
      };
      document.head.appendChild(script);
    });
    return hlsPromise;
  }

  function setupMenu() {
    var button = document.querySelector('.menu-toggle');
    var panel = document.querySelector('.mobile-panel');
    if (!button || !panel) {
      return;
    }
    button.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });
  }

  function setupSearchForms() {
    document.querySelectorAll('.site-search').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        var input = form.querySelector('input[name="q"]');
        if (!input || !input.value.trim()) {
          return;
        }
        event.preventDefault();
        var action = form.getAttribute('action') || './search.html';
        var url = new URL(action, window.location.href);
        url.searchParams.set('q', input.value.trim());
        window.location.href = url.href;
      });
    });
  }

  function setupHero() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
    if (slides.length < 2) {
      return;
    }
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
    var prev = document.querySelector('.hero-prev');
    var next = document.querySelector('.hero-next');
    var current = 0;
    var timer = null;

    function activate(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        activate(current + 1);
      }, 5200);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        activate(Number(dot.getAttribute('data-slide')) || 0);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        activate(current - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        activate(current + 1);
        restart();
      });
    }

    restart();
  }

  function cardMatches(card, query, filters) {
    var haystack = [
      card.getAttribute('data-title'),
      card.getAttribute('data-region'),
      card.getAttribute('data-year'),
      card.getAttribute('data-type'),
      card.getAttribute('data-genre'),
      card.getAttribute('data-tags'),
      card.textContent
    ].join(' ').toLowerCase();

    if (query && haystack.indexOf(query) === -1) {
      return false;
    }

    return Object.keys(filters).every(function (key) {
      if (!filters[key]) {
        return true;
      }
      var value = (card.getAttribute('data-' + key) || '').toLowerCase();
      return value.indexOf(filters[key]) !== -1;
    });
  }

  function setupLibraryFilters() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.library-grid .movie-card'));
    if (!cards.length) {
      return;
    }
    var search = document.querySelector('.library-search');
    var selects = Array.prototype.slice.call(document.querySelectorAll('.library-filter'));
    var params = new URLSearchParams(window.location.search);
    var q = params.get('q') || '';

    if (search && q) {
      search.value = q;
    }

    function apply() {
      var query = search ? search.value.trim().toLowerCase() : '';
      var filters = {};
      selects.forEach(function (select) {
        filters[select.getAttribute('data-filter')] = select.value.trim().toLowerCase();
      });
      cards.forEach(function (card) {
        card.classList.toggle('is-hidden', !cardMatches(card, query, filters));
      });
    }

    if (search) {
      search.addEventListener('input', apply);
    }
    selects.forEach(function (select) {
      select.addEventListener('change', apply);
    });
    apply();
  }

  function attachVideo(video) {
    var url = video.getAttribute('data-video');
    if (!url || video.dataset.ready === '1') {
      return Promise.resolve();
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      video.dataset.ready = '1';
      return Promise.resolve();
    }

    return loadHlsLibrary().then(function (Hls) {
      if (Hls && Hls.isSupported()) {
        var hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        video.dataset.ready = '1';
      } else {
        video.src = url;
        video.dataset.ready = '1';
      }
    }).catch(function () {
      video.src = url;
      video.dataset.ready = '1';
    });
  }

  function setupPlayers() {
    document.querySelectorAll('.movie-player').forEach(function (player) {
      var video = player.querySelector('video[data-video]');
      var overlay = player.querySelector('.play-overlay');
      if (!video) {
        return;
      }

      function start() {
        player.classList.add('is-ready');
        attachVideo(video).then(function () {
          var playResult = video.play();
          if (playResult && typeof playResult.catch === 'function') {
            playResult.catch(function () {});
          }
        });
      }

      if (overlay) {
        overlay.addEventListener('click', start);
      }
      video.addEventListener('click', function () {
        if (video.paused) {
          start();
        }
      });
      video.addEventListener('play', function () {
        player.classList.add('is-ready');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMenu();
    setupSearchForms();
    setupHero();
    setupLibraryFilters();
    setupPlayers();
  });
})();

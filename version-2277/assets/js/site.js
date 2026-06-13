(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function initMenu() {
        var toggle = document.querySelector(".menu-toggle");
        var menu = document.querySelector(".mobile-menu");
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener("click", function () {
            var open = menu.classList.toggle("is-open");
            document.body.classList.toggle("menu-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }

    function initHero() {
        var carousel = document.querySelector(".hero-carousel");
        if (!carousel) {
            return;
        }
        var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll(".hero-dot"));
        if (slides.length < 2) {
            return;
        }
        var current = 0;
        var timer = null;
        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === current);
            });
        }
        function start() {
            timer = window.setInterval(function () {
                show(current + 1);
            }, 6200);
        }
        function restart(index) {
            window.clearInterval(timer);
            show(index);
            start();
        }
        dots.forEach(function (dot, index) {
            dot.addEventListener("click", function () {
                restart(index);
            });
        });
        start();
    }

    function initSearch() {
        var scopes = Array.prototype.slice.call(document.querySelectorAll("[data-filter-scope]"));
        scopes.forEach(function (scope) {
            var input = scope.querySelector("[data-search-input]");
            var reset = scope.querySelector("[data-reset-filter]");
            var cards = Array.prototype.slice.call(scope.querySelectorAll("[data-search]"));
            var noResult = scope.querySelector(".no-result");
            if (!input || !cards.length) {
                return;
            }
            function apply() {
                var keyword = input.value.trim().toLowerCase();
                var visible = 0;
                cards.forEach(function (card) {
                    var haystack = (card.getAttribute("data-search") || "").toLowerCase();
                    var matched = !keyword || haystack.indexOf(keyword) !== -1;
                    card.classList.toggle("is-hidden", !matched);
                    if (matched) {
                        visible += 1;
                    }
                });
                if (noResult) {
                    noResult.classList.toggle("is-visible", visible === 0);
                }
            }
            input.addEventListener("input", apply);
            if (reset) {
                reset.addEventListener("click", function () {
                    input.value = "";
                    apply();
                    input.focus();
                });
            }
        });
    }

    function initPlayer(videoId, buttonId, streamUrl) {
        var video = document.getElementById(videoId);
        var button = document.getElementById(buttonId);
        var loaded = false;
        var hls = null;
        if (!video || !button || !streamUrl) {
            return;
        }
        function attach() {
            if (loaded) {
                return;
            }
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = streamUrl;
                loaded = true;
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
                hls.loadSource(streamUrl);
                hls.attachMedia(video);
                loaded = true;
                return;
            }
            video.src = streamUrl;
            loaded = true;
        }
        function play() {
            attach();
            button.classList.add("is-hidden");
            video.controls = true;
            var promise = video.play();
            if (promise && promise.catch) {
                promise.catch(function () {
                    button.classList.remove("is-hidden");
                });
            }
        }
        button.addEventListener("click", play);
        video.addEventListener("click", function () {
            if (video.paused) {
                play();
            }
        });
        window.addEventListener("pagehide", function () {
            if (hls) {
                hls.destroy();
                hls = null;
            }
        });
    }

    ready(function () {
        initMenu();
        initHero();
        initSearch();
    });

    window.MovieSite = {
        initPlayer: initPlayer
    };
})();

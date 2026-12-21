/* Hero walkthrough: rotates the featured TOUCHLINE screenshots in the hero frame. */
(function () {
    var shot = document.querySelector(".hero-shot");
    if (!shot) return;

    var frames = Array.prototype.slice.call(shot.querySelectorAll(".hero-frame"));
    var dots = Array.prototype.slice.call(shot.querySelectorAll(".hero-dots span"));
    if (frames.length < 2) return;

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    var index = 0;
    var timer = null;

    function show(next) {
        index = (next + frames.length) % frames.length;
        frames.forEach(function (frame, n) {
            frame.classList.toggle("is-active", n === index);
        });
        dots.forEach(function (dot, n) {
            dot.classList.toggle("is-active", n === index);
        });
    }

    function start() {
        if (timer === null) {
            timer = window.setInterval(function () {
                show(index + 1);
            }, 3400);
        }
    }

    function stop() {
        if (timer !== null) {
            window.clearInterval(timer);
            timer = null;
        }
    }

    shot.addEventListener("mouseenter", stop);
    shot.addEventListener("mouseleave", start);
    shot.addEventListener("focusin", stop);
    shot.addEventListener("focusout", start);
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            stop();
        } else {
            start();
        }
    });

    if (!document.hidden) {
        start();
    }
})();

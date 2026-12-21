/* Everglade Client Portal — demo preview logic (sample data only, no real login yet). */
(function () {
    var loginView = document.getElementById("login-view");
    var dashView = document.getElementById("dashboard-view");
    if (!loginView || !dashView) return;

    var form = document.getElementById("login-form");
    var status = document.getElementById("login-status");
    var forgot = document.getElementById("forgot-link");
    var demoEnter = document.getElementById("demo-enter");
    var signOut = document.getElementById("sign-out");

    function showLogin() {
        dashView.hidden = true;
        loginView.hidden = false;
        window.scrollTo(0, 0);
    }

    function showDashboard() {
        loginView.hidden = true;
        dashView.hidden = false;
        window.scrollTo(0, 0);
    }

    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (status) {
                status.textContent = "Demo preview: real login is not connected yet. Use the demo button below to look around.";
            }
        });
    }

    if (forgot) {
        forgot.addEventListener("click", function () {
            if (status) {
                status.textContent = "Password reset will be available once client accounts go live. For now, email julian.kepner@icloud.com for help.";
            }
        });
    }

    if (demoEnter) demoEnter.addEventListener("click", showDashboard);
    if (signOut) signOut.addEventListener("click", showLogin);

    // Dashboard tabs
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".portal-tab"));
    var panels = tabs.map(function (tab) {
        return document.getElementById(tab.getAttribute("aria-controls"));
    });

    function activate(index) {
        tabs.forEach(function (tab, i) {
            var on = i === index;
            tab.classList.toggle("is-active", on);
            tab.setAttribute("aria-selected", on ? "true" : "false");
            tab.tabIndex = on ? 0 : -1;
            if (panels[i]) panels[i].hidden = !on;
        });
    }

    tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () {
            activate(i);
        });
        tab.addEventListener("keydown", function (event) {
            var next = null;
            if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
            if (event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = tabs.length - 1;
            if (next !== null) {
                event.preventDefault();
                activate(next);
                tabs[next].focus();
            }
        });
    });
})();

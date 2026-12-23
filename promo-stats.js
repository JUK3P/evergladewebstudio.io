/* Website stats page — owner sign-in and Firestore counter read.
   Uses the Firebase REST API directly, so the page stays small. */

(function () {
    "use strict";

    const FIREBASE = {
        apiKey: "AIzaSyAfgVjED5cDZFttjZXzgC5d6-c_BtaqnKI",
        projectId: "everglade-client-portal"
    };
    const OWNER_EMAIL = "julian.kepner@icloud.com";
    const CAMPAIGN_ID = "everglade25";
    const SESSION_KEY = "ewsPromoStatsSession";

    const loginView = document.getElementById("stats-login");
    const statsView = document.getElementById("stats-view");
    const loginForm = document.getElementById("stats-login-form");
    const loginButton = document.getElementById("stats-login-btn");
    const loginStatus = document.getElementById("stats-login-status");
    const statsStatus = document.getElementById("stats-status");
    const emailInput = document.getElementById("stats-email");
    const passwordInput = document.getElementById("stats-password");
    const visitsEl = document.getElementById("stat-visits");
    const appliesEl = document.getElementById("stat-applies");
    const inquiriesEl = document.getElementById("stat-inquiries");
    const updatedEl = document.getElementById("stats-updated");
    const refreshButton = document.getElementById("stats-refresh");
    const signOutButton = document.getElementById("stats-signout");

    let idToken = "";

    function setText(element, text) {
        if (element) element.textContent = text;
    }

    function readSession() {
        try {
            const raw = window.sessionStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (!data || !data.idToken || !data.expiresAt) return null;
            if (Number(data.expiresAt) < Date.now() + 30000) return null;
            return data;
        } catch (error) {
            return null;
        }
    }

    function saveSession(token, expiresAt) {
        try {
            window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({
                idToken: token,
                expiresAt: expiresAt
            }));
        } catch (error) {
            // Ignore storage errors. The page still works for this visit.
        }
    }

    function clearSession() {
        try {
            window.sessionStorage.removeItem(SESSION_KEY);
        } catch (error) {
            // Ignore storage errors.
        }
    }

    function showLogin(message) {
        idToken = "";
        if (statsView) statsView.hidden = true;
        if (loginView) loginView.hidden = false;
        setText(loginStatus, message || "");
        if (passwordInput) passwordInput.value = "";
    }

    function showStats() {
        if (loginView) loginView.hidden = true;
        if (statsView) statsView.hidden = false;
    }

    function friendlyLoginError(code) {
        if (
            code === "EMAIL_NOT_FOUND" ||
            code === "INVALID_PASSWORD" ||
            code === "INVALID_LOGIN_CREDENTIALS" ||
            code === "INVALID_EMAIL" ||
            code === "USER_DISABLED"
        ) {
            return "Email or password is not correct.";
        }
        if (code === "TOO_MANY_ATTEMPTS_TRY_LATER") {
            return "Too many tries. Wait a few minutes and try again.";
        }
        if (code === "OPERATION_NOT_ALLOWED") {
            return "Email sign-in is not turned on for this Firebase project.";
        }
        return "Could not sign in right now. Check your internet connection and try again.";
    }

    async function signIn(email, password) {
        const response = await fetch(
            "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" +
                encodeURIComponent(FIREBASE.apiKey),
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    returnSecureToken: true
                })
            }
        );

        const data = await response.json().catch(function () { return {}; });

        if (!response.ok) {
            const code = data && data.error && data.error.message ? data.error.message : "";
            throw new Error(friendlyLoginError(code));
        }

        return data;
    }

    function readCounter(fields, name) {
        if (!fields || !fields[name]) return 0;
        const raw = fields[name].integerValue !== undefined
            ? fields[name].integerValue
            : fields[name].doubleValue;
        const num = Number(raw);
        return isFinite(num) ? Math.max(0, Math.round(num)) : 0;
    }

    async function loadStats() {
        if (!idToken) return;

        setText(statsStatus, "Loading…");

        const url = "https://firestore.googleapis.com/v1/projects/" +
            FIREBASE.projectId +
            "/databases/(default)/documents/promoStats/" +
            encodeURIComponent(CAMPAIGN_ID);

        try {
            const response = await fetch(url, {
                headers: { Authorization: "Bearer " + idToken }
            });

            if (response.status === 404) {
                setText(visitsEl, "0");
                setText(appliesEl, "0");
                setText(inquiriesEl, "0");
                setText(updatedEl, "No visits counted yet.");
                setText(statsStatus, "");
                return;
            }

            if (response.status === 401) {
                clearSession();
                showLogin("Your session ended. Sign in again.");
                return;
            }

            if (response.status === 403) {
                setText(statsStatus, "Firestore blocked the read. Publish the promoStats rule in Firebase Console, then click Refresh.");
                return;
            }

            if (!response.ok) throw new Error("read failed");

            const data = await response.json();

            setText(visitsEl, String(readCounter(data.fields, "visits")));
            setText(appliesEl, String(readCounter(data.fields, "codeApplies")));
            setText(inquiriesEl, String(readCounter(data.fields, "inquiries")));

            const updatedRaw = data.fields && data.fields.updatedAt
                ? data.fields.updatedAt.timestampValue
                : "";

            if (updatedRaw) {
                const date = new Date(updatedRaw);
                setText(updatedEl, isNaN(date.getTime())
                    ? ""
                    : "Last update: " + date.toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit"
                    }));
            } else {
                setText(updatedEl, "");
            }

            setText(statsStatus, "");

        } catch (error) {
            setText(statsStatus, "Could not load the counters. Check your internet connection and try again.");
        }
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = emailInput ? emailInput.value.trim() : "";
            const password = passwordInput ? passwordInput.value : "";

            if (!email || !password) {
                setText(loginStatus, "Type your email and password.");
                return;
            }

            if (email.toLowerCase() !== OWNER_EMAIL) {
                setText(loginStatus, "This page is for the site owner account only.");
                return;
            }

            if (loginButton) {
                loginButton.disabled = true;
                loginButton.textContent = "Signing in…";
            }
            setText(loginStatus, "");

            try {
                const data = await signIn(email, password);

                if (String(data.email || "").toLowerCase() !== OWNER_EMAIL) {
                    showLogin("This page is for the site owner account only.");
                    return;
                }

                idToken = data.idToken;
                const expiresIn = Number(data.expiresIn) || 3600;
                saveSession(data.idToken, Date.now() + expiresIn * 1000);

                showStats();
                await loadStats();
            } catch (error) {
                setText(loginStatus, error && error.message
                    ? error.message
                    : "Could not sign in right now.");
            } finally {
                if (loginButton) {
                    loginButton.disabled = false;
                    loginButton.textContent = "Sign In →";
                }
            }
        });
    }

    if (refreshButton) {
        refreshButton.addEventListener("click", loadStats);
    }

    if (signOutButton) {
        signOutButton.addEventListener("click", function () {
            clearSession();
            showLogin("");
        });
    }

    (async function start() {
        const session = readSession();

        if (!session) {
            showLogin("");
            return;
        }

        idToken = session.idToken;
        showStats();
        await loadStats();
    })();

})();

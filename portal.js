/* Everglade Client Portal — demo preview + real client login (Firebase Auth + Firestore). */

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAfgVjED5cDZFttjZXzgC5d6-c_BtaqnKI",
    authDomain: "everglade-client-portal.firebaseapp.com",
    projectId: "everglade-client-portal",
    storageBucket: "everglade-client-portal.firebasestorage.app",
    messagingSenderId: "917902138649",
    appId: "1:917902138649:web:07bb59c1bbdb084cd6b988"
};

const SDK = "https://www.gstatic.com/firebasejs/10.12.5";

const HELPER_EMAIL = "julian.kepner@icloud.com";

const STEP_TEXT = [
    "Goals, pages and content plan agreed.",
    "Home page and inner pages designed and approved.",
    "Building the pages and the contact form.",
    "Final review, file handover and launch."
];
const STEP_TITLES = ["Discover", "Design", "Develop", "Deliver"];

/* Projects saved by the Everglade Project Tracker (keyed by client email). */
const TRACKER_COLLECTION = "clientProjects";
const TRACKER_STATUS = {
    "not started": { label: "Not started", step: 1, done: false, pct: 0, tone: "is-progress" },
    "in progress": { label: "In progress", step: 3, done: false, pct: 60, tone: "is-progress" },
    "review": { label: "In review", step: 4, done: false, pct: 85, tone: "is-open" },
    "completed": { label: "Completed", step: 4, done: true, pct: 100, tone: "is-paid" }
};

function trackerStatusInfo(status) {
    const key = String(status || "").trim().toLowerCase();
    return TRACKER_STATUS[key] || TRACKER_STATUS["in progress"];
}

function pickTrackerProject(data) {
    const list = data && Array.isArray(data.projects)
        ? data.projects.filter((p) => p && p.name)
        : [];
    if (!list.length) return null;
    return list.find((p) => String(p.status || "").trim().toLowerCase() !== "completed") || list[0];
}

function formatDeadline(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    const date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(raw);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function applyTrackerProject(client, tracked) {
    const info = trackerStatusInfo(tracked.status);
    const title = String(tracked.name || "").trim();
    if (title) {
        client.projectTitle = client.company ? client.company + " — " + title : title;
        if (tracked.package) client.project = tracked.package + " website project";
    }
    const deadline = formatDeadline(tracked.deadline);
    if (deadline) client.launch = deadline;
    client.step = info.step;
    client.done = info.done;
    client.trackerStatus = info.label;
    client.trackerTone = info.tone;
    client.trackerPct = info.pct;
    return client;
}

const DEMO = {
    demo: true,
    name: "Alex",
    company: "Maple & Co. Bakery",
    project: "Professional website project",
    projectTitle: "Maple & Co. Bakery — Professional website",
    started: "Nov 18, 2026",
    launch: "Dec 30, 2026",
    step: 3,
    done: false,
    onboardingReceivedAt: "Dec 15, 2026",
    invoices: [
        { number: "INV-2026-023", note: "Additional revision round", date: "Dec 18, 2026", amount: 99, status: "open" },
        { number: "INV-2026-019", note: "Additional website page", date: "Dec 5, 2026", amount: 125, status: "paid" },
        { number: "INV-2026-014", note: "Professional website package", date: "Nov 28, 2026", amount: 999, status: "paid" }
    ],
    steps: [
        { title: "Discover", text: "Goals, pages and content plan agreed.", when: "Done · Nov 20", state: "done" },
        { title: "Design", text: "Home page and two inner pages designed and approved.", when: "Done · Nov 26", state: "done" },
        { title: "Develop", text: "Building the pages and the contact form.", when: "In progress", state: "active" },
        { title: "Deliver", text: "Final review, file handover and launch.", when: "Upcoming · Est. Dec 30", state: "todo" }
    ],
    websites: [
        { name: "Fieldnote Coffee", note: "Starter single-page website for a neighborhood coffee shop.", url: "examples/starter/index.html" },
        { name: "Juniper & Sage", note: "Professional multi-page website for a landscape design studio.", url: "examples/professional/index.html" }
    ]
};

/* ---------- small DOM helpers ---------- */
const $ = (id) => document.getElementById(id);
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
}
function money(n) {
    const num = Number(n);
    return "$" + (isFinite(num) ? num : 0).toFixed(2);
}
function safeUrl(url) {
    const s = String(url || "").trim();
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z0-9._\/-]+$/i.test(s) && s.indexOf("//") === -1) return s;
    return "";
}

const SUBMISSIONS_KEY = "ewsOnboardingSubmissions";

function formatSavedDate(value) {
    const date = value ? new Date(value) : null;
    if (!date || isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function localOnboardingFor(email) {
    if (!email) return null;
    try {
        const list = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]");
        if (!Array.isArray(list)) return null;
        const needle = String(email).trim().toLowerCase();
        return list.find((item) =>
            item && String(item.email || "").trim().toLowerCase() === needle
        ) || null;
    } catch (err) {
        return null;
    }
}

/* ---------- views ---------- */
const loginView = $("login-view");
const dashView = $("dashboard-view");
if (!loginView || !dashView) throw new Error("Portal markup missing");

const form = $("login-form");
const emailInput = $("portal-email");
const passInput = $("portal-password");
const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
const statusEl = $("login-status");
const forgot = $("forgot-link");
const demoEnter = $("demo-enter");
const signOutBtn = $("sign-out");

let mode = "login"; // "login" | "demo" | "client"
let currentInvoiceFilter = "all"; // "all" | "open" | "paid"
let currentBaseClientData = null;
let trackerUnsub = null;

function stopTrackerListener() {
    if (trackerUnsub) {
        try { trackerUnsub(); } catch (e) { /* ignore */ }
        trackerUnsub = null;
    }
}
let currentClientData = null;
let currentUserEmail = "";

function setStatus(text) {
    if (statusEl) statusEl.textContent = text || "";
}
function setBusy(busy) {
    if (submitBtn) {
        submitBtn.disabled = busy;
        submitBtn.textContent = busy ? "Signing in…" : "Sign In →";
    }
}
function showLogin() {
    dashView.hidden = true;
    loginView.hidden = false;
    const demoNote = $("demo-note");
    if (demoNote) demoNote.hidden = true;
    window.scrollTo(0, 0);
}
function showDashboard() {
    loginView.hidden = true;
    dashView.hidden = false;
    window.scrollTo(0, 0);
}

/* ---------- render dashboard from data ---------- */
function defaultSteps(data) {
    const step = data.step;
    const done = data.done;
    return STEP_TITLES.map((title, i) => {
        const n = i + 1;
        let state = "todo";
        let when = "Upcoming";
        if (done || n < step) { state = "done"; when = "Done"; }
        else if (n === step) { state = "active"; when = "In progress"; }
        else if (data.launch) { when = "Upcoming · Est. " + data.launch; }
        return { title, text: STEP_TEXT[i], when, state };
    });
}

function applyInvoiceFilter() {
    const invList = $("invoice-list");
    const empty = $("invoice-empty");
    if (!invList) return;

    const items = Array.from(invList.querySelectorAll(".portal-invoice"));
    let visible = 0;

    items.forEach((li) => {
        const status = li.dataset.status || "open";
        const show = currentInvoiceFilter === "all" || currentInvoiceFilter === status;
        li.hidden = !show;
        if (show) visible++;
    });

    if (empty) {
        const noMatch = items.length > 0 && visible === 0;
        empty.hidden = !noMatch;
        if (noMatch) {
            empty.textContent = currentInvoiceFilter === "open"
                ? "No open invoices. You are all paid up."
                : (currentInvoiceFilter === "paid" ? "No paid invoices yet." : "No invoices to show.");
        }
    }
}

function renderClient(data) {
    const demo = !!data.demo;
    const steps = Array.isArray(data.steps) && data.steps.length ? data.steps : defaultSteps(data);

    const demoNote = $("demo-note");
    if (demoNote) demoNote.hidden = !demo;

    const eyebrow = $("dash-eyebrow");
    if (eyebrow) eyebrow.textContent = demo ? "DEMO CLIENT · SAMPLE DATA" : "CLIENT PORTAL";

    const title = $("dash-title");
    if (title) {
        title.textContent = "";
        title.appendChild(document.createTextNode("Welcome, "));
        title.appendChild(el("span", "", (data.name || "Client") + "."));
    }

    const lead = $("dash-lead");
    if (lead) {
        lead.textContent = data.company ? data.company + " — " + data.project : data.project;
    }

    /* summary */
    const invoices = data.invoices || [];
    const openList = invoices.filter((inv) => String(inv.status || "").toLowerCase() !== "paid");
    const paidList = invoices.filter((inv) => String(inv.status || "").toLowerCase() === "paid");
    const sum = (list) => list.reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);
    const openTotal = sum(openList);
    const paidTotal = sum(paidList);
    const done = !!data.done;
    const hasTracker = !!data.trackerStatus;
    const activeStep = steps[Math.min(steps.length, Math.max(1, data.step || 1)) - 1] || steps[0];
    const pct = hasTracker
        ? Math.max(0, Math.min(100, Number(data.trackerPct) || 0))
        : (done ? 100 : Math.min(100, Math.round(((data.step - 1) * 100) / steps.length) + 10));
    const websites = (data.websites || []).filter((w) => w && w.name);

    const setText = (id, text) => { const n = $(id); if (n) n.textContent = text; };
    setText("stat-open-value", money(openTotal));
    setText("stat-open-note", openList.length + (openList.length === 1 ? " open invoice" : " open invoices"));
    setText("stat-paid-value", money(paidTotal));
    setText("stat-paid-note", paidList.length + (paidList.length === 1 ? " paid invoice" : " paid invoices"));
    setText("stat-stage-value", hasTracker ? data.trackerStatus : (done ? "Complete" : activeStep.title));
    setText("stat-stage-note", done ? "project delivered" : "step " + data.step + " of " + steps.length + " · " + pct + "% done");
    setText("stat-sites-value", String(websites.length));
    setText("stat-sites-note", "ready to open");

    /* tab counts */
    setText("count-invoices", String(invoices.length));
    setText("count-progress", "1");
    setText("count-websites", String(websites.length));

    /* invoices */
    const invList = $("invoice-list");
    if (invList) {
        invList.textContent = "";
        invList.hidden = invoices.length === 0;
        invoices.forEach((inv) => {
            const li = el("li", "portal-invoice");
            const main = el("div", "portal-invoice-main");
            main.appendChild(el("strong", "", inv.number || "Invoice"));
            main.appendChild(el("span", "", inv.note || ""));
            li.appendChild(main);
            li.appendChild(el("span", "portal-invoice-date", inv.date || ""));
            li.appendChild(el("span", "portal-invoice-amount", money(inv.amount)));
            const paid = String(inv.status || "").toLowerCase() === "paid";
            li.dataset.status = paid ? "paid" : "open";
            li.appendChild(el("span", "portal-chip " + (paid ? "is-paid" : "is-open"), paid ? "Paid" : "Open"));
            invList.appendChild(li);
        });
    }

    /* invoice filter (All / Open / Paid) */
    const filterBar = $("invoice-filter");
    const filterButtons = filterBar ? Array.from(filterBar.querySelectorAll(".portal-filter-btn")) : [];
    const openCount = invoices.filter((inv) => String(inv.status || "").toLowerCase() !== "paid").length;
    const paidCount = invoices.filter((inv) => String(inv.status || "").toLowerCase() === "paid").length;
    setText("filter-count-all", String(invoices.length));
    setText("filter-count-open", String(openCount));
    setText("filter-count-paid", String(paidCount));
    if (filterBar) filterBar.hidden = invoices.length === 0;
    filterButtons.forEach((btn) => {
        const on = (btn.dataset.filter || "all") === currentInvoiceFilter;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyInvoiceFilter();

    const invNote = $("invoices-note");
    if (invNote) {
        invNote.hidden = !demo && invoices.length > 0;
        invNote.textContent = demo
            ? "Sample invoices. Real invoices will open as PDF files once the portal is live."
            : (invoices.length ? "Need a PDF copy? Email " + HELPER_EMAIL + "." : "No invoices yet.");
    }

    /* progress */
    setText("project-title", data.projectTitle || (data.company ? data.company + " — " + data.project : data.project));
    const dates = [];
    if (data.started) dates.push("Started " + data.started);
    if (data.launch) dates.push((done ? "Delivered " : "Estimated launch ") + data.launch);
    setText("project-dates", dates.join(" · "));
    const chip = $("project-chip");
    if (chip) {
        chip.textContent = hasTracker ? data.trackerStatus : (done ? "Completed" : "In progress");
        chip.className = "portal-chip " + (hasTracker ? (data.trackerTone || "is-progress") : (done ? "is-paid" : "is-progress"));
    }
    const trackerNote = $("project-status-note");
    if (trackerNote) {
        trackerNote.hidden = !hasTracker;
        trackerNote.textContent = hasTracker
            ? "Project status: " + data.trackerStatus + " · Synced from Project Tracker"
            : "";
    }
    const bar = $("project-bar");
    if (bar) {
        bar.setAttribute("aria-valuenow", String(pct));
        bar.textContent = "";
        const fill = el("span");
        fill.style.width = pct + "%";
        bar.appendChild(fill);
    }
    const stepList = $("project-steps");
    if (stepList) {
        stepList.textContent = "";
        steps.forEach((st, i) => {
            const state = st.state || "todo";
            const li = el("li", state === "done" ? "is-done" : (state === "active" ? "is-active" : ""));
            li.appendChild(el("span", "portal-step-dot", state === "done" ? "✓" : String(i + 1)));
            const box = el("div");
            box.appendChild(el("h3", "", st.title || ""));
            box.appendChild(el("p", "", st.text || ""));
            box.appendChild(el("span", "", st.when || ""));
            li.appendChild(box);
            stepList.appendChild(li);
        });
    }

    /* websites */
    const siteList = $("sites-list");
    if (siteList) {
        siteList.textContent = "";
        siteList.hidden = websites.length === 0;
        websites.forEach((w) => {
            const card = el("article", "portal-site");
            card.appendChild(el("span", "portal-chip is-live", "Live"));
            card.appendChild(el("h3", "", w.name));
            card.appendChild(el("p", "", w.note || ""));
            const url = safeUrl(w.url);
            if (url) {
                const a = el("a", "btn btn-primary", "Open Website ↗");
                a.href = url;
                a.target = "_blank";
                a.rel = "noopener";
                card.appendChild(a);
            }
            siteList.appendChild(card);
        });
    }
    const sitesNote = $("websites-note");
    if (sitesNote) {
        sitesNote.hidden = !demo && websites.length > 0;
        sitesNote.textContent = demo
            ? "Sample websites from the Everglade portfolio. Your own sites will appear here with their live links."
            : "No websites yet. Your site will appear here when it goes live.";
    }

    const foot = $("portal-foot-note");
    if (foot) foot.hidden = !demo;

    currentClientData = data;
    renderOnboardingState();
}

function renderOnboardingState() {
    const status = $("portal-onboarding-status");
    const link = $("portal-onboarding");
    if (!status || !link || !currentClientData) return;

    let receivedAt = currentClientData.onboardingReceivedAt || "";

    /* Same-browser submissions: the questionnaire and portal share github.io storage. */
    if (!receivedAt && mode === "client") {
        const local = localOnboardingFor(currentUserEmail);
        if (local) receivedAt = formatSavedDate(local.submittedAt) || "Received";
    }

    if (receivedAt) {
        status.textContent = "Questionnaire received" + (receivedAt === "Received" ? "" : " · " + receivedAt);
        status.classList.add("is-received");
        link.textContent = "Update Onboarding →";
    } else {
        status.textContent = "Questionnaire not submitted yet";
        status.classList.remove("is-received");
        link.textContent = "Start Onboarding →";
    }
    status.hidden = false;
}

function refreshOnboardingState() {
    if (mode === "login" || !currentClientData) return;
    renderOnboardingState();
}

/* ---------- firebase (loaded only when needed) ---------- */
let fbPromise = null;
function loadFirebase() {
    if (fbPromise) return fbPromise;
    fbPromise = (async () => {
        const [appMod, authMod, dbMod] = await Promise.all([
            import(SDK + "/firebase-app.js"),
            import(SDK + "/firebase-auth.js"),
            import(SDK + "/firebase-firestore.js")
        ]);
        const app = appMod.initializeApp(FIREBASE_CONFIG);
        return {
            app,
            auth: authMod.getAuth(app),
            db: dbMod.getFirestore(app),
            authMod,
            dbMod
        };
    })();
    fbPromise.catch(() => { fbPromise = null; });
    return fbPromise;
}

function friendlyAuthError(err) {
    const code = err && err.code ? err.code : "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" ||
        code === "auth/user-not-found" || code === "auth/invalid-login-credentials") {
        return "Email or password is not correct.";
    }
    if (code === "auth/invalid-email") return "Type a valid email address.";
    if (code === "auth/too-many-requests") return "Too many tries. Wait a few minutes and try again.";
    if (code === "auth/user-disabled") return "This account is turned off. Email " + HELPER_EMAIL + " for help.";
    if (code === "auth/operation-not-allowed" || code === "auth/configuration-not-found") {
        return "Email sign-in is not turned on yet. Email " + HELPER_EMAIL + " for help.";
    }
    if (code === "auth/unauthorized-domain") {
        return "This web address is not allowed for sign-in yet. Email " + HELPER_EMAIL + " for help.";
    }
    if (code === "auth/network-request-failed") {
        return "Check your internet connection and try again.";
    }
    return "Could not sign in right now. Check your internet connection and try again.";
}

function normalizeClient(raw) {
    const d = raw || {};
    let step = Number(d.step);
    if (!isFinite(step) || step < 1) step = 1;
    if (step > 4) step = 4;
    return {
        demo: false,
        name: d.name || "Client",
        company: d.company || "",
        project: d.project || "Website project",
        projectTitle: d.projectTitle || "",
        started: d.started || "",
        launch: d.launch || "",
        step: step,
        done: !!d.done,
        onboardingReceivedAt: typeof d.onboardingReceivedAt === "string"
            ? d.onboardingReceivedAt
            : (d.onboarding && typeof d.onboarding.receivedAt === "string" ? d.onboarding.receivedAt : ""),
        invoices: Array.isArray(d.invoices) ? d.invoices : [],
        websites: Array.isArray(d.websites) ? d.websites : [],
        trackerStatus: "",
        trackerTone: "",
        trackerPct: null,
        steps: null
    };
}

async function enterClient(user) {
    setStatus("Loading your portal…");
    stopTrackerListener();
    try {
        const fb = await loadFirebase();
        const ref = fb.dbMod.doc(fb.db, "clients", user.uid);
        const snap = await fb.dbMod.getDoc(ref);
        if (!snap.exists()) {
            setStatus("Your login works, but your client data is not set up yet. Email " + HELPER_EMAIL + " for help.");
            mode = "login";
            showLogin();
            try { await fb.authMod.signOut(fb.auth); } catch (e) { /* ignore */ }
            return;
        }
        currentUserEmail = user.email || "";
        currentInvoiceFilter = "all";
        currentBaseClientData = normalizeClient(snap.data());

        const emailKey = String(user.email || "").trim().toLowerCase();
        let trackedData = null;

        if (emailKey) {
            try {
                const projectRef = fb.dbMod.doc(fb.db, TRACKER_COLLECTION, emailKey);
                const projectSnap = await fb.dbMod.getDoc(projectRef);
                if (projectSnap.exists()) trackedData = projectSnap.data();
            } catch (trackerErr) {
                console.warn("Project Tracker data was not loaded:", trackerErr && trackerErr.code);
            }
        }

        const initial = normalizeClient(currentBaseClientData);
        const initialTracked = pickTrackerProject(trackedData);
        renderClient(initialTracked ? applyTrackerProject(initial, initialTracked) : initial);
        setStatus("");
        showDashboard();

        /* Live updates: when the Project Tracker saves a new status, show it at once. */
        if (emailKey) {
            trackerUnsub = fb.dbMod.onSnapshot(
                fb.dbMod.doc(fb.db, TRACKER_COLLECTION, emailKey),
                (projectSnap) => {
                    if (mode !== "client" || !currentBaseClientData) return;
                    const next = normalizeClient(currentBaseClientData);
                    const tracked = pickTrackerProject(projectSnap.exists() ? projectSnap.data() : null);
                    renderClient(tracked ? applyTrackerProject(next, tracked) : next);
                },
                (trackerErr) => {
                    console.warn("Project Tracker live updates stopped:", trackerErr && trackerErr.code);
                }
            );
        }
    } catch (err) {
        stopTrackerListener();
        console.error("Portal load failed:", err);
        setStatus("Could not load your data right now. Check your internet connection and try again, or email " + HELPER_EMAIL + ".");
    }
}

/* ---------- login form ---------- */
const EMAIL_RE = /^\S+@\S+\.\S+$/;

if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = emailInput ? emailInput.value.trim() : "";
        const pass = passInput ? passInput.value : "";
        if (!EMAIL_RE.test(email)) {
            setStatus("Type your email address.");
            if (emailInput) emailInput.focus();
            return;
        }
        if (!pass) {
            setStatus("Type your password.");
            if (passInput) passInput.focus();
            return;
        }
        setBusy(true);
        setStatus("Signing in…");
        try {
            const fb = await loadFirebase();
            const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, email, pass);
            if (passInput) passInput.value = "";
            mode = "client";
            await enterClient(cred.user);
        } catch (err) {
            console.warn("Sign-in failed:", err && err.code);
            mode = "login";
            setStatus(friendlyAuthError(err));
        } finally {
            setBusy(false);
        }
    });
}

if (forgot) {
    forgot.addEventListener("click", async () => {
        const email = emailInput ? emailInput.value.trim() : "";
        if (!EMAIL_RE.test(email)) {
            setStatus("Type your email above first, then click Forgot your password.");
            if (emailInput) emailInput.focus();
            return;
        }
        setStatus("Sending reset email…");
        try {
            const fb = await loadFirebase();
            await fb.authMod.sendPasswordResetEmail(fb.auth, email);
            setStatus("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
        } catch (err) {
            const code = err && err.code ? err.code : "";
            if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
                setStatus("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
            } else if (code === "auth/invalid-email") {
                setStatus("Type a valid email address.");
            } else if (code === "auth/too-many-requests") {
                setStatus("Too many tries. Wait a few minutes and try again.");
            } else if (code === "auth/operation-not-allowed" || code === "auth/configuration-not-found" || code === "auth/unauthorized-domain") {
                setStatus("Password reset is not turned on yet. Email " + HELPER_EMAIL + " for help.");
            } else {
                setStatus("Could not send the reset email. Check your internet connection and try again.");
            }
        }
    });
}

/* ---------- demo + sign out ---------- */
function enterDemo() {
    stopTrackerListener();
    mode = "demo";
    currentInvoiceFilter = "all";
    currentUserEmail = "";
    currentBaseClientData = null;
    setStatus("");
    renderClient(DEMO);
    showDashboard();
}

if (demoEnter) {
    demoEnter.addEventListener("click", enterDemo);
}

if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
        const wasMode = mode;
        stopTrackerListener();
        mode = "login";
        currentInvoiceFilter = "all";
        currentClientData = null;
        currentBaseClientData = null;
        currentUserEmail = "";
        setBusy(false);
        setStatus("");
        if (wasMode === "demo") {
            const params = new URLSearchParams(window.location.search);
            if (params.has("demo")) {
                params.delete("demo");
                const query = params.toString();
                window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
            }
        }
        showLogin();
        if (wasMode === "client") {
            try {
                const fb = await loadFirebase();
                await fb.authMod.signOut(fb.auth);
            } catch (err) { /* ignore */ }
        }
    });
}

/* ---------- tabs ---------- */
const tabs = Array.prototype.slice.call(document.querySelectorAll(".portal-tab"));
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

function activate(index) {
    tabs.forEach((tab, i) => {
        const on = i === index;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
    });
}

tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(i));
    tab.addEventListener("keydown", (event) => {
        let next = null;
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

/* ---------- invoice status filter ---------- */
const invoiceFilterBar = $("invoice-filter");
if (invoiceFilterBar) {
    invoiceFilterBar.querySelectorAll(".portal-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            currentInvoiceFilter = btn.dataset.filter || "all";
            invoiceFilterBar.querySelectorAll(".portal-filter-btn").forEach((b) => {
                const on = b === btn;
                b.classList.toggle("is-active", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
            });
            applyInvoiceFilter();
        });
    });
}

/* ---------- refresh onboarding status when a client comes back ---------- */
window.addEventListener("storage", (event) => {
    if (event.key === SUBMISSIONS_KEY) refreshOnboardingState();
});
window.addEventListener("focus", refreshOnboardingState);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshOnboardingState();
});

/* ---------- open demo from a direct link ---------- */
if (new URLSearchParams(window.location.search).get("demo") === "1") {
    enterDemo();
}

/* ---------- restore signed-in client ---------- */
(async () => {
    try {
        const fb = await loadFirebase();
        fb.authMod.onAuthStateChanged(fb.auth, (user) => {
            if (user && mode === "login") {
                mode = "client";
                enterClient(user);
            } else if (!user && mode === "client") {
                stopTrackerListener();
                mode = "login";
                currentBaseClientData = null;
                showLogin();
            }
        });
    } catch (err) {
        /* Offline or blocked SDK: the demo still works, login shows a message. */
    }
})();

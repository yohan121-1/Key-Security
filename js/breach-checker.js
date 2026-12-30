/* =====================================
   KEY'SECURITY — VÉRIFICATION DES FUITES
   Have I Been Pwned, méthode k-anonymity :
   seuls 5 caractères de l'empreinte SHA-1 sont envoyés.
===================================== */

(() => {
    const API_URL = "https://api.pwnedpasswords.com/range/";
    const TIMEOUT_MS = 10000;

    const input = document.getElementById("password-input");
    const button = document.getElementById("breach-button");
    const status = document.getElementById("breach-status");
    if (!input || !button || !status) return;

    const tr = (key, vars) => window.t ? window.t(key, vars) : key;

    // Seul l'état est conservé (jamais le mot de passe), pour pouvoir retraduire.
    let state = { type: "idle" };
    let requestId = 0;
    let controller = null;

    class BreachError extends Error {
        constructor(key, vars) {
            super(key);
            this.key = key;
            this.vars = vars;
        }
    }

    async function sha1Hex(value) {
        try {
            const buffer = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(value));
            return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0"))
                .join("")
                .toUpperCase();
        } catch (error) {
            throw new BreachError("breachErrorHash");
        }
    }

    function findCount(body, suffix) {
        const lines = body.trim().split(/\r?\n/);

        // Une réponse illisible ne doit jamais passer pour « aucune correspondance ».
        if (!lines.every(line => /^[0-9A-F]{35}:\d+$/i.test(line.trim()))) {
            throw new BreachError("breachErrorApi");
        }

        const match = lines.find(line => line.trim().toUpperCase().startsWith(`${suffix}:`));
        // Les lignes de remplissage (Add-Padding) ont un compte égal à 0.
        return match ? Number(match.trim().split(":")[1]) : 0;
    }

    async function fetchRange(prefix, signal) {
        if (navigator.onLine === false) throw new BreachError("breachErrorOffline");

        const response = await fetch(API_URL + prefix, {
            headers: { "Add-Padding": "true" },
            cache: "no-store",
            referrerPolicy: "no-referrer",
            signal
        });

        if (response.status >= 500) throw new BreachError("breachErrorApi");
        if (!response.ok) throw new BreachError("breachErrorHttp", { status: response.status });
        return response.text();
    }

    function addLine(text, className) {
        const line = document.createElement("p");
        if (className) line.className = className;
        line.textContent = text;
        status.appendChild(line);
    }

    function render() {
        const loading = state.type === "loading";
        button.disabled = loading;
        button.textContent = tr("breachButton");
        status.replaceChildren();
        status.className = `breach-status breach-status--${state.type}`;
        status.hidden = state.type === "idle";

        if (loading) {
            addLine(tr("breachLoading"), "breach-title");
        } else if (state.type === "found") {
            const count = state.count.toLocaleString(document.documentElement.lang || "fr");
            addLine(tr("breachFound"), "breach-title");
            addLine(tr("breachCount", { n: count }));
            addLine(tr("breachAdvice"));
        } else if (state.type === "safe") {
            addLine(tr("breachSafe"), "breach-title");
            addLine(tr("breachSafeNote"));
        } else if (state.type === "error") {
            addLine(tr(state.key, state.vars), "breach-title");
        }
    }

    function setState(next) {
        state = next;
        render();
    }

    async function checkPassword() {
        const password = input.value;
        if (!password) {
            setState({ type: "error", key: "breachErrorEmpty" });
            return;
        }

        const currentId = ++requestId;
        const currentController = new AbortController();
        controller = currentController;
        const timeout = setTimeout(() => currentController.abort(), TIMEOUT_MS);
        setState({ type: "loading" });

        let next;
        try {
            const hash = await sha1Hex(password);
            const body = await fetchRange(hash.slice(0, 5), currentController.signal);
            const count = findCount(body, hash.slice(5));
            next = count > 0 ? { type: "found", count } : { type: "safe" };
        } catch (error) {
            const key = error instanceof BreachError
                ? error.key
                : (navigator.onLine === false ? "breachErrorOffline" : "breachErrorApi");
            next = { type: "error", key, vars: error.vars };
        } finally {
            clearTimeout(timeout);
        }

        // Le mot de passe a changé entre-temps : ce résultat est périmé.
        if (currentId !== requestId || input.value !== password) return;
        setState(next);
    }

    function reset() {
        requestId += 1;
        if (controller) controller.abort();
        if (state.type !== "idle") setState({ type: "idle" });
    }

    button.addEventListener("click", checkPassword);
    input.addEventListener("input", reset);
    document.addEventListener("keysecurity:languagechange", render);
    render();
})();

/* =====================================
   KEY'SECURITY — PASSWORD ANALYZER
   Analyse locale, détection renforcée
===================================== */

const passwordInput = document.getElementById("password-input");
const analyzeButton = document.getElementById("analyze-button");
const analysisResult = document.getElementById("analysis-result");
const togglePasswordButton = document.getElementById("toggle-password");

let analysisTimer = null;
const analysisDelay = 250;
const tr = (key, vars) => window.t ? window.t(key, vars) : key;

/*
 * Les substitutions servent uniquement à repérer certaines variantes
 * classiques pendant l'analyse. Le mot de passe original n'est jamais
 * modifié ni envoyé ailleurs.
 */
const DEFAULT_SUBSTITUTIONS = {
    "@": "a",
    "4": "a",
    "3": "e",
    "0": "o",
    "1": "i",
    "5": "s",
    "$": "s",
    "7": "t",
    "8": "b"
};

function normalizePassword(password, substitutions = {}) {
    const normalized = String(password).normalize("NFKC").toLowerCase();
    const map = { ...DEFAULT_SUBSTITUTIONS, ...(substitutions || {}) };
    const characters = Array.from(normalized);

    return characters.map((character, index) => {
        const replacement = map[character];
        if (!replacement) return character;

        // On ne remplace que les caractères placés au milieu d'un mot.
        // Ainsi, un ! ou un chiffre ajouté à la fin reste une terminaison.
        const before = characters[index - 1] || "";
        const after = characters[index + 1] || "";
        const isLetter = value => /\p{L}/u.test(value);

        return isLetter(before) && isLetter(after)
            ? String(replacement).toLowerCase()
            : character;
    }).join("");
}

function isSimplePasswordDecoration(value) {
    return value.length <= 8 && /^[0-9!@#$%^&*()[\]{}._+\-=]*$/u.test(value);
}

function matchesCommonPassword(normalizedPassword, commonPasswords, substitutions) {
    return (commonPasswords || []).some(common => {
        const normalizedCommon = normalizePassword(String(common), substitutions);
        if (!normalizedCommon) return false;
        if (normalizedPassword === normalizedCommon) return true;

        // Repère notamment « password2026! » sans signaler « mypassword ».
        if (normalizedPassword.startsWith(normalizedCommon)) {
            return isSimplePasswordDecoration(normalizedPassword.slice(normalizedCommon.length));
        }
        if (normalizedPassword.endsWith(normalizedCommon)) {
            return isSimplePasswordDecoration(normalizedPassword.slice(0, -normalizedCommon.length));
        }

        return false;
    });
}

function getSequentialRunTypes(value, minimumLength = 3) {
    const characters = Array.from(value);
    const foundTypes = new Set();
    let runLength = 1;
    let direction = 0;
    let previousType = "";

    for (let index = 1; index < characters.length; index += 1) {
        const previous = characters[index - 1];
        const current = characters[index];
        const previousCode = previous.charCodeAt(0);
        const currentCode = current.charCodeAt(0);

        const getType = character => {
            if (/[0-9]/.test(character)) return "number";
            if (/[a-z]/i.test(character)) return "letter";
            return "";
        };

        const currentType = getType(current);
        const oldType = getType(previous);
        const difference = currentCode - previousCode;
        const currentDirection = difference === 1 ? 1 : difference === -1 ? -1 : 0;

        if (currentType && currentType === oldType && currentType === previousType && currentDirection && currentDirection === direction) {
            runLength += 1;
        } else if (currentType && currentType === oldType && currentDirection) {
            runLength = 2;
            direction = currentDirection;
        } else {
            runLength = 1;
            direction = 0;
        }

        previousType = currentType;
        if (runLength >= minimumLength) foundTypes.add(currentType);
    }

    return foundTypes;
}

function containsKnownPattern(source, patternList, includeReverse = false) {
    for (const rawPattern of (patternList || [])) {
        const pattern = String(rawPattern).normalize("NFKC").toLowerCase();
        if (pattern.length < 3) continue;

        if (source.includes(pattern)) return true;
        if (includeReverse && source.includes(Array.from(pattern).reverse().join(""))) return true;
    }
    return false;
}

function hasRepeatedCharacters(value) {
    if (/(.)\1{2,}/u.test(value)) return true;

    const characters = Array.from(value);
    for (let unitLength = 2; unitLength <= 4; unitLength += 1) {
        for (let index = 0; index + unitLength * 2 <= characters.length; index += 1) {
            const first = characters.slice(index, index + unitLength).join("");
            const second = characters.slice(index + unitLength, index + unitLength * 2).join("");
            if (first === second) return true;
        }
    }
    return false;
}

function detectPersonalDates(password, commonYears = []) {
    const years = new Set();
    const yearPattern = /(?:19|20)\d{2}/g;
    let match;

    while ((match = yearPattern.exec(password)) !== null) {
        years.add(match[0]);
    }

    for (const year of (commonYears || [])) {
        const value = String(year);
        if (value && password.includes(value)) years.add(value);
    }

    const datePatterns = [
        /(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.]\d{2,4}/,
        /(?:19|20)\d{2}[-/.](?:0?[1-9]|1[0-2])[-/.](?:0?[1-9]|[12]\d|3[01])/, 
        /(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])/
    ];

    const hasDateFormat = datePatterns.some(pattern => pattern.test(password));
    if (hasDateFormat) years.add("date");

    return [...years];
}

function formatCrackingEstimate(entropyBits) {
    if (entropyBits <= 0) return tr("estimateImmediate");

    // Scénario purement théorique : 10 milliards d'essais par seconde.
    // Il ne représente pas une vitesse universelle de piratage.
    const log10Years =
        (entropyBits - 1) * Math.LOG10E * Math.LN2
        - Math.log10(1e10)
        - Math.log10(31557600);

    if (log10Years < Math.log10(60 / 31557600)) {
        const seconds = Math.pow(10, log10Years) * 31557600;
        if (seconds < 1) return tr("lessSecond");
        if (seconds < 60) return tr("seconds", { n: Math.max(1, Math.round(seconds)) });
    }

    if (log10Years < 0) {
        const days = Math.pow(10, log10Years) * 365.25;
        if (days < 1) return tr("hoursDays");
        return tr("days", { n: Math.max(1, Math.round(days)) });
    }
    if (log10Years < 3) return tr("years", { n: Math.max(1, Math.round(Math.pow(10, log10Years))) });
    if (log10Years < 6) return tr("thousandYears", { n: (Math.pow(10, log10Years) / 1000).toFixed(1) });
    if (log10Years < 12) return tr("millionYears", { n: (Math.pow(10, log10Years) / 1e6).toFixed(1) });
    if (log10Years < 18) return tr("billionYears", { n: (Math.pow(10, log10Years) / 1e12).toFixed(1) });
    return tr("theoreticalYears", { n: Math.floor(log10Years) });
}

function calculatePasswordScore({ length, characterTypes, detectedPatterns, detectedYears, isCommonPassword }) {
    let score = 0;

    if (length >= 32) score += 80;
    else if (length >= 28) score += 76;
    else if (length >= 24) score += 70;
    else if (length >= 20) score += 62;
    else if (length >= 16) score += 52;
    else if (length >= 14) score += 43;
    else if (length >= 12) score += 34;
    else if (length >= 10) score += 24;
    else if (length >= 8) score += 14;

    score += characterTypes * 5;
    if (characterTypes === 1) score -= 10;
    score -= Math.min(detectedPatterns.length * 12, 36);
    if (detectedYears.length > 0) score -= 8;
    if (isCommonPassword) score -= 45;
    if (length < 8) score = Math.min(score, 5);

    return Math.max(0, Math.min(100, Math.round(score)));
}

function buildSuggestions({ length, characterTypes, detectedPatterns, detectedYears, isCommonPassword }) {
    const problems = [];

    // Les conseils sont classés par priorité : mot courant, motifs, dates, longueur, variété.
    if (isCommonPassword) problems.push(tr("suggestionCommon"));
    if (detectedPatterns.length > 0) problems.push(tr("suggestionPatterns"));
    if (detectedYears.length > 0) problems.push(tr("suggestionYears"));
    if (length < 16) problems.push(tr("suggestionLength"));
    if (characterTypes < 3) problems.push(tr("suggestionVariety"));

    const suggestions = problems.slice(0, 3);

    // Quand aucun défaut majeur n'est repéré, on conserve des conseils généraux utiles.
    if (suggestions.length === 0) {
        suggestions.push(tr("suggestionDifferent"), tr("suggestion2fa"), tr("suggestionManager"));
    } else if (suggestions.length < 3) {
        suggestions.push(tr("suggestionDifferent"));
        if (suggestions.length < 3) suggestions.push(tr("suggestion2fa"));
    }

    return suggestions.slice(0, 3);
}

function analysePasswordValue(password, patterns) {
    const normalizedForAnalysis = String(password).normalize("NFKC");
    const lowerPassword = normalizedForAnalysis.toLowerCase();
    const normalizedPassword = normalizePassword(password, patterns.substitutions || {});
    const length = Array.from(password).length;

    // Les catégories Unicode prennent aussi en compte les alphabets non latins.
    const hasUppercase = /\p{Lu}/u.test(normalizedForAnalysis);
    const hasCasedLowercase = /\p{Ll}/u.test(normalizedForAnalysis);
    const hasUncasedLetters = /\p{L}/u.test(normalizedForAnalysis) && !/[\p{Lu}\p{Ll}]/u.test(normalizedForAnalysis);
    const hasLowercase = hasCasedLowercase || hasUncasedLetters;
    const hasNumbers = /\p{N}/u.test(normalizedForAnalysis);
    const hasSymbols = /[\p{P}\p{S}\s]/u.test(normalizedForAnalysis);
    const characterTypes = [hasUppercase, hasLowercase, hasNumbers, hasSymbols].filter(Boolean).length;

    const detectedPatterns = [];
    const addPattern = category => {
        if (!detectedPatterns.some(item => item.category === category)) {
            detectedPatterns.push({ category });
        }
    };

    const sequenceTypes = getSequentialRunTypes(lowerPassword);
    if (sequenceTypes.has("number") || containsKnownPattern(lowerPassword, patterns.numericSequences)) {
        addPattern(tr("patternNumeric"));
    }
    if (sequenceTypes.has("letter") || containsKnownPattern(lowerPassword, patterns.alphabeticSequences)) {
        addPattern(tr("patternAlphabetic"));
    }

    const keyboardPatterns = [
        ...(patterns.keyboardSequences || []),
        "azerty", "qwerty", "asdf", "qsdf", "zxcvbn"
    ];
    if (containsKnownPattern(lowerPassword, keyboardPatterns, true)) {
        addPattern(tr("patternKeyboard"));
    }

    if (hasRepeatedCharacters(lowerPassword) || containsKnownPattern(lowerPassword, patterns.repetitionPatterns)) {
        addPattern(tr("patternRepeat"));
    }

    const detectedYears = detectPersonalDates(lowerPassword, patterns.commonYears || []);
    const isCommonPassword = matchesCommonPassword(
        normalizedPassword,
        patterns.commonPasswords || [],
        patterns.substitutions || {}
    );

    const percentage = calculatePasswordScore({
        length,
        characterTypes,
        detectedPatterns,
        detectedYears,
        isCommonPassword
    });

    let strength;
    if (percentage <= 20) strength = tr("veryWeak");
    else if (percentage <= 40) strength = tr("weak");
    else if (percentage <= 60) strength = tr("medium");
    else if (percentage <= 84) strength = tr("strong");
    else strength = tr("veryStrong");

    // Le temps de recherche n'est calculé que pour les caractères ASCII imprimables.
    // Pour les autres alphabets, la taille réelle du jeu de caractères est inconnue.
    const isPrintableAscii = /^[\x20-\x7E]+$/.test(normalizedForAnalysis);
    let crackingEstimate = tr("estimateUnavailable");

    if (isPrintableAscii && (isCommonPassword || detectedPatterns.length > 0 || detectedYears.length > 0)) {
        crackingEstimate = tr("estimateImmediate");
    } else if (isPrintableAscii) {
        let poolSize = 0;
        if (hasUppercase) poolSize += 26;
        if (hasLowercase) poolSize += 26;
        if (hasNumbers) poolSize += 10;
        if (hasSymbols) poolSize += 13;

        let entropyBits = poolSize > 1 ? length * Math.log2(poolSize) : 0;
        if (isCommonPassword) entropyBits = 0;
        entropyBits = Math.max(0, entropyBits);
        crackingEstimate = formatCrackingEstimate(entropyBits);
    }

    const suggestions = buildSuggestions({
        length,
        characterTypes,
        detectedPatterns,
        detectedYears,
        isCommonPassword
    });

    return { percentage, strength, crackingEstimate, suggestions };
}

function analyzePassword() {
    if (!passwordInput || !analysisResult) return;

    const password = passwordInput.value;
    if (!password) {
        analysisResult.innerHTML = `<p class="result-placeholder">${tr("resultPlaceholder")}</p>`;
        return;
    }

    const patterns = window.KEY_SECURITY_PATTERNS;
    if (!patterns) {
        analysisResult.textContent = tr("unavailablePatterns");
        return;
    }

    const result = analysePasswordValue(password, patterns);

    // Aucun caractère saisi par l'utilisateur n'est injecté dans ce HTML.
    analysisResult.innerHTML = `
        <div class="analysis-layout">
            <div class="analysis-gauge-wrap">
                <div class="analysis-gauge" style="--score: ${result.percentage}%" role="img" aria-label="${tr("gaugeLabel", { n: result.percentage })}">
                    <div class="gauge-content"><span class="gauge-number">${result.percentage}</span><span class="gauge-percent">%</span></div>
                </div>
                <span class="gauge-caption">${tr("gaugeCaption")}</span>
            </div>
            <div class="analysis-summary">
                <h3>${tr("analysisResult")}</h3>
                <span class="analysis-strength">${result.strength}</span>
                <p class="analysis-explanation">${tr("analysisExplanation")}</p>
            </div>
        </div>
        <div class="analysis-time-card">
            <div class="analysis-time-label">${tr("timeLabel")}</div>
            <div class="analysis-time-value">${result.crackingEstimate}</div>
            <p class="analysis-time-note">${tr("timeNote")}</p>
        </div>
        <div class="analysis-panels">
            <div class="analysis-panel analysis-suggestions">
                <h3>${tr("securityAdvice")}</h3>
                <ul>${result.suggestions.map(suggestion => `<li>${suggestion}</li>`).join("")}</ul>
            </div>
        </div>`;
}

function schedulePasswordAnalysis() {
    clearTimeout(analysisTimer);
    analysisTimer = setTimeout(analyzePassword, analysisDelay);
}

if (passwordInput) passwordInput.addEventListener("input", schedulePasswordAnalysis);
if (analyzeButton) analyzeButton.hidden = true;

if (togglePasswordButton && passwordInput) {
    togglePasswordButton.addEventListener("click", () => {
        const isHidden = passwordInput.type === "password";
        passwordInput.type = isHidden ? "text" : "password";
        togglePasswordButton.textContent = tr(isHidden ? "hide" : "show");
        togglePasswordButton.setAttribute("aria-label", tr(isHidden ? "hide" : "show"));
    });
}

document.addEventListener("keysecurity:languagechange", () => {
    if (!passwordInput || !analysisResult) return;
    if (passwordInput.value) analyzePassword();
    else analysisResult.innerHTML = `<p class="result-placeholder">${tr("resultPlaceholder")}</p>`;
    if (togglePasswordButton) {
        togglePasswordButton.textContent = tr(passwordInput.type === "password" ? "show" : "hide");
    }
});

if (analysisResult) {
    analysisResult.innerHTML = `<p class="result-placeholder">${tr("resultPlaceholder")}</p>`;
}

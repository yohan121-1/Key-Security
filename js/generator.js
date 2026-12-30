/* =====================================
   KEY'SECURITY — PASSWORD GENERATOR
   Version multilingue et sécurisée
===================================== */

(() => {
    "use strict";

    function initialiseGenerator() {
        const passwordOutput = document.getElementById("generated-password");
        const lengthInput = document.getElementById("password-length");
        const lengthValue = document.getElementById("length-value");
        const uppercaseCheckbox = document.getElementById("uppercase");
        const lowercaseCheckbox = document.getElementById("lowercase");
        const numbersCheckbox = document.getElementById("numbers");
        const symbolsCheckbox = document.getElementById("symbols");
        const generateButton = document.getElementById("generate-button");
        const copyButton = document.getElementById("copy-password");

        if (!passwordOutput || !lengthInput || !generateButton) {
            console.error("Key'Security : éléments du générateur introuvables. Vérifie les identifiants dans index.html.");
            return;
        }

        const characterSets = {
            uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
            lowercase: "abcdefghijklmnopqrstuvwxyz",
            numbers: "0123456789",
            symbols: "!?@#$%&*_-+=."
        };

        const MIN_LENGTH = 8;
        const MAX_LENGTH = 128;
        let generatedPassword = "";
        let passwordClearTimer = null;

        const translate = (key) => {
            if (typeof window.t === "function") return window.t(key);
            return key;
        };

        function clearGeneratedPassword() {
            if (passwordClearTimer !== null) {
                window.clearTimeout(passwordClearTimer);
                passwordClearTimer = null;
            }
            generatedPassword = "";
            passwordOutput.textContent = translate("generatedPlaceholder");
            if (copyButton) {
                copyButton.textContent = translate("copy");
                copyButton.classList.remove("copied");
            }
        }

        // Entiers aléatoires sans biais, fournis par le générateur cryptographique du navigateur.
        function secureRandomInt(max) {
            if (!Number.isInteger(max) || max < 1 || max > 0x100000000) {
                throw new Error("Limite aléatoire invalide.");
            }
            if (!window.crypto || typeof window.crypto.getRandomValues !== "function") {
                throw new Error("Le générateur cryptographique du navigateur est indisponible.");
            }

            const range = 0x100000000;
            const limit = range - (range % max);
            const buffer = new Uint32Array(1);
            let value;
            do {
                window.crypto.getRandomValues(buffer);
                value = buffer[0];
            } while (value >= limit);
            return value % max;
        }

        function secureShuffle(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = secureRandomInt(i + 1);
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }

        function getSelectedCharacterSets() {
            const selectedSets = [];
            if (uppercaseCheckbox?.checked) selectedSets.push(characterSets.uppercase);
            if (lowercaseCheckbox?.checked) selectedSets.push(characterSets.lowercase);
            if (numbersCheckbox?.checked) selectedSets.push(characterSets.numbers);
            if (symbolsCheckbox?.checked) selectedSets.push(characterSets.symbols);
            return selectedSets;
        }

        function generatePassword() {
            if (passwordClearTimer !== null) {
                window.clearTimeout(passwordClearTimer);
                passwordClearTimer = null;
            }
            generatedPassword = "";
            if (copyButton) {
                copyButton.textContent = translate("copy");
                copyButton.classList.remove("copied");
            }

            const length = Number(lengthInput.value);
            if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
                passwordOutput.textContent = translate("invalidLength");
                return;
            }

            const selectedSets = getSelectedCharacterSets();
            if (selectedSets.length === 0) {
                passwordOutput.textContent = translate("selectCategory");
                return;
            }
            if (length < selectedSets.length) {
                passwordOutput.textContent = translate("increaseLength");
                return;
            }

            try {
                const allCharacters = selectedSets.join("");
                const passwordCharacters = [];

                // Garantit au moins un caractère de chaque catégorie sélectionnée.
                for (const set of selectedSets) {
                    passwordCharacters.push(set[secureRandomInt(set.length)]);
                }

                while (passwordCharacters.length < length) {
                    passwordCharacters.push(allCharacters[secureRandomInt(allCharacters.length)]);
                }

                secureShuffle(passwordCharacters);
                generatedPassword = passwordCharacters.join("");
                passwordOutput.textContent = generatedPassword;
            } catch (error) {
                generatedPassword = "";
                passwordOutput.textContent = translate("generationError");
                console.error("Erreur du générateur Key'Security :", error);
            }
        }

        if (lengthValue) {
            lengthInput.addEventListener("input", () => {
                lengthValue.textContent = lengthInput.value;
            });
            lengthValue.textContent = lengthInput.value;
        }

        generateButton.addEventListener("click", generatePassword);

        if (copyButton) {
            copyButton.addEventListener("click", async () => {
                if (!generatedPassword) return;
                try {
                    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
                        throw new Error("Presse-papiers indisponible dans ce contexte.");
                    }
                    await navigator.clipboard.writeText(generatedPassword);
                    copyButton.textContent = translate("copied");
                    copyButton.classList.add("copied");
                    if (passwordClearTimer !== null) window.clearTimeout(passwordClearTimer);
                    passwordClearTimer = window.setTimeout(clearGeneratedPassword, 5000);
                } catch (error) {
                    copyButton.textContent = translate("copyDenied");
                    console.error("Impossible de copier le mot de passe :", error);
                }
            });
        }

        document.addEventListener("keysecurity:languagechange", () => {
            passwordOutput.textContent = generatedPassword || translate("generatedPlaceholder");
            if (copyButton && !copyButton.classList.contains("copied")) {
                copyButton.textContent = translate("copy");
            }
        });

        clearGeneratedPassword();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialiseGenerator, { once: true });
    } else {
        initialiseGenerator();
    }
})();

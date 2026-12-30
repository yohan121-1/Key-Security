/* =====================================
   KEY'SECURITY — HERO CAROUSEL
   Rotation automatique + traduction en temps réel
===================================== */

(() => {
    "use strict";

    const carouselMessages = [
        {
            categoryKey: "carousel0Category",
            numberKey: "carouselNumber0",
            titleKey: "carousel0Title",
            descriptionKey: "carousel0Description",
            sourceKey: "carousel0Source"
        },
        {
            categoryKey: "carousel1Category",
            numberKey: "carouselNumber1",
            titleKey: "carousel1Title",
            descriptionKey: "carousel1Description"
        },
        {
            categoryKey: "carousel2Category",
            numberKey: "carouselNumber2",
            titleKey: "carousel2Title",
            descriptionKey: "carousel2Description"
        },
        {
            categoryKey: "carousel3Category",
            numberKey: "carouselNumber3",
            titleKey: "carousel3Title",
            descriptionKey: "carousel3Description"
        },
        {
            categoryKey: "carousel4Category",
            numberKey: "carouselNumber4",
            titleKey: "carousel4Title",
            descriptionKey: "carousel4Description"
        }
    ];

    const carouselDelay = 5500;
    const transitionDuration = 600;

    let currentMessageIndex = 0;
    let carouselTimer = null;
    let transitionTimer = null;
    let elements = {};

    function translate(key) {
        if (typeof window.t === "function") {
            return window.t(key);
        }

        const dictionaries = window.KEY_SECURITY_TRANSLATIONS;
        const language = document.documentElement.lang || "fr";
        return dictionaries?.[language]?.[key]
            ?? dictionaries?.fr?.[key]
            ?? key;
    }

    function displayCarouselMessage(index) {
        const message = carouselMessages[index];
        if (!message || !elements.category) return;

        elements.category.textContent = translate(message.categoryKey);
        elements.number.textContent = translate(message.numberKey);
        elements.title.textContent = translate(message.titleKey);
        elements.description.textContent = translate(message.descriptionKey);

        const source = message.sourceKey ? translate(message.sourceKey) : "";
        elements.source.textContent = source;
        elements.source.hidden = !source;

        elements.counter.innerHTML =
            `${String(index + 1).padStart(2, "0")} <span>/ ${String(carouselMessages.length).padStart(2, "0")}</span>`;
    }

    function restartProgress() {
        if (!elements.progress) return;

        elements.progress.classList.remove("is-running");
        void elements.progress.offsetWidth;
        elements.progress.classList.add("is-running");
    }

    function scheduleNextMessage() {
        clearTimeout(carouselTimer);
        carouselTimer = setTimeout(nextCarouselMessage, carouselDelay);
    }

    function nextCarouselMessage() {
        if (!elements.message) return;

        // Le changement de conseil reste actif même si les animations
        // sont désactivées dans les préférences d'accessibilité du système.
        const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

        if (reduceMotion) {
            currentMessageIndex = (currentMessageIndex + 1) % carouselMessages.length;
            displayCarouselMessage(currentMessageIndex);
            restartProgress();
            scheduleNextMessage();
            return;
        }

        elements.message.classList.add("is-exiting");
        clearTimeout(transitionTimer);

        transitionTimer = setTimeout(() => {
            currentMessageIndex = (currentMessageIndex + 1) % carouselMessages.length;
            displayCarouselMessage(currentMessageIndex);

            elements.message.classList.remove("is-exiting");
            elements.message.classList.add("is-entering");
            void elements.message.offsetWidth;
            elements.message.classList.remove("is-entering");

            restartProgress();
            scheduleNextMessage();
        }, transitionDuration);
    }

    function handleLanguageChange() {
        // On garde le conseil affiché, mais on remplace immédiatement
        // tous ses textes par ceux de la langue sélectionnée.
        displayCarouselMessage(currentMessageIndex);
    }

    function initialiseCarousel() {
        elements = {
            message: document.getElementById("carousel-message"),
            category: document.getElementById("carousel-category"),
            number: document.getElementById("carousel-number"),
            title: document.getElementById("carousel-title"),
            description: document.getElementById("carousel-description"),
            source: document.getElementById("carousel-source"),
            counter: document.getElementById("carousel-counter"),
            progress: document.getElementById("carousel-progress-bar")
        };

        if (Object.values(elements).some(element => !element)) {
            console.warn("Key'Security : certains éléments du carrousel sont introuvables.");
            return;
        }

        displayCarouselMessage(currentMessageIndex);
        restartProgress();
        scheduleNextMessage();

        document.addEventListener("keysecurity:languagechange", handleLanguageChange);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialiseCarousel, { once: true });
    } else {
        initialiseCarousel();
    }
})();

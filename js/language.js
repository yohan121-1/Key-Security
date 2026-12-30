/* KEY'SECURITY — Gestion des langues */
(() => {
  const languages = [
    { code: "fr", flag: "fr.svg", name: "Français" },
    { code: "en", flag: "gb.svg", name: "English" },
    { code: "es", flag: "es.svg", name: "Español" },
    { code: "de", flag: "de.svg", name: "Deutsch" },
    { code: "it", flag: "it.svg", name: "Italiano" },
    { code: "ru", flag: "ru.svg", name: "Русский" },
    { code: "zh", flag: "zh.svg", name: "中文" },
    { code: "ja", flag: "ja.svg", name: "日本語" },
    { code: "ko", flag: "ko.svg", name: "한국어" },
    { code: "ar", flag: "ar.svg", name: "العربية" }
  ];

  const translations = window.KEY_SECURITY_TRANSLATIONS || {};
  const storageKey = "keysecurity-language";
  const flagFolder = "assets/flags/";
  let currentLanguage = "fr";

  function translate(key, variables = {}) {
    const dictionary = translations[currentLanguage] || translations.fr || {};
    let value = dictionary[key] ?? translations.fr?.[key] ?? key;
    Object.entries(variables).forEach(([name, replacement]) => {
      value = value.replaceAll(`{${name}}`, String(replacement));
    });
    return value;
  }

  function getLanguageFlag(code = currentLanguage) {
    const language = languages.find(item => item.code === code);
    return language ? `${flagFolder}${language.flag}` : `${flagFolder}fr.svg`;
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = translate(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      element.placeholder = translate(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
      element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
    });

    document.title = translate("pageTitle");
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = translate("metaDescription");
  }

  function updateLanguageButton() {
    const button = document.getElementById("language-toggle");
    if (!button) return;

    const selected = languages.find(item => item.code === currentLanguage) || languages[0];
    const flagImage = button.querySelector(".language-toggle-flag img");
    const name = button.querySelector(".language-toggle-name");

    if (flagImage) {
      flagImage.src = getLanguageFlag(selected.code);
      flagImage.alt = "";
    }
    if (name) name.textContent = selected.name;

    const accessibleName = `${translate("languageMenu")} — ${selected.name}`;
    button.setAttribute("aria-label", accessibleName);
    button.title = accessibleName;
  }

  function setLanguage(code, save = true) {
    if (!translations[code]) code = "fr";
    currentLanguage = code;

    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("language-rtl", code === "ar");

    if (save) {
      try { localStorage.setItem(storageKey, code); } catch (error) { /* stockage indisponible */ }
    }

    applyStaticTranslations();
    updateLanguageButton();
    document.dispatchEvent(new CustomEvent("keysecurity:languagechange", {
      detail: { language: code }
    }));
  }

  function createFlagImage(language, className) {
    const image = document.createElement("img");
    image.className = className;
    image.src = getLanguageFlag(language.code);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    return image;
  }

  function buildLanguageOptions(container, onSelect) {
    container.replaceChildren();
    languages.forEach(language => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "language-option";
      button.dataset.language = language.code;

      const flag = document.createElement("span");
      flag.className = "language-option-flag";
      flag.setAttribute("aria-hidden", "true");
      flag.appendChild(createFlagImage(language, "language-option-flag-image"));

      const name = document.createElement("span");
      name.className = "language-option-name";
      name.textContent = language.name;

      button.append(flag, name);
      button.addEventListener("click", () => onSelect(language.code));
      container.appendChild(button);
    });
  }

  function initialiseLanguageInterface() {
    const overlay = document.getElementById("language-overlay");
    const options = document.getElementById("language-options");
    const toggle = document.getElementById("language-toggle");
    const menu = document.getElementById("language-menu");
    const menuOptions = document.getElementById("language-menu-options");

    if (!overlay || !options || !toggle || !menu || !menuOptions) return;

    const savedLanguage = (() => {
      try { return localStorage.getItem(storageKey); } catch (error) { return null; }
    })();

    buildLanguageOptions(options, code => {
      setLanguage(code);
      overlay.hidden = true;
      document.body.classList.remove("language-selection-open");
    });

    buildLanguageOptions(menuOptions, code => {
      setLanguage(code);
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    });

    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage, false);
      overlay.hidden = true;
    } else {
      setLanguage("fr", false);
      overlay.hidden = false;
      document.body.classList.add("language-selection-open");
    }

    toggle.addEventListener("click", event => {
      event.stopPropagation();
      menu.hidden = !menu.hidden;
      toggle.setAttribute("aria-expanded", String(!menu.hidden));
    });

    document.addEventListener("click", event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  window.KEY_SECURITY_LANGUAGE = {
    t: translate,
    setLanguage,
    getLanguage: () => currentLanguage,
    getLanguages: () => languages.slice(),
    getFlag: getLanguageFlag
  };
  window.t = translate;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseLanguageInterface);
  } else {
    initialiseLanguageInterface();
  }
})();

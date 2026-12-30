/* KEY'SECURITY — SCRIPT PRINCIPAL */

const mainPasswordInput = document.getElementById("password-input");
const mainAnalyzeButton = document.getElementById("analyze-button");

// L'analyseur fonctionne automatiquement. On garde le raccourci Entrée
// uniquement si un bouton d'analyse existe dans le HTML.
if (mainPasswordInput && mainAnalyzeButton) {
    mainPasswordInput.addEventListener("keydown", event => {
        if (event.key === "Enter") mainAnalyzeButton.click();
    });
}

// Navigation fluide entre les sections.
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const target = document.querySelector(targetId);
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});

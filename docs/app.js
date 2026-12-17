function createNewsCards(containerId, region) {
    const container = document.getElementById(containerId);

    for (let i = 1; i <= 6; i++) {
        const article = document.createElement("article");
        const number = document.createElement("span");
        const title = document.createElement("h3");
        const summary = document.createElement("p");

        number.className = "news-number";
        number.textContent = "0" + i;

        title.textContent = "Wiadomość testowa nr " + i;

        summary.textContent =
            "Tutaj pojawi się streszczenie wiadomości " + region + ".";

        article.append(number, title, summary);
        container.appendChild(article);
    }
}

createNewsCards("world-news", "ze świata");
createNewsCards("poland-news", "z Polski");

// Przełącznik dzień / noc (domyślnie noc)
function setupThemeToggle() {
    const button = document.getElementById("theme-toggle");
    if (!button) return;

    const icon = button.querySelector(".theme-toggle-icon");
    const label = button.querySelector(".theme-toggle-label");

    function applyTheme(theme) {
        const isLight = theme === "light";

        if (isLight) {
            document.documentElement.dataset.theme = "light";
        } else {
            delete document.documentElement.dataset.theme;
        }

        // Przycisk pokazuje tryb, na który można się przełączyć
        icon.textContent = isLight ? "🌙" : "☀️";
        label.textContent = isLight ? "Tryb nocny" : "Tryb dzienny";
    }

    applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");

    button.addEventListener("click", function () {
        const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        applyTheme(next);

        try {
            localStorage.setItem("theme", next);
        } catch (e) {}
    });
}

setupThemeToggle();
// Adres pliku z wiadomościami
const REPORT_URL = "data/report.json";
const EMPTY_TEXT = "Brak danych";

// Pokazuje komunikat o stanie (wczytywanie / błąd)
function showStatus(message) {
    const status = document.getElementById("report-status");
    if (!status) return;
    status.textContent = message;
    status.hidden = !message;
}

// Tekst z JSON-a: zawsze zwykły tekst, pusta wartość zamienia się na "Brak danych"
function asText(value) {
    return typeof value === "string" && value.trim() !== "" ? value.trim() : EMPTY_TEXT;
}

// Data w formacie RRRR-MM-DD -> "17 grudnia 2026"
function formatDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return EMPTY_TEXT;
    }
    const date = new Date(value + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) return EMPTY_TEXT;
    return date.toLocaleDateString("pl-PL", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    });
}

// Sprawdza, czy struktura JSON-a jest poprawna; w razie problemu rzuca błąd
function validateReport(report) {
    if (report === null || typeof report !== "object" || Array.isArray(report)) {
        throw new Error("Plik raportu ma niepoprawną strukturę.");
    }
    ["world", "poland"].forEach(function (key) {
        if (!Array.isArray(report[key])) {
            throw new Error('Brakuje listy wiadomości "' + key + '".');
        }
    });
}

// Pomocnik: tworzy element z tekstem (textContent chroni przed wstrzykiwaniem kodu)
function createElement(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
}

// Pojedynczy blok analizy: nagłówek + akapit
function addAnalysisBlock(parent, heading, text) {
    parent.append(createElement("h4", heading), createElement("p", asText(text)));
}

// Lista źródeł; link tylko dla adresów http/https, inaczej zwykły tekst
function createSourcesList(sources) {
    const list = document.createElement("ul");

    if (!Array.isArray(sources) || sources.length === 0) {
        list.appendChild(createElement("li", EMPTY_TEXT));
        return list;
    }

    sources.forEach(function (source) {
        const item = document.createElement("li");
        const name = asText(source && source.name);
        let url = null;

        try {
            const parsed = new URL(source && source.url);
            if (parsed.protocol === "https:" || parsed.protocol === "http:") {
                url = parsed.href;
            }
        } catch (e) {}

        if (url) {
            const link = createElement("a", name);
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            item.appendChild(link);
        } else {
            item.textContent = name;
        }
        list.appendChild(item);
    });

    return list;
}

// Karta jednej wiadomości
function createNewsCard(news, index) {
    const item = news && typeof news === "object" ? news : {};
    const article = document.createElement("article");
    const header = document.createElement("div");
    const number = createElement("span", String(index + 1).padStart(2, "0"), "news-number");
    const category = createElement("span", asText(item.category), "news-category");
    const title = createElement("h3", asText(item.title));
    const summary = createElement("p", asText(item.summary));

    header.append(number, category);

    const details = createElement("details", undefined, "news-details");
    details.appendChild(createElement("summary", "Zobacz analizę i źródła"));

    addAnalysisBlock(details, "Dlaczego to ważne?", item.importance);
    addAnalysisBlock(details, "Porównanie źródeł", item.comparison);
    addAnalysisBlock(details, "Wspólne ustalenia", item.agreements);
    addAnalysisBlock(details, "Rozbieżności i niepewności", item.differences);
    details.appendChild(createElement("h4", "Źródła informacji"));
    details.appendChild(createSourcesList(item.sources));

    article.append(header, title, summary, details);
    return article;
}

// Wypełnia jedną sekcję (świat / Polska)
function renderNews(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.replaceChildren();

    if (items.length === 0) {
        container.appendChild(createElement("p", "Brak wiadomości w tym wydaniu."));
        return;
    }

    items.forEach(function (news, index) {
        container.appendChild(createNewsCard(news, index));
    });
}

// Daty wydania i analizowanych wydarzeń
function renderDates(report) {
    const dates = document.getElementById("report-dates");
    if (!dates) return;

    dates.textContent =
        "Wydanie z dnia: " + formatDate(report.edition_date) +
        " (publikacja o " + asText(report.publication_time) + ")" +
        " · Wydarzenia z dnia: " + formatDate(report.event_date);
    dates.hidden = false;
}

// Baner o danych testowych: ukrywany tylko, gdy raport jawnie ma test_mode: false
function renderTestBanner(report) {
    const banner = document.getElementById("test-banner");
    if (banner) banner.hidden = report.test_mode === false;
}

// Wczytuje raport i pokazuje wiadomości; błędy kończą się czytelnym komunikatem
async function loadReport() {
    showStatus("Wczytywanie wiadomości…");

    try {
        const response = await fetch(REPORT_URL, { cache: "no-cache" });
        if (!response.ok) {
            throw new Error("Serwer odpowiedział kodem " + response.status + ".");
        }

        const report = await response.json();
        validateReport(report);

        renderTestBanner(report);
        renderDates(report);
        renderNews("world-news", report.world);
        renderNews("poland-news", report.poland);
        showStatus("");
    } catch (error) {
        console.error("Błąd wczytywania raportu:", error);
        showStatus(
            "Nie udało się wczytać wiadomości. Spróbuj odświeżyć stronę za chwilę. " +
            "Jeśli otwierasz plik bezpośrednio z dysku, uruchom stronę przez lokalny serwer."
        );
    }
}

loadReport();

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
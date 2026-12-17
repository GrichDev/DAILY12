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
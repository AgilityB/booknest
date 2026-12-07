import defaultCover from "../images/default-cover.svg";

/**
 * Initialize the responsive navigation menu.
 */
export function initializeNavigation() {
    const menuToggle = document.querySelector("#menu-toggle");
    const navigation = document.querySelector(
        "#primary-navigation"
    );

    if (!menuToggle || !navigation) {
        return;
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );
    });
}

/**
 * Update the footer copyright year.
 */
export function updateFooterYear() {
    const yearElement = document.querySelector("#current-year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

/**
 * Initialize shared interface components.
 */
export function initializeUI() {
    initializeNavigation();
    updateFooterYear();
}


// =========================================
// Create a DOM element
// =========================================

export function createElement(tag, className = "", text = "") {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = text;
    }

    return element;

}

// =========================================
// Create an individual book card
// =========================================

export function createBookCard(book) {

    const card = createElement("article", "book-card");

    card.dataset.bookId = book.id;

    // Book cover

    const cover = createElement("img", "book-cover");

    cover.src = book.cover || defaultCover;
    cover.alt = `Cover of ${book.title}`;
    cover.loading = "lazy";
    cover.width = 200;
    cover.height = 300;

    cover.addEventListener("error", () => {

        cover.src = defaultCover;

    }, { once: true });

    // Book information

    const content = createElement(
        "div",
        "book-card-content"
    );

    const title = createElement(
        "h3",
        "book-title",
        book.title
    );

    const author = createElement(
        "p",
        "book-author",
        book.authors.join(", ")
    );

    const metadata = createElement(
        "p",
        "book-meta",
        `${book.categories[0]} | ${book.publishedYear}`
    );

    // Card actions

    const actions = createElement(
        "div",
        "book-card-actions"
    );

    const detailsLink = createElement(
        "a",
        "button",
        "View Details"
    );

    detailsLink.href =
        `./details.html?id=${encodeURIComponent(book.id)}`;

    detailsLink.setAttribute(
        "aria-label",
        `View details for ${book.title}`
    );

    const favoriteButton = createElement(
        "button",
        "button button--secondary",
        "Favorite"
    );

    favoriteButton.type = "button";
    favoriteButton.disabled = true;

    favoriteButton.dataset.bookId = book.id;

    favoriteButton.setAttribute(
        "aria-label",
        `Add ${book.title} to favorites`
    );

    favoriteButton.setAttribute(
        "aria-pressed",
        "false"
    );

    // Assemble the book card

    actions.append(
        detailsLink,
        favoriteButton
    );

    content.append(
        title,
        author,
        metadata,
        actions
    );

    card.append(
        cover,
        content
    );

    return card;

}

// =========================================
// Render a collection of books
// =========================================

export function renderBookCards(books, container) {

    const fragment = document.createDocumentFragment();

    books.forEach((book) => {

        const card = createBookCard(book);

        fragment.append(card);

    });

    container.replaceChildren(fragment);

}

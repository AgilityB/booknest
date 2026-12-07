
import { initializeUI } from "./ui.js";

import { getBookById } from "./google-books.js";

import { normalizeGoogleBook } from "./book-model.js";

import defaultCover from "../images/default-cover.svg";

initializeUI();

// =========================================
// Retrieve the selected book ID
// =========================================

const params = new URLSearchParams(
    window.location.search
);

const bookId = params.get("id")?.trim();

// =========================================
// DOM elements
// =========================================

const detailsContent = document.querySelector(
    "#details-content"
);

const loadingState = document.querySelector(
    "#details-loading"
);

const errorState = document.querySelector(
    "#details-error"
);

const errorMessage = document.querySelector(
    "#details-error-message"
);

const detailsStatus = document.querySelector(
    "#details-status"
);

const retryButton = document.querySelector(
    "#details-retry"
);

let isLoading = false;

// =========================================
// Update text content
// =========================================

function setText(selector, value) {

    const element = document.querySelector(selector);

    if (element) {

        element.textContent = value;

    }

}

// =========================================
// Manage interface states
// =========================================

function setViewState(state) {

    loadingState.hidden = state !== "loading";

    errorState.hidden = state !== "error";

    detailsContent.hidden = state !== "success";

    detailsContent.setAttribute(
        "aria-busy",
        String(state === "loading")
    );

}

// =========================================
// Format language names
// =========================================

function formatLanguage(language) {

    if (!language || language === "Unknown") {

        return "Not available";

    }

    try {

        const languageNames = new Intl.DisplayNames(
            ["en"],
            { type: "language" }
        );

        return languageNames.of(language) || language;

    } catch {

        return language;

    }

}

// =========================================
// Convert HTML descriptions to plain text
// =========================================

function formatDescription(description) {

    if (!description) {

        return "No description available.";

    }

    const parser = new DOMParser();

    const parsedDocument = parser.parseFromString(
        description,
        "text/html"
    );

    parsedDocument
        .querySelectorAll("script, style, iframe")
        .forEach((element) => element.remove());

    parsedDocument
        .querySelectorAll("p, div, li, br")
        .forEach((element) => {
            element.append("\n");
        });

    return parsedDocument.body.textContent.trim()
        || "No description available.";

}

// =========================================
// Configure the preview link
// =========================================

function renderPreviewLink(previewLink) {

    const link = document.querySelector("#preview-link");

    link.hidden = true;
    link.removeAttribute("href");

    if (!previewLink) {

        return;

    }

    try {

        const url = new URL(previewLink);

        if (url.protocol === "http:") {

            url.protocol = "https:";

        }

        if (url.protocol !== "https:") {

            return;

        }

        link.href = url.href;
        link.hidden = false;

    } catch {

        link.hidden = true;

    }

}

// =========================================
// Render book cover
// =========================================

function renderBookCover(book) {

    const cover = document.querySelector("#detail-cover");

    cover.onerror = () => {

        cover.onerror = null;
        cover.src = defaultCover;

    };

    cover.src = book.cover || defaultCover;

    cover.alt = `Cover of ${book.title}`;

}

// =========================================
// Render book information
// =========================================

function renderBookDetails(book) {

    document.title = `${book.title} | BookNest`;

    const authors = book.authors.join(", ");

    const rating = book.averageRating !== null
        ? `Rating: ${book.averageRating} / 5`
        : "Rating: Not available";

    renderBookCover(book);

    setText("#detail-title", book.title);

    setText("#detail-author", `By ${authors}`);

    setText("#detail-category", book.categories[0]);

    setText("#detail-rating", rating);

    setText(
        "#detail-published",
        book.publishedDate === "Unknown"
            ? "Not available"
            : book.publishedDate
    );

    setText(
        "#detail-pages",
        book.pageCount > 0
            ? book.pageCount
            : "Not available"
    );

    setText(
        "#detail-language",
        formatLanguage(book.language)
    );

    setText("#detail-publisher", book.publisher);

    setText(
        "#detail-description",
        formatDescription(book.description)
    );

    setText("#author-name", authors);

    setText(
        "#detail-isbn10",
        book.isbn10 ?? "Not available"
    );

    setText(
        "#detail-isbn13",
        book.isbn13 ?? "Not available"
    );

    setText(
        "#detail-categories",
        book.categories.join(", ")
    );

    renderPreviewLink(book.previewLink);

    // Prepare controls for Week 6 functionality

    document.querySelector(
        "#add-to-library"
    ).dataset.bookId = book.id;

    document.querySelector(
        "#favorite-button"
    ).dataset.bookId = book.id;

}

// =========================================
// Retrieve the selected book
// =========================================

async function loadBookDetails() {

    if (isLoading) {

        return;

    }

    if (!bookId) {

        errorMessage.textContent =
            "No book was selected. Please select a book from Discover.";

        retryButton.hidden = true;

        setViewState("error");

        return;

    }

    isLoading = true;

    retryButton.disabled = true;

    detailsStatus.textContent = "";

    setViewState("loading");

    try {

        // Retrieve raw book information

        const response = await getBookById(bookId);

        // Normalize the API response

        const book = normalizeGoogleBook(response);

        if (!book.id) {

            throw new Error(
                "The selected book could not be found."
            );

        }

        // Display the selected book

        renderBookDetails(book);

        detailsStatus.textContent =
            `Book information loaded: ${book.title}`;

        setViewState("success");

    } catch (error) {

        errorMessage.textContent =
            error instanceof Error
                ? error.message
                : "Unable to retrieve book information.";

        retryButton.hidden = false;

        setViewState("error");

    } finally {

        isLoading = false;

        retryButton.disabled = false;

    }

}

// =========================================
// Retry unsuccessful requests
// =========================================

retryButton.addEventListener(
    "click",
    loadBookDetails
);

// Initial page loading

loadBookDetails();

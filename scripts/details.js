import { enrichBook } from "./book-enrichment.js";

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

    const cover = document.querySelector(
        "#detail-cover"
    );

    const coverOptions = [...new Set([

        book.cover,

        book.alternativeCover,

        defaultCover

    ].filter(Boolean))];

    // Always use the local placeholder last

    const fallbackOptions = coverOptions.filter(
        url => url !== defaultCover
    );

    fallbackOptions.push(defaultCover);

    let currentIndex = 0;

    cover.alt = `Cover of ${book.title}`;

    cover.onerror = () => {

        currentIndex++;

        if (currentIndex < fallbackOptions.length) {

            cover.src = fallbackOptions[currentIndex];

        } else {

            cover.onerror = null;

        }

    };

    cover.src = fallbackOptions[currentIndex];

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

    // Render supplementary information

    renderAuthorInformation(book);

    renderEditionInformation(book);

    renderDataSources(book);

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

        await loadSupplementaryDetails(book);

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

// =========================================
// Render supplementary author information
// =========================================

function renderAuthorInformation(book) {

    const author = book.authorDetails;

    const photo = document.querySelector(
        "#author-photo"
    );

    const dates = document.querySelector(
        "#author-dates"
    );

    const profileLink = document.querySelector(
        "#author-profile-link"
    );

    photo.hidden = true;
    photo.onerror = null;
    photo.onload = null;
    photo.removeAttribute("src");

    dates.hidden = true;

    profileLink.hidden = true;
    profileLink.removeAttribute("href");

    setText(
        "#author-name",
        author?.name ?? book.authors.join(", ")
    );

    setText(
        "#author-biography",
        author?.biography ||
        "Author biography is not available."
    );

    if (!author) {

        return;

    }

    const dateInformation = [

        author.birthDate
            ? `Born: ${author.birthDate}`
            : null,

        author.deathDate
            ? `Died: ${author.deathDate}`
            : null

    ].filter(Boolean);

    if (dateInformation.length > 0) {

        dates.textContent =
            dateInformation.join(" | ");

        dates.hidden = false;

    }

    if (author.photo) {

        photo.alt = `Portrait of ${author.name}`;

        photo.onload = () => {

            photo.hidden = false;

        };

        photo.onerror = () => {

            photo.hidden = true;

        };

        photo.src = author.photo;

    }

    if (/^OL\d+A$/.test(author.id)) {

        profileLink.href =
            `https://openlibrary.org/authors/${author.id}`;

        profileLink.hidden = false;

    }

}

// =========================================
// Load supplementary Open Library data
// =========================================

async function loadSupplementaryDetails(book) {

    setText(
        "#author-status",
        "Retrieving supplementary author information..."
    );

    setText(
        "#supplementary-status",
        "Checking Open Library for additional information..."
    );

    try {

        const enrichedBook = await enrichBook(book);

        if (!enrichedBook) {

            throw new Error(
                "Supplementary information is unavailable."
            );

        }

        renderBookDetails(enrichedBook);

        const hasOpenLibrary =
            enrichedBook.sources.includes(
                "open-library"
            );

        setText(
            "#supplementary-status",
            hasOpenLibrary
                ? "Supplementary information loaded."
                : "No matching supplementary information is available."
        );

    } catch {

        setText(
            "#supplementary-status",
            "Supplementary information is currently unavailable."
        );

    } finally {

        setText("#author-status", "");

    }

}

// =========================================
// Render supplementary edition information
// =========================================

function renderEditionInformation(book) {

    setText(
        "#detail-edition",
        book.editionName ?? "Not available"
    );

    setText(
        "#detail-format",
        book.physicalFormat ?? "Not available"
    );

    setText(
        "#detail-first-published",
        book.firstPublished ?? "Not available"
    );

    const editionLink = document.querySelector(
        "#open-library-edition-link"
    );

    editionLink.hidden = true;
    editionLink.removeAttribute("href");

    setText(
        "#open-library-edition",
        "Not available"
    );

    if (/^OL\d+M$/.test(book.openLibraryEditionId)) {

        setText(
            "#open-library-edition",
            book.openLibraryEditionId
        );

        editionLink.href =
            `https://openlibrary.org/books/${book.openLibraryEditionId}`;

        editionLink.hidden = false;

    }

}

// =========================================
// Render data source attribution
// =========================================

function renderDataSources(book) {

    const hasOpenLibrary =
        book.sources?.includes("open-library");

    setText(
        "#data-sources",
        hasOpenLibrary
            ? "Book information provided by Google Books and Open Library."
            : "Book information provided by Google Books."
    );

}

// Initial page loading

loadBookDetails();

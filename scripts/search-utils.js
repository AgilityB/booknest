import { filterBooksByAuthor } from "./book-model.js";

// =========================================
// Normalize search input
// =========================================

export function normalizeSearchInput(value) {

    return String(value ?? "")
        .trim()
        .replace(/\s+/g, " ");

}

// =========================================
// Normalize ISBN identifiers
// =========================================

export function normalizeISBN(value) {

    return String(value ?? "")
        .replace(/[\s-]/g, "")
        .toUpperCase();

}

// =========================================
// Detect ISBN format
// =========================================

export function isISBN(value) {

    const isbn = normalizeISBN(value);

    const isbn10Pattern = /^\d{9}[\dX]$/;

    const isbn13Pattern = /^\d{13}$/;

    return isbn10Pattern.test(isbn) ||
        isbn13Pattern.test(isbn);

}

// =========================================
// Generate Google Books search queries
// =========================================

export function buildSearchQuery(
    value,
    mode = "all"
) {

    const input = normalizeSearchInput(value);

    if (!input) {

        throw new Error(
            "Please enter a search term."
        );

    }

    const supportedModes = [
        "all",
        "title",
        "author",
        "isbn"
    ];

    if (!supportedModes.includes(mode)) {

        throw new Error(
            "Invalid search mode."
        );

    }

    if (mode === "isbn") {

        if (!isISBN(input)) {

            throw new Error(
                "Please enter a valid ISBN-10 or ISBN-13."
            );

        }

        return `isbn:${normalizeISBN(input)}`;

    }

    // Detect ISBN automatically in general search

    if (mode === "all" && isISBN(input)) {

        return `isbn:${normalizeISBN(input)}`;

    }

    // Remove embedded quotation marks before
    // constructing a quoted field query

    const phrase = input.replace(/"/g, "").trim();

    if (mode === "title" || mode === "author") {

        if (!phrase) {

            throw new Error(
                "Please enter a valid search term."
            );

        }

    }

    switch (mode) {

        case "title":

            return `intitle:"${phrase}"`;

        case "author":

            return `inauthor:"${phrase}"`;

        default:

            return input;

    }

}

// =========================================
// Search interface configuration
// =========================================

const SEARCH_MODES = {

    all: {

        label: "Search books",

        placeholder: "Enter a title, author or ISBN",

        hint: "Search across all available book information."

    },

    title: {

        label: "Book title",

        placeholder: "Enter a book title",

        hint: "Search for books by their titles."

    },

    author: {

        label: "Author name",

        placeholder: "Enter an author's name",

        hint: "Search for books written by a particular author."

    },

    isbn: {

        label: "ISBN number",

        placeholder: "Enter an ISBN-10 or ISBN-13",

        hint: "You can enter an ISBN with or without hyphens."

    }

};

export function getSearchConfiguration(
    mode = "all"
) {

    return {

        ...(SEARCH_MODES[mode] ?? SEARCH_MODES.all)

    };

}

// =========================================
// Filter book search results
// =========================================

export function filterSearchResults(
    books,
    searchTerm,
    mode = "all"
) {
    const term = normalizeSearchInput(searchTerm)
        .replace(/"/g, "")
        .toLowerCase();

    if (!term) return books;

    switch (mode) {
        case "author":
            return filterBooksByAuthor(books, term);

        case "title":
            return books.filter(book =>
                normalizeSearchInput(book.title)
                    .toLowerCase()
                    .includes(term)
            );

        case "isbn": {
            const isbn = normalizeISBN(term);

            return books.filter(book =>
                [book.isbn10, book.isbn13].some(
                    identifier =>
                        normalizeISBN(identifier) === isbn
                )
            );
        }

        default:
            return books;
    }
}

// =========================================
// Sort book search results
// =========================================

export function sortBooks(
    books,
    sortBy = "relevance"
) {
    const sortedBooks = [...books];

    const getYear = book =>
        Number.parseInt(book.publishedYear, 10) || 0;

    function compareYears(a, b, descending) {
        const yearA = getYear(a);
        const yearB = getYear(b);

        // Unknown publication dates appear last
        if (!yearA && !yearB) return 0;
        if (!yearA) return 1;
        if (!yearB) return -1;

        return descending
            ? yearB - yearA
            : yearA - yearB;
    }

    switch (sortBy) {
        case "title":
            return sortedBooks.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

        case "newest":
            return sortedBooks.sort((a, b) =>
                compareYears(a, b, true)
            );

        case "oldest":
            return sortedBooks.sort((a, b) =>
                compareYears(a, b, false)
            );

        default:
            return sortedBooks;
    }
}



const BASE_URL = "https://www.googleapis.com/books/v1";

const API_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;

// =========================================
// Reusable API request function
// =========================================

async function requestBooks(endpoint, parameters = {}) {

    const url = new URL(`${BASE_URL}${endpoint}`);

    Object.entries(parameters).forEach(([key, value]) => {

        if (value !== undefined && value !== null) {

            url.searchParams.set(key, String(value));

        }

    });

    if (API_KEY) {

        url.searchParams.set("key", API_KEY);

    }

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(
            `Google Books API request failed (${response.status}).`
        );

    }

    return await response.json();

}

// =========================================
// Search for books
// =========================================

export async function searchBooks(query, options = {}) {

    const searchTerm = query.trim();

    if (!searchTerm) {

        throw new Error("A search query is required.");

    }

    const {
        startIndex = 0,
        maxResults = 12,
        orderBy = "relevance"
    } = options;

    return requestBooks("/volumes", {

        q: searchTerm,
        startIndex,
        maxResults,
        orderBy,
        printType: "books"

    });

}

// =========================================
// Retrieve an individual book
// =========================================

export async function getBookById(bookId) {

    if (!bookId || !bookId.trim()) {

        throw new Error("A book ID is required.");

    }

    return requestBooks(
        `/volumes/${encodeURIComponent(bookId.trim())}`
    );

}

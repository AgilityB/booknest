
import {
    initializeUI,
    renderBookCards
} from "./ui.js";

import { searchBooks } from "./google-books.js";

import { normalizeGoogleBooks } from "./book-model.js";

initializeUI();

// =========================================
// DOM elements
// =========================================

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const bookGrid = document.querySelector("#book-grid");
const resultsCount = document.querySelector("#results-count");

const loadingState = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const emptyState = document.querySelector("#empty-state");

const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-button");

const searchButton = searchForm.querySelector(
    'button[type="submit"]'
);

// =========================================
// Application state
// =========================================

const DEFAULT_QUERY = "subject:fiction";

let currentQuery = DEFAULT_QUERY;
let isLoading = false;

// =========================================
// Manage interface states
// =========================================

function setViewState(state) {

    loadingState.hidden = state !== "loading";
    errorState.hidden = state !== "error";
    emptyState.hidden = state !== "empty";
    bookGrid.hidden = state !== "success";

    bookGrid.setAttribute(
        "aria-busy",
        String(state === "loading")
    );

}

// =========================================
// Retrieve and display books
// =========================================

async function loadBooks(query = DEFAULT_QUERY) {

    if (isLoading) {
        return;
    }

    currentQuery = query;
    isLoading = true;

    searchButton.disabled = true;

    setViewState("loading");

    bookGrid.replaceChildren();

    resultsCount.textContent = "Loading books...";

    try {

        // Retrieve raw API data

        const response = await searchBooks(query, {
            maxResults: 12
        });

        // Normalize the API response

        const { books } = normalizeGoogleBooks(response);

        // Handle empty results

        if (books.length === 0) {

            resultsCount.textContent = "No books found.";

            setViewState("empty");

            return;

        }

        // Render real book cards

        renderBookCards(books, bookGrid);

        resultsCount.textContent =
            `Showing ${books.length} ${books.length === 1 ? "book" : "books"
            }`;

        setViewState("success");

    } catch (error) {

        errorMessage.textContent =
            error instanceof Error
                ? error.message
                : "Unable to retrieve books.";

        resultsCount.textContent = "Unable to load books.";

        setViewState("error");

    } finally {

        isLoading = false;

        searchButton.disabled = false;

    }

}

// =========================================
// Handle search form submission
// =========================================

searchForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) {
        return;
    }

    loadBooks(query);

});

// =========================================
// Retry unsuccessful requests
// =========================================

retryButton.addEventListener("click", () => {

    loadBooks(currentQuery);

});

// =========================================
// Initial page loading
// =========================================

loadBooks();

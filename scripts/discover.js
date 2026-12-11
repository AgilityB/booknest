
import {
    initializeUI,
    renderBookCards,
    createElement
} from "./ui.js";

import { searchBooks } from "./google-books.js";

import { normalizeGoogleBooks } from "./book-model.js";

import {
    buildSearchQuery,
    getSearchConfiguration,
    filterSearchResults,
    sortBooks,
    isISBN,
    normalizeISBN
} from "./search-utils.js";

import {
    getCategoryById,
    renderCategoryButtons,
    updateActiveCategory,
    initializeCategoryFilters
} from "./categories.js";

initializeUI();

// =========================================
// DOM elements
// =========================================

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchMode = document.querySelector("#search-mode");
const searchLabel = document.querySelector("#search-label");
const searchHint = document.querySelector("#search-hint");
const searchValidation = document.querySelector("#search-validation");

const categoryFilters = document.querySelector("#category-filters");
const discoveryContext = document.querySelector("#discovery-context");

const bookGrid = document.querySelector("#book-grid");
const resultsCount = document.querySelector("#results-count");
const sortSelect = document.querySelector("#sort-select");
const pagination = document.querySelector("#pagination");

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

const PAGE_SIZE = 12;
const DEFAULT_CATEGORY_ID = "fiction";

const defaultCategory = getCategoryById(
    DEFAULT_CATEGORY_ID
);

const state = {
    query: defaultCategory?.query ?? "subject:fiction",
    searchTerm: "",
    searchMode: "all",
    activeCategoryId: DEFAULT_CATEGORY_ID,
    sortBy: "relevance",
    currentPage: 1,
    totalItems: 0,
    books: [],
    isLoading: false
};

// =========================================
// Search validation
// =========================================

function showSearchValidation(message) {
    searchValidation.textContent = message;
    searchValidation.hidden = false;

    searchInput.setAttribute("aria-invalid", "true");
}

function clearSearchValidation() {
    searchValidation.textContent = "";
    searchValidation.hidden = true;

    searchInput.removeAttribute("aria-invalid");
}

function updateSearchInterface() {
    const configuration = getSearchConfiguration(
        searchMode.value
    );

    searchLabel.textContent = configuration.label;
    searchInput.placeholder = configuration.placeholder;
    searchHint.textContent = configuration.hint;

    clearSearchValidation();
}

// =========================================
// Interface states
// =========================================

function setViewState(view) {
    loadingState.hidden = view !== "loading";
    errorState.hidden = view !== "error";
    emptyState.hidden = view !== "empty";
    bookGrid.hidden = view !== "success";

    bookGrid.setAttribute(
        "aria-busy",
        String(view === "loading")
    );
}

function setControlsDisabled(disabled) {
    searchButton.disabled = disabled;
    sortSelect.disabled = disabled;
    retryButton.disabled = disabled;

    categoryFilters
        .querySelectorAll("button")
        .forEach(button => {
            button.disabled = disabled;
        });

    pagination
        .querySelectorAll("button")
        .forEach(button => {
            button.disabled = disabled;
        });
}

// =========================================
// Render filtered and sorted books
// =========================================

function renderResults() {
    const filteredBooks = filterSearchResults(
        state.books,
        state.searchTerm,
        state.searchMode
    );

    const sortedBooks = sortBooks(
        filteredBooks,
        state.sortBy
    );

    const count = sortedBooks.length;

    resultsCount.textContent =
        `Showing ${count} ${count === 1 ? "book" : "books"} ` +
        `on page ${state.currentPage}`;

    if (count === 0) {
        bookGrid.replaceChildren();
        setViewState("empty");
    } else {
        renderBookCards(sortedBooks, bookGrid);
        setViewState("success");
    }

    renderPagination();
}

// =========================================
// Pagination
// =========================================

function getTotalPages() {
    return Math.max(
        1,
        Math.ceil(state.totalItems / PAGE_SIZE)
    );
}

function createPaginationButton(
    label,
    page,
    disabled = false
) {
    const button = createElement(
        "button",
        "pagination-button",
        label
    );

    button.type = "button";
    button.dataset.page = String(page);
    button.disabled = disabled;

    return button;
}

function renderPagination() {
    pagination.replaceChildren();

    const totalPages = getTotalPages();

    if (totalPages <= 1) return;

    const fragment = document.createDocumentFragment();

    const previousButton = createPaginationButton(
        "Previous",
        state.currentPage - 1,
        state.currentPage === 1
    );

    previousButton.setAttribute(
        "aria-label",
        "Previous results page"
    );

    const pageIndicator = createElement(
        "span",
        "pagination-info",
        `Page ${state.currentPage} of about ${totalPages}`
    );

    const nextButton = createPaginationButton(
        "Next",
        state.currentPage + 1,
        state.currentPage >= totalPages
    );

    nextButton.setAttribute(
        "aria-label",
        "Next results page"
    );

    fragment.append(
        previousButton,
        pageIndicator,
        nextButton
    );

    pagination.append(fragment);
}

// =========================================
// Retrieve books
// =========================================

async function loadBooks() {
    if (state.isLoading) return;

    state.isLoading = true;

    setControlsDisabled(true);
    setViewState("loading");

    bookGrid.replaceChildren();
    pagination.replaceChildren();

    resultsCount.textContent = "Loading books...";

    try {
        const startIndex =
            (state.currentPage - 1) * PAGE_SIZE;

        const response = await searchBooks(
            state.query,
            {
                startIndex,
                maxResults: PAGE_SIZE,
                orderBy: state.sortBy === "newest"
                    ? "newest"
                    : "relevance"
            }
        );

        const { books, totalItems } =
            normalizeGoogleBooks(response);

        state.books = books;
        state.totalItems = totalItems;

        // Prevent advancing indefinitely when
        // the API overestimates available results.
        if (books.length === 0) {
            state.totalItems = Math.min(
                totalItems,
                startIndex
            );
        }

        renderResults();

    } catch (error) {
        errorMessage.textContent =
            error instanceof Error
                ? error.message
                : "Unable to retrieve books.";

        resultsCount.textContent =
            "Unable to load books.";

        setViewState("error");

    } finally {
        state.isLoading = false;

        setControlsDisabled(false);

        if (errorState.hidden) {
            renderPagination();
        }
    }
}

// =========================================
// Start a new search
// =========================================

function startSearch(
    query,
    term = "",
    mode = "all",
    categoryId = null
) {
    state.query = query;
    state.searchTerm = term;
    state.searchMode = mode;
    state.activeCategoryId = categoryId;
    state.currentPage = 1;
    state.totalItems = 0;
    state.books = [];

    updateActiveCategory(
        categoryFilters,
        categoryId
    );

    loadBooks();
}

// =========================================
// Category selection
// =========================================

function handleCategorySelection(category) {
    if (state.isLoading) return;

    searchInput.value = "";
    searchMode.value = "all";

    updateSearchInterface();

    discoveryContext.textContent =
        `Exploring ${category.name}`;

    startSearch(
        category.query,
        "",
        "all",
        category.id
    );
}

// =========================================
// Search form
// =========================================

searchForm.addEventListener("submit", event => {
    event.preventDefault();

    if (state.isLoading) return;

    clearSearchValidation();

    try {
        const term = searchInput.value.trim();
        let mode = searchMode.value;

        const query = buildSearchQuery(term, mode);

        if (mode === "all" && isISBN(term)) {
            mode = "isbn";
        }

        const filterTerm = mode === "isbn"
            ? normalizeISBN(term)
            : term;

        discoveryContext.textContent =
            `Search results for "${term}"`;

        startSearch(query, filterTerm, mode);

    } catch (error) {
        showSearchValidation(
            error instanceof Error
                ? error.message
                : "Invalid search input."
        );

        searchInput.focus();
    }
});

searchMode.addEventListener(
    "change",
    updateSearchInterface
);

searchInput.addEventListener(
    "input",
    clearSearchValidation
);

// =========================================
// Sorting
// =========================================

sortSelect.addEventListener("change", () => {
    if (state.isLoading) return;

    state.sortBy = sortSelect.value;
    state.currentPage = 1;

    loadBooks();
});

// =========================================
// Pagination event delegation
// =========================================

pagination.addEventListener("click", event => {
    const button = event.target.closest(
        "button[data-page]"
    );

    if (!button || button.disabled || state.isLoading) {
        return;
    }

    const page = Number(button.dataset.page);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        page > getTotalPages()
    ) {
        return;
    }

    state.currentPage = page;

    loadBooks();
});

// =========================================
// Retry unsuccessful requests
// =========================================

retryButton.addEventListener("click", loadBooks);

// =========================================
// Initialize Discover page
// =========================================

updateSearchInterface();

renderCategoryButtons(
    categoryFilters,
    state.activeCategoryId
);

initializeCategoryFilters(
    categoryFilters,
    handleCategorySelection
);

discoveryContext.textContent =
    `Exploring ${defaultCategory?.name ?? "Fiction"}`;

loadBooks();

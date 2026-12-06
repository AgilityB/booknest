
import { initializeUI } from "./ui.js";

initializeUI();

// =========================================
// Temporary sample book
// =========================================

const sampleBook = {
    id: "sample001",
    totalPages: 300,
    pagesRead: 180,
    shelf: "currently-reading",
    favorite: false
};

const shelfLabels = {
    "want-to-read": "Want to Read",
    "currently-reading": "Currently Reading",
    completed: "Completed"
};

let selectedShelf = "all";

// =========================================
// DOM elements
// =========================================

const progressForm = document.querySelector(
    "#reading-progress-form"
);

const shelfSelect = document.querySelector("#reading-shelf");
const pagesInput = document.querySelector("#pages-read");
const progressStatus = document.querySelector("#progress-status");

const filterButtons = document.querySelectorAll(
    "#library-filters .category-button"
);

const bookCard = document.querySelector("#sample-library-book");
const emptyState = document.querySelector("#library-empty");
const resultsCount = document.querySelector("#library-results-count");

// =========================================
// Calculate reading progress
// =========================================

function calculateProgress(pagesRead, totalPages) {

    if (totalPages <= 0) {
        return 0;
    }

    return Math.min(
        100,
        Math.round((pagesRead / totalPages) * 100)
    );

}

// =========================================
// Update library statistics
// =========================================

function updateLibraryStatistics() {

    document.querySelector("#want-to-read-count").textContent =
        sampleBook.shelf === "want-to-read" ? 1 : 0;

    document.querySelector("#currently-reading-count").textContent =
        sampleBook.shelf === "currently-reading" ? 1 : 0;

    document.querySelector("#completed-count").textContent =
        sampleBook.shelf === "completed" ? 1 : 0;

    document.querySelector("#favorites-count").textContent =
        sampleBook.favorite ? 1 : 0;

}

// =========================================
// Render reading progress
// =========================================

function renderReadingProgress() {

    const percentage = calculateProgress(
        sampleBook.pagesRead,
        sampleBook.totalPages
    );

    document.querySelector("#reading-status").textContent =
        shelfLabels[sampleBook.shelf];

    document.querySelector("#progress-percentage").textContent =
        `${percentage}%`;

    document.querySelector("#reading-progress-bar").value =
        percentage;

    document.querySelector("#pages-summary").textContent =
        `${sampleBook.pagesRead} of ${sampleBook.totalPages} pages`;

    shelfSelect.value = sampleBook.shelf;
    pagesInput.value = sampleBook.pagesRead;

    updateLibraryStatistics();

}

// =========================================
// Filter the reading collection
// =========================================

function filterLibrary() {

    const matchesShelf =
        selectedShelf === "all" ||
        selectedShelf === sampleBook.shelf ||
        (
            selectedShelf === "favorites" &&
            sampleBook.favorite
        );

    bookCard.hidden = !matchesShelf;
    emptyState.hidden = matchesShelf;

    resultsCount.textContent = matchesShelf
        ? "1 book in this view"
        : "0 books in this view";

}

// =========================================
// Handle shelf filter buttons
// =========================================

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        selectedShelf = button.dataset.shelf;

        filterButtons.forEach((filter) => {

            filter.setAttribute(
                "aria-pressed",
                String(filter === button)
            );

        });

        filterLibrary();

    });

});

// =========================================
// Handle reading status changes
// =========================================

shelfSelect.addEventListener("change", () => {

    if (shelfSelect.value === "completed") {

        pagesInput.value = sampleBook.totalPages;

    } else if (shelfSelect.value === "want-to-read") {

        pagesInput.value = 0;

    } else if (Number(pagesInput.value) === sampleBook.totalPages) {

        pagesInput.value = sampleBook.totalPages - 1;

    }

});

// =========================================
// Handle reading progress submission
// =========================================

progressForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const pagesRead = Number(pagesInput.value);

    if (
        !Number.isInteger(pagesRead) ||
        pagesRead < 0 ||
        pagesRead > sampleBook.totalPages
    ) {

        progressStatus.textContent =
            "Please enter a valid number of pages.";

        return;

    }

    sampleBook.pagesRead = pagesRead;

    if (pagesRead === sampleBook.totalPages) {

        sampleBook.shelf = "completed";

    } else if (pagesRead === 0) {

        sampleBook.shelf = shelfSelect.value === "currently-reading"
            ? "currently-reading"
            : "want-to-read";

    } else {

        sampleBook.shelf = "currently-reading";

    }

    renderReadingProgress();
    filterLibrary();

    progressStatus.textContent =
        "Reading progress updated for this session.";

});

// Initial rendering
renderReadingProgress();
filterLibrary();

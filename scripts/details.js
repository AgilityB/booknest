import { initializeUI } from "./ui.js";

// Initialize shared interface components
initializeUI();

// Retrieve the selected book ID from the URL
const params = new URLSearchParams(window.location.search);
                                                                                                                                                                                                                   
const bookId = params.get("id");

// Temporarily display the selected book ID
document.querySelector("#details-status").textContent =
    bookId
        ? `Selected book ID: ${bookId}`
        : "No book ID provided. Displaying sample book.";
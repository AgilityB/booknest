
import defaultCover from "../images/default-cover.svg";

// =========================================
// Normalize book cover
// =========================================

function normalizeCover(imageLinks = {}) {

    const cover =
        imageLinks.thumbnail ||
        imageLinks.smallThumbnail;

    if (!cover) {
        return defaultCover;
    }

    try {

        const url = new URL(cover);

        if (url.protocol === "http:") {
            url.protocol = "https:";
        }

        return url.protocol === "https:"
            ? url.href
            : defaultCover;

    } catch {

        return defaultCover;

    }

}

// =========================================
// Extract publication year
// =========================================

function extractPublishedYear(publishedDate) {

    if (!publishedDate) {
        return "Unknown";
    }

    const year = publishedDate.match(/^\d{4}/);

    return year ? year[0] : "Unknown";

}

// =========================================
// Extract ISBN
// =========================================

function extractISBN(identifiers = [], type) {

    const identifier = identifiers.find(
        (item) => item.type === type
    );

    return identifier?.identifier ?? null;

}

// =========================================
// Normalize numeric values
// =========================================

function normalizeNumber(value) {

    const number = Number(value);

    return Number.isFinite(number) && number >= 0
        ? number
        : 0;

}

// =========================================
// Normalize a Google Books volume
// =========================================

export function normalizeGoogleBook(volume = {}) {

    const info = volume.volumeInfo ?? {};

    return {

        id: volume.id ?? "",

        source: "google-books",

        title: info.title || "Untitled Book",

        authors: info.authors?.length
            ? info.authors
            : ["Unknown Author"],

        description:
            info.description || "No description available.",

        publisher:
            info.publisher || "Unknown Publisher",

        publishedDate:
            info.publishedDate || "Unknown",

        publishedYear:
            extractPublishedYear(info.publishedDate),

        pageCount:
            normalizeNumber(info.pageCount),

        categories: info.categories?.length
            ? info.categories
            : ["Uncategorized"],

        language:
            info.language || "Unknown",

        cover:
            normalizeCover(info.imageLinks),

        averageRating:
            info.averageRating ?? null,

        ratingsCount:
            normalizeNumber(info.ratingsCount),

        isbn10:
            extractISBN(info.industryIdentifiers, "ISBN_10"),

        isbn13:
            extractISBN(info.industryIdentifiers, "ISBN_13"),

        previewLink:
            info.previewLink ?? null,

        infoLink:
            info.infoLink ?? null

    };

}

// =========================================
// Normalize Google Books search results
// =========================================

export function normalizeGoogleBooks(response = {}) {

    const items = Array.isArray(response.items)
        ? response.items
        : [];

    return {

        totalItems: normalizeNumber(response.totalItems),

        books: items
            .map(normalizeGoogleBook)
            .filter((book) => book.id !== "")

    };

}
// =========================================
// Filter books by author
// =========================================

export function filterBooksByAuthor(books, authorName) {

    const searchName = authorName
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    if (!searchName) {
        return books;
    }

    return books.filter((book) => {

        return book.authors.some((author) => {

            const normalizedAuthor = author
                .toLowerCase()
                .replace(/\s+/g, " ")
                .trim();

            return normalizedAuthor.includes(searchName);

        });

    });

}


import defaultCover from "../images/default-cover.svg";

import {
    getBookCoverUrl,
    getAuthorPhotoUrl
} from "./open-library.js";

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

// =========================================
// Open Library normalization helpers
// =========================================

function normalizeOpenLibraryText(value) {

    if (typeof value === "string") {

        return value.trim();

    }

    if (typeof value?.value === "string") {

        return value.value.trim();

    }

    return "";

}

function normalizeArray(value) {

    return Array.isArray(value) ? value : [];

}

function extractRecordId(key) {

    if (typeof key !== "string") {

        return null;

    }

    return key.split("/")
        .filter(Boolean)
        .pop() ?? null;

}

function extractPositiveId(values) {

    return normalizeArray(values).find(
        id => Number.isSafeInteger(id) && id > 0
    ) ?? null;

}

function normalizeAuthorKeys(authors) {

    return normalizeArray(authors)
        .map(item => item?.author?.key ?? item?.key)
        .filter(key =>
            typeof key === "string" &&
            /^\/authors\/OL\d+A$/.test(key)
        );

}

// =========================================
// Normalize Open Library edition
// =========================================

export function normalizeOpenLibraryEdition(
    edition = {}
) {

    if (!edition || !edition.key) {

        return null;

    }

    const isbn10 =
        normalizeArray(edition.isbn_10)[0] ?? null;

    const isbn13 =
        normalizeArray(edition.isbn_13)[0] ?? null;

    const coverId = extractPositiveId(
        edition.covers
    );

    let cover = null;

    if (coverId) {

        cover =
            `https://covers.openlibrary.org/b/id/${coverId}-L.jpg?default=false`;

    } else {

        const isbn = isbn13 ?? isbn10;

        if (isbn) {

            try {

                cover = getBookCoverUrl(isbn, "L");

            } catch {

                cover = null;

            }

        }

    }

    return {

        id: extractRecordId(edition.key),

        source: "open-library",

        title: edition.title || "Untitled Book",

        editionName:
            edition.edition_name || null,

        physicalFormat:
            edition.physical_format || null,

        publishers:
            normalizeArray(edition.publishers),

        publishedDate:
            edition.publish_date || null,

        pageCount:
            normalizeNumber(edition.number_of_pages),

        isbn10,

        isbn13,

        coverId,

        cover,

        workKeys: normalizeArray(edition.works)
            .map(work => work?.key)
            .filter(key =>
                typeof key === "string" &&
                /^\/works\/OL\d+W$/.test(key)
            ),

        authorKeys:
            normalizeAuthorKeys(edition.authors),

        description:
            normalizeOpenLibraryText(
                edition.description
            )

    };

}

// =========================================
// Normalize Open Library work
// =========================================

export function normalizeOpenLibraryWork(
    work = {}
) {

    if (!work || !work.key) {

        return null;

    }

    return {

        id: extractRecordId(work.key),

        source: "open-library",

        title: work.title || "Untitled Book",

        description:
            normalizeOpenLibraryText(
                work.description
            ),

        firstPublished:
            work.first_publish_date || null,

        subjects:
            normalizeArray(work.subjects),

        authorKeys:
            normalizeAuthorKeys(work.authors),

        coverId:
            extractPositiveId(work.covers)

    };

}

// =========================================
// Normalize Open Library author
// =========================================

export function normalizeOpenLibraryAuthor(
    author = {}
) {

    if (!author || !author.key) {

        return null;

    }

    const photoId = extractPositiveId(
        author.photos
    );

    return {

        id: extractRecordId(author.key),

        source: "open-library",

        name: author.name || "Unknown Author",

        biography:
            normalizeOpenLibraryText(author.bio) ||
            "No biography available.",

        birthDate:
            author.birth_date || null,

        deathDate:
            author.death_date || null,

        alternateNames:
            normalizeArray(author.alternate_names),

        photoId,

        photo: getAuthorPhotoUrl(
            photoId,
            "M"
        )

    };

}

// =========================================
// Merge Google Books and Open Library data
// =========================================

export function mergeBookData(
    googleBook,
    supplementary = {}
) {

    if (!googleBook) {

        return null;

    }

    const {

        edition = null,

        work = null,

        author = null

    } = supplementary;

    const hasDescription =
        googleBook.description &&
        googleBook.description !==
        "No description available.";

    const hasPublisher =
        googleBook.publisher &&
        googleBook.publisher !==
        "Unknown Publisher";

    const hasPublishedDate =
        googleBook.publishedDate &&
        googleBook.publishedDate !== "Unknown";

    const hasCover =
        googleBook.cover &&
        googleBook.cover !== defaultCover;

    const publishedDate = hasPublishedDate
        ? googleBook.publishedDate
        : edition?.publishedDate || "Unknown";

    return {

        // Preserve the primary Google Books record

        ...googleBook,

        // Fill missing primary metadata

        description: hasDescription
            ? googleBook.description
            : edition?.description ||
            work?.description ||
            "No description available.",

        publisher: hasPublisher
            ? googleBook.publisher
            : edition?.publishers?.join(", ") ||
            "Unknown Publisher",

        publishedDate,

        publishedYear:
            extractPublishedYear(publishedDate),

        pageCount: googleBook.pageCount > 0
            ? googleBook.pageCount
            : edition?.pageCount || 0,

        isbn10:
            googleBook.isbn10 ??
            edition?.isbn10 ??
            null,

        isbn13:
            googleBook.isbn13 ??
            edition?.isbn13 ??
            null,

        cover: hasCover
            ? googleBook.cover
            : edition?.cover || defaultCover,

        alternativeCover:
            edition?.cover ?? null,

        // Supplementary edition information

        openLibraryEditionId:
            edition?.id ?? null,

        openLibraryWorkId:
            work?.id ?? null,

        editionName:
            edition?.editionName ?? null,

        physicalFormat:
            edition?.physicalFormat ?? null,

        firstPublished:
            work?.firstPublished ?? null,

        // Supplementary author information

        authorDetails: author,

        // Data source tracking

        sources: edition || work || author
            ? ["google-books", "open-library"]
            : ["google-books"]

    };

}

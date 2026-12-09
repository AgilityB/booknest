
import {
    getEditionByISBN,
    getWorkById,
    getAuthorById
} from "./open-library.js";

import {
    normalizeOpenLibraryEdition,
    normalizeOpenLibraryWork,
    normalizeOpenLibraryAuthor,
    mergeBookData
} from "./book-model.js";

// =========================================
// Record matching helpers
// =========================================

function normalizeIdentifier(value) {

    return String(value ?? "")
        .replace(/[\s-]/g, "")
        .toUpperCase();

}

function normalizeName(value) {

    return String(value ?? "")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

}

function editionMatchesBook(book, rawEdition) {

    if (!rawEdition) {

        return false;

    }

    const bookISBNs = [
        book.isbn10,
        book.isbn13
    ]
        .map(normalizeIdentifier)
        .filter(Boolean);

    const editionISBNs = [
        ...(rawEdition.isbn_10 ?? []),
        ...(rawEdition.isbn_13 ?? [])
    ]
        .map(normalizeIdentifier)
        .filter(Boolean);

    return bookISBNs.some(
        isbn => editionISBNs.includes(isbn)
    );

}

function authorMatchesBook(book, author) {

    if (!author) {

        return false;

    }

    const bookAuthors = book.authors
        .map(normalizeName)
        .filter(Boolean);

    const authorNames = [
        author.name,
        ...author.alternateNames
    ]
        .map(normalizeName)
        .filter(Boolean);

    return authorNames.some(
        name => bookAuthors.includes(name)
    );

}

// =========================================
// Safely retrieve supplementary records
// =========================================

async function optionalRequest(request) {

    try {

        return await request();

    } catch {

        return null;

    }

}

// =========================================
// Retrieve a matching edition
// =========================================

async function findMatchingEdition(book) {

    const identifiers = [
        book.isbn13,
        book.isbn10
    ].filter(Boolean);

    const uniqueISBNs = [...new Set(identifiers)];

    for (const isbn of uniqueISBNs) {

        const rawEdition = await optionalRequest(
            () => getEditionByISBN(isbn)
        );

        if (editionMatchesBook(book, rawEdition)) {

            return normalizeOpenLibraryEdition(
                rawEdition
            );

        }

    }

    return null;

}

// =========================================
// Retrieve associated work
// =========================================

async function findAssociatedWork(edition) {

    const workKey = edition?.workKeys[0];

    if (!workKey) {

        return null;

    }

    const rawWork = await optionalRequest(
        () => getWorkById(workKey)
    );

    return normalizeOpenLibraryWork(rawWork);

}

// =========================================
// Retrieve a matching author
// =========================================

async function findMatchingAuthor(
    book,
    edition,
    work
) {

    const authorKeys = [...new Set([

        ...(edition?.authorKeys ?? []),

        ...(work?.authorKeys ?? [])

    ])];

    for (const authorKey of authorKeys.slice(0, 3)) {

        const rawAuthor = await optionalRequest(
            () => getAuthorById(authorKey)
        );

        const author = normalizeOpenLibraryAuthor(
            rawAuthor
        );

        if (authorMatchesBook(book, author)) {

            return author;

        }

    }

    return null;

}

// =========================================
// Enrich a Google Books record
// =========================================

export async function enrichBook(book) {

    if (!book) {

        return null;

    }

    const edition = await findMatchingEdition(
        book
    );

    if (!edition) {

        return mergeBookData(book);

    }

    const work = await findAssociatedWork(
        edition
    );

    const author = await findMatchingAuthor(
        book,
        edition,
        work
    );

    return mergeBookData(book, {

        edition,

        work,

        author

    });

}

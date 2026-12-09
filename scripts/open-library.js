
const BASE_URL = "https://openlibrary.org";

const COVERS_URL = "https://covers.openlibrary.org";

const REQUEST_INTERVAL = 1100;

const REQUEST_TIMEOUT = 10000;

const CACHE_DURATION = 30 * 60 * 1000;

const requestCache = new Map();

const pendingRequests = new Map();

let requestQueue = Promise.resolve();

let lastRequestTime = 0;

// =========================================
// Delay utility
// =========================================

function delay(milliseconds) {

    return new Promise((resolve) => {

        setTimeout(resolve, milliseconds);

    });

}

// =========================================
// Request scheduling
// =========================================

function scheduleRequest(task) {

    const scheduledRequest = requestQueue.then(async () => {

        const elapsed = Date.now() - lastRequestTime;

        const remaining = Math.max(
            0,
            REQUEST_INTERVAL - elapsed
        );

        if (remaining > 0) {

            await delay(remaining);

        }

        lastRequestTime = Date.now();

        return task();

    });

    // Prevent failed requests from blocking the queue

    requestQueue = scheduledRequest.catch(() => { });

    return scheduledRequest;

}

// =========================================
// Central Open Library request function
// =========================================

async function requestOpenLibrary(endpoint) {

    const url = `${BASE_URL}${endpoint}`;

    // Check for a valid cached response

    const cached = requestCache.get(url);

    if (cached) {

        const age = Date.now() - cached.timestamp;

        if (age < CACHE_DURATION) {

            return cached.data;

        }

        requestCache.delete(url);

    }

    // Reuse an existing pending request

    if (pendingRequests.has(url)) {

        return pendingRequests.get(url);

    }

    // Schedule a new network request

    const request = scheduleRequest(async () => {

        const controller = new AbortController();

        const timeout = setTimeout(() => {

            controller.abort();

        }, REQUEST_TIMEOUT);

        try {

            const response = await fetch(url, {

                signal: controller.signal

            });

            // A missing supplementary record is acceptable

            if (response.status === 404) {

                requestCache.set(url, {

                    data: null,

                    timestamp: Date.now()

                });

                return null;

            }

            if (!response.ok) {

                throw new Error(
                    `Open Library API request failed (${response.status}).`
                );

            }

            const data = await response.json();

            requestCache.set(url, {

                data,

                timestamp: Date.now()

            });

            return data;

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(
                    "Open Library request timed out.",
                    { cause: error }
                );

            }

            throw error;

        } finally {

            clearTimeout(timeout);

        }

    });

    pendingRequests.set(url, request);

    try {

        return await request;

    } finally {

        pendingRequests.delete(url);

    }

}

// =========================================
// Normalize ISBN identifiers
// =========================================

function normalizeISBN(isbn) {

    const value = String(isbn ?? "")
        .replace(/[\s-]/g, "")
        .toUpperCase();

    const isISBN10 = /^\d{9}[\dX]$/.test(value);

    const isISBN13 = /^\d{13}$/.test(value);

    if (!isISBN10 && !isISBN13) {

        throw new Error(
            "A valid ISBN-10 or ISBN-13 format is required."
        );

    }

    return value;

}

// =========================================
// Normalize Open Library identifiers
// =========================================

function normalizeOpenLibraryId(identifier, type) {

    const value = String(identifier ?? "")
        .trim()
        .split("/")
        .filter(Boolean)
        .pop()
        ?.toUpperCase();

    const pattern = new RegExp(
        `^OL\\d+${type}$`
    );

    if (!value || !pattern.test(value)) {

        throw new Error(
            "Invalid Open Library identifier."
        );

    }

    return value;

}

// =========================================
// Retrieve an edition using its ISBN
// =========================================

export async function getEditionByISBN(isbn) {

    const normalizedISBN = normalizeISBN(isbn);

    return requestOpenLibrary(
        `/isbn/${normalizedISBN}.json`
    );

}

// =========================================
// Retrieve an edition using its identifier
// =========================================

export async function getEditionById(editionId) {

    const id = normalizeOpenLibraryId(
        editionId,
        "M"
    );

    return requestOpenLibrary(
        `/books/${id}.json`
    );

}

// =========================================
// Retrieve work information
// =========================================

export async function getWorkById(workId) {

    const id = normalizeOpenLibraryId(
        workId,
        "W"
    );

    return requestOpenLibrary(
        `/works/${id}.json`
    );

}

// =========================================
// Retrieve author information
// =========================================

export async function getAuthorById(authorId) {

    const id = normalizeOpenLibraryId(
        authorId,
        "A"
    );

    return requestOpenLibrary(
        `/authors/${id}.json`
    );

}

// =========================================
// Validate image size
// =========================================

function normalizeImageSize(size) {

    const value = String(size).toUpperCase();

    return ["S", "M", "L"].includes(value)
        ? value
        : "M";

}

// =========================================
// Generate a book cover URL
// =========================================

export function getBookCoverUrl(isbn, size = "M") {

    if (!isbn) {

        return null;

    }

    const normalizedISBN = normalizeISBN(isbn);

    const imageSize = normalizeImageSize(size);

    return `${COVERS_URL}/b/isbn/${normalizedISBN}-${imageSize}.jpg?default=false`;

}

// =========================================
// Generate an author photograph URL
// =========================================

export function getAuthorPhotoUrl(photoId, size = "M") {

    const id = Number(photoId);

    if (!Number.isSafeInteger(id) || id <= 0) {

        return null;

    }

    const imageSize = normalizeImageSize(size);

    return `${COVERS_URL}/a/id/${id}-${imageSize}.jpg?default=false`;

}
// =========================================
// Clear cached responses
// =========================================

export function clearOpenLibraryCache() {

    requestCache.clear();

}

// =========================================
// Inspect cache statistics
// =========================================

export function getOpenLibraryCacheStats() {

    const now = Date.now();

    for (const [url, entry] of requestCache) {

        if (now - entry.timestamp >= CACHE_DURATION) {

            requestCache.delete(url);

        }

    }

    return {

        cachedResponses: requestCache.size,

        pendingRequests: pendingRequests.size,

        cacheDuration: CACHE_DURATION

    };

}
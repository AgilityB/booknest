# booknest
BookNest - A responsive book discovery and reading tracker web application developed for WDD 330 using HTML, CSS, vanilla JavaScript, and external APIs.

## Google Books API Integration

BookNest integrates the Google Books API to retrieve and display real book information.

### Implemented Features

- Asynchronous book retrieval using the Fetch API.
- Book searches by title, author, ISBN and subject using Google Books query syntax.
- Dynamic book card generation.
- Individual book retrieval using unique volume identifiers.
- Centralized book data normalization.
- Missing metadata and book cover fallback handling.
- Loading, error and empty result states.
- Network error recovery and retry functionality.
- Dynamic book details and browser page titles.
- Language code formatting.
- Plain-text rendering of HTML-formatted descriptions.
- External book preview links.
- Reusable author validation function.

### Environment Configuration

Create a `.env.local` file in the project root using `.env.example` as a template.

```dotenv
VITE_GOOGLE_BOOKS_API_KEY=your_api_key_here
```

Enable the Google Books API in Google Cloud Console and configure appropriate API and website restrictions.

The `.env.local` file must not be committed to version control. Vite exposes client-side environment variables in the production bundle, so API key restrictions are necessary.

### API Documentation

https://developers.google.com/books/docs/v1/using

### Development Status

Google Books API integration and dynamic book rendering have been implemented. Open Library integration, advanced search filtering, sorting, pagination and persistent reading management are scheduled for subsequent development tasks.

## Open Library API Integration

BookNest integrates the Open Library API as a supplementary data source alongside Google Books.

Google Books provides the primary book discovery and metadata services, while Open Library enriches individual book records with additional bibliographic and author information.

### Supplementary Features

- ISBN-based edition lookup
- Literary work information
- Author biographies
- Author photographs
- Author birth and death dates
- Edition names and physical formats
- Original publication dates
- Alternative book covers
- External author and edition reference links

### API Reliability and Request Management

The Open Library integration implements:

- Centralized asynchronous API requests
- In-memory response caching with a 30-minute expiration period
- Duplicate pending request prevention
- Sequential request scheduling
- A minimum 1.1-second interval between scheduled metadata request starts
- Network request timeouts
- HTTP error handling
- ISBN and author matching validation
- Graceful degradation when supplementary information is unavailable

### Data Enrichment Architecture

The integration is organized into reusable JavaScript modules:

| Module | Responsibility |
|---|---|
| `google-books.js` | Primary book discovery and retrieval |
| `open-library.js` | Supplementary API requests and request management |
| `book-model.js` | Data normalization and merging |
| `book-enrichment.js` | Record matching and API coordination |
| `details.js` | Dynamic Book Details interface |

Google Books information is displayed before supplementary Open Library requests finish. This progressive loading approach ensures that users can access primary book information without waiting for both services.

### Book Cover Fallback

BookNest attempts to display book covers in the following order on the Book Details page:

1. Google Books cover
2. Open Library alternative cover
3. Local BookNest placeholder image

### API Documentation

- Google Books API: https://developers.google.com/books
- Open Library API: https://openlibrary.org/developers/api
- Open Library Covers API: https://openlibrary.org/dev/docs/api/covers

Open Library does not require an API key for the public endpoints used by BookNest.

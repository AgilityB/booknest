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

# BookNest — Book Discovery & Reading Tracker

**Discover. Read. Grow.**

BookNest is a responsive book discovery and personal reading tracker application designed to help readers discover books, organize their reading lists and monitor their reading progress.

The project is developed as part of the WDD330 course at BYU-Idaho, using modern JavaScript development practices.

## Features

- **Book Discovery:** Explore books by title, author, ISBN and subject.
- **Advanced Search:** Search and filter book results.
- **Book Details:** View book descriptions, publication information and author details.
- **Author Information:** Access supplementary author biographies and information.
- **Favorites:** Save books to a personal favorites list.
- **Reading Shelves:** Organize books into Want to Read, Currently Reading and Completed.
- **Reading Progress:** Track pages read and reading completion.
- **Reading Goals:** Set annual reading targets.
- **Dashboard:** View reading statistics and progress.
- **Responsive Design:** Use the application across desktop, tablet and mobile devices.

## Technologies

- HTML5
- CSS3
- JavaScript (ES Modules)
- Vite
- Google Books API
- Open Library API
- LocalStorage
- ESLint
- Git and GitHub

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/AgilityB/booknest.git
```

Navigate into the project directory:

```bash
cd booknest
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env.local` file in the project root and add your Google Books API key:

```env
VITE_GOOGLE_BOOKS_API_KEY=your_api_key
```

See `.env.example` for the expected configuration.

Open Library provides supplementary book information and does not require an API key for the endpoints used by this project.

### Run the Development Server

```bash
npm run dev
```

### Run ESLint

```bash
npm run lint
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```text
booknest/
├── data/
│   └── categories.json
├── images/
│   ├── logo.svg
│   ├── favicon.svg
│   └── default-cover.svg
├── scripts/
│   ├── google-books.js
│   ├── open-library.js
│   ├── book-model.js
│   ├── book-enrichment.js
│   ├── search-utils.js
│   ├── categories.js
│   ├── storage.js
│   ├── discover.js
│   ├── details.js
│   ├── library.js
│   ├── dashboard.js
│   └── ui.js
├── styles/
│   ├── base.css
│   ├── responsive.css
│   └── animations.css
├── index.html
├── details.html
├── library.html
├── dashboard.html
├── package.json
├── vite.config.js
└── README.md
```

## APIs and Data Sources

**Google Books API:** Primary source for book searches, descriptions, publication details and ratings.

**Open Library API:** Supplementary source for book editions, author biographies, photographs and alternative book covers.

## Design Identity

- Primary: `#183D3B`
- Secondary: `#34766F`
- Accent: `#E5B567`
- Background: `#F8F6F1`
- Text: `#263238`

Typography: Poppins for headings and Inter for body text.

## Project Repository

[BookNest on GitHub](https://github.com/AgilityB/booknest)

## Acknowledgements

- Google Books API
- Open Library
- BYU-Idaho WDD330 course resources

---

**BookNest — Discover. Read. Grow.**
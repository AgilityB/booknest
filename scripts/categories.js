
import categories from "../data/categories.json";

import { createElement } from "./ui.js";


// =========================================
// Retrieve category data
// =========================================

export function getCategories() {

    return categories.map(category => ({
        ...category
    }));

}

// =========================================
// Retrieve an individual category
// =========================================

export function getCategoryById(categoryId) {

    const category = categories.find(
        item => item.id === categoryId
    );

    return category
        ? { ...category }
        : null;

}

// =========================================
// Render category buttons
// =========================================

export function renderCategoryButtons(
    container,
    activeCategoryId = null
) {

    const fragment =
        document.createDocumentFragment();

    getCategories().forEach(category => {

        const button = createElement(
            "button",
            "category-button",
            category.name
        );

        button.type = "button";

        button.dataset.categoryId =
            category.id;

        button.dataset.query =
            category.query;

        button.dataset.categoryName =
            category.name;

        button.setAttribute(
            "aria-pressed",
            String(
                category.id === activeCategoryId
            )
        );

        fragment.append(button);

    });

    container.replaceChildren(fragment);

}

// =========================================
// Update active category selection
// =========================================

export function updateActiveCategory(
    container,
    activeCategoryId = null
) {

    const buttons = container.querySelectorAll(
        "[data-category-id]"
    );

    buttons.forEach(button => {

        const isActive =
            button.dataset.categoryId ===
            activeCategoryId;

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}

// =========================================
// Initialize category event handling
// =========================================

export function initializeCategoryFilters(
    container,
    onCategorySelect
) {

    container.addEventListener(
        "click",
        event => {

            const button = event.target.closest(
                "button[data-category-id]"
            );

            if (
                !button ||
                !container.contains(button) ||
                button.disabled
            ) {

                return;

            }

            const category = {

                id: button.dataset.categoryId,

                name: button.dataset.categoryName,

                query: button.dataset.query

            };

            onCategorySelect(category);

        }
    );

}

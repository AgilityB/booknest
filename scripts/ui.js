
/**
 * Initialize the responsive navigation menu.
 */
export function initializeNavigation() {
    const menuToggle = document.querySelector("#menu-toggle");
    const navigation = document.querySelector(
        "#primary-navigation"
    );

    if (!menuToggle || !navigation) {
        return;
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );
    });
}

/**
 * Update the footer copyright year.
 */
export function updateFooterYear() {
    const yearElement = document.querySelector("#current-year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

/**
 * Initialize shared interface components.
 */
export function initializeUI() {
    initializeNavigation();
    updateFooterYear();
}

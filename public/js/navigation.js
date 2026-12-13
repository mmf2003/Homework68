"use strict";

function initializeNavigation() {
    const header = document.querySelector(".dashboard-header");

    if (!header) {
        return;
    }

    const navigation = header.querySelector(".dashboard-nav");

    const mobileToggle = header.querySelector(".dashboard-mobile-toggle");

    const dropdowns = Array.from(
        header.querySelectorAll(".dashboard-dropdown"),
    );

    const mobileMedia = window.matchMedia("(max-width: 1050px)");

    function closeDropdowns(except = null) {
        dropdowns.forEach((dropdown) => {
            if (dropdown !== except) {
                dropdown.open = false;
            }
        });
    }

    function closeMobileNavigation() {
        navigation.classList.remove("is-open");

        mobileToggle.setAttribute("aria-expanded", "false");

        closeDropdowns();
    }

    // Mobile navigation.

    mobileToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("is-open");

        mobileToggle.setAttribute("aria-expanded", String(isOpen));

        if (!isOpen) {
            closeDropdowns();
        }
    });

    // Keep only one dropdown open.

    dropdowns.forEach((dropdown) => {
        dropdown.addEventListener("toggle", () => {
            if (dropdown.open) {
                closeDropdowns(dropdown);
            }
        });
    });

    // Close dropdowns when clicking outside.

    document.addEventListener("click", (event) => {
        dropdowns.forEach((dropdown) => {
            if (!dropdown.contains(event.target)) {
                dropdown.open = false;
            }
        });

        if (mobileMedia.matches && !header.contains(event.target)) {
            closeMobileNavigation();
        }
    });

    // Close navigation with Escape.

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") {
            return;
        }

        const openDropdown = dropdowns.find((dropdown) => dropdown.open);

        if (openDropdown) {
            closeDropdowns();

            openDropdown.querySelector("summary")?.focus();

            return;
        }

        if (mobileMedia.matches && navigation.classList.contains("is-open")) {
            closeMobileNavigation();
            mobileToggle.focus();
        }
    });

    // Close mobile navigation after selecting a link.

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            if (mobileMedia.matches) {
                closeMobileNavigation();
            }
        });
    });

    // Reset navigation after changing screen size.

    mobileMedia.addEventListener("change", () => {
        closeMobileNavigation();
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeNavigation);
} else {
    initializeNavigation();
}

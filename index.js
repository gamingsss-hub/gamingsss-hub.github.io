
/* =========================================================
   TOOLORA AI — HOMEPAGE ENGINE
   Part 1: Category System + Search + Favorites + Navigation
   Theme: Netflix-inspired Black & Red
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* -----------------------------------------------------
       1. CATEGORY DATABASE
    ----------------------------------------------------- */

    const categories = [
        {
            id: "category-ai",
            title: "AI Tools & Assistants",
            description: "Explore AI-powered tools for writing, voice, creativity and productivity.",
            icon: "fa-robot"
        },
        {
            id: "category-pdf",
            title: "PDF & Document Tools",
            description: "Convert, organize and work with your documents.",
            icon: "fa-file-pdf"
        },
        {
            id: "category-image",
            title: "Image & Design Studio",
            description: "Create, resize, enhance and edit images.",
            icon: "fa-images"
        },
        {
            id: "category-developer",
            title: "Developer & Coding Tools",
            description: "Useful utilities for coding, testing and building websites.",
            icon: "fa-code"
        },
        {
            id: "category-student",
            title: "Student & Learning Hub",
            description: "Learning resources, science tools and study assistance.",
            icon: "fa-graduation-cap"
        },
        {
            id: "category-exams",
            title: "Competitive Exams & Preparation",
            description: "Explore practice resources for competitive examinations.",
            icon: "fa-book-open"
        },
        {
            id: "category-quiz",
            title: "Quiz & Knowledge Hub",
            description: "Test your knowledge across different subjects and topics.",
            icon: "fa-brain"
        },
        {
            id: "category-games",
            title: "Games & Brain Challenges",
            description: "Play browser games and challenge your skills.",
            icon: "fa-gamepad"
        },
        {
            id: "category-calculators",
            title: "Calculators & Converters",
            description: "Calculate values and convert units with useful tools.",
            icon: "fa-calculator"
        },
        {
            id: "category-business",
            title: "Business & Finance",
            description: "Explore tools for business tasks and financial organization.",
            icon: "fa-briefcase"
        },
        {
            id: "category-utilities",
            title: "Productivity & Everyday Tools",
            description: "Helpful tools for everyday tasks and productivity.",
            icon: "fa-wand-magic-sparkles"
        },
        {
            id: "category-live",
            title: "Live Data & Environment",
            description: "Explore live information about weather, Earth and the environment.",
            icon: "fa-earth-americas"
        },
        {
            id: "category-world",
            title: "World & Space Explorer",
            description: "Discover countries, our planet and the wider universe.",
            icon: "fa-globe"
        },
        {
            id: "category-travel",
            title: "Travel & Places Explorer",
            description: "Discover destinations, attractions and travel information.",
            icon: "fa-map-location-dot"
        }
    ];

    const categoryById = Object.fromEntries(
        categories.map(category => [category.id, category])
    );

    /* -----------------------------------------------------
       2. EXACT FILE CLASSIFICATION
       Existing file names are preserved.
    ----------------------------------------------------- */

    const fileCategories = {};

    function registerFiles(categoryId, files) {
        files.forEach(file => {
            fileCategories[file.toLowerCase()] = categoryId;
        });
    }

    registerFiles("category-ai", [
        "ai-chat.html",
        "speech-to-text.html",
        "ai-image-upscaler.html",
        "text-to-speech.html",
        "essay-writer.html"
    ]);

    registerFiles("category-image", [
        "youtube-thumbnail-studio.html",
        "image-resizer.html",
        "image-compressor.html",
        "ai-background-remover.html",
        "passport-photo-maker.html",
        "image-to-text.html"
    ]);

    registerFiles("category-pdf", [
        "image-to-pdf.html",
        "pdf-to-jpg.html",
        "pdf-tools.html",
        "pdf-to-word.html"
    ]);

    registerFiles("category-developer", [
        "website-builder.html",
        "website-health-checker.html",
        "json-formatter.html",
        "regex-tester.html",
        "code-generator.html",
        "code-playground.html"
    ]);

    registerFiles("category-student", [
        "virtual-lab.html",
        "formula-hub.html",
        "examos.html"
    ]);

    registerFiles("category-exams", [
        "army.html",
        "nda.html",
        "navy.html",
        "airforce.html",
        "sscgd.html",
        "ssccgl.html",
        "police.html",
        "railway.html",
        "upsc.html",
        "cuet.html"
    ]);

    registerFiles("category-quiz", [
        "generalquiz.html",
        "worldgk.html",
        "sports.html",
        "science.html",
        "space.html",
        "technology.html",
        "history.html",
        "english.html",
        "iq.html",
        "movies.html",
        "country-capitals.html"
    ]);

    registerFiles("category-games", [
        "skill-arena.html",
        "chess.html",
        "reaction-test.html",
        "color-reflex.html",
        "black-hole-game.html",
        "memory-game.html",
        "pattern-memory.html",
        "aim-trainer.html",
        "speed-click-test.html",
        "guess-the-logo.html",
        "guess-the-flag.html",
        "block-puzzle.html",
        "puzzle.html",
        "escape-room.html",
        "typing-speed.html",
        "daily-challenge.html"
    ]);

    registerFiles("category-calculators", [
        "calculator.html",
        "unit-converter.html",
        "age-calculator.html",
        "bmi-calculator.html",
        "percentage-calculator.html",
        "currency.html"
    ]);

    registerFiles("category-business", [
        "small-business-toolkit.html",
        "resume-builder.html",
        "expense-tracker.html"
    ]);

    registerFiles("category-utilities", [
        "stopwatch-pro.html",
        "countdown-timer.html",
        "world-clock.html",
        "notes-app.html",
        "todo.html",
        "password-generator.html",
        "password-strength-checker.html",
        "qr-generator.html",
        "qr-scanner.html",
        "qr-studio.html",
        "color-picker.html",
        "text-case-converter.html",
        "word-counter.html",
        "internet-speed-test.html"
    ]);

    registerFiles("category-live", [
        "solarwatch.html",
        "flight-radar.html",
        "live-aqi.html",
        "live-earth.html",
        "wildfire-tracker.html",
        "earthquake-live.html",
        "weather.html"
    ]);

    registerFiles("category-world", [
        "space-explorer.html",
        "world-explorer-3d.html"
    ]);

   
    registerFiles("category-travel", [
        "travel.html",
        "nearby-places.html",
        "best-places.html",
        "trip-planner.html",
        "country-guides.html",
        "travel-budget.html"
    ]);

    /* -----------------------------------------------------
       3. CATEGORY FALLBACK
       Exact file matching is preferred.
    ----------------------------------------------------- */

    function getCategory(card) {
        const rawHref = card.getAttribute("href") || "";
        const cleanHref = rawHref.split("?")[0].split("#")[0];
        const fileName = cleanHref.split("/").pop().toLowerCase();

        if (fileCategories[cleanHref.toLowerCase()]) {
            return fileCategories[cleanHref.toLowerCase()];
        }

        if (fileCategories[fileName]) {
            return fileCategories[fileName];
        }

        const searchableText = [
            card.textContent || "",
            card.getAttribute("aria-label") || "",
            rawHref
        ].join(" ").toLowerCase();

        const fallbackRules = [
            {
                id: "category-games",
                words: ["game", "puzzle", "reaction", "memory", "typing challenge"]
            },
            {
                id: "category-exams",
                words: ["agniveer", "competitive exam", "mock test", "exam preparation"]
            },
            {
                id: "category-quiz",
                words: ["quiz", "trivia", "general knowledge"]
            },
            {
                id: "category-developer",
                words: ["developer", "coding", "programming", "javascript", "json", "regex"]
            },
            {
                id: "category-image",
                words: ["image editor", "image resizer", "thumbnail", "photo maker"]
            },
            {
                id: "category-pdf",
                words: ["pdf", "document converter"]
            },
            {
                id: "category-ai",
                words: ["ai assistant", "artificial intelligence", "text to speech", "speech to text"]
            },
            {
                id: "category-calculators",
                words: ["calculator", "converter", "currency conversion"]
            },
            {
                id: "category-business",
                words: ["business", "invoice", "expense tracker", "resume builder"]
            },
            {
                id: "category-live",
                words: ["weather", "earthquake", "wildfire", "air quality", "flight radar"]
            },
            {
                id: "category-world",
                words: ["world explorer", "space explorer", "solar system"]
            }
        ];

        for (const rule of fallbackRules) {
            if (rule.words.some(word => searchableText.includes(word))) {
                return rule.id;
            }
        }

        // Keep unknown cards visible instead of losing them.
        return "category-utilities";
    }

    /* -----------------------------------------------------
       4. FIND ORIGINAL CARDS
    ----------------------------------------------------- */

    const sourceSections = [
        document.getElementById("ai-tools"),
        document.getElementById("quiz-hub"),
        document.getElementById("utilities"),
        document.getElementById("games")
    ].filter(Boolean);

    const allCards = [];
    const seenElements = new Set();

    sourceSections.forEach(section => {
        section.querySelectorAll(".tool-card").forEach(card => {
            if (!seenElements.has(card)) {
                seenElements.add(card);
                allCards.push(card);
            }
        });
    });

    /* -----------------------------------------------------
       5. BUILD CATEGORY DASHBOARD
    ----------------------------------------------------- */

    const hero = document.getElementById("hero");

    let categoryContainer = document.getElementById("tool-categories");

    if (!categoryContainer) {
        categoryContainer = document.createElement("section");
        categoryContainer.id = "tool-categories";
        categoryContainer.className = "section tool-categories-section";

        if (hero && hero.parentNode) {
            hero.insertAdjacentElement("afterend", categoryContainer);
        } else {
            document.querySelector("main")?.prepend(categoryContainer);
        }
    }

    categoryContainer.innerHTML = `
        <div class="section-title">
            <span class="category-eyebrow">DISCOVER TOOLORA</span>
            <h2>Explore All Categories</h2>
            <p>Discover tools, learning resources, games and useful experiences.</p>
        </div>
        <div class="category-dashboard" id="categoryDashboard"></div>
    `;

    const dashboard = categoryContainer.querySelector("#categoryDashboard");

    const categoryCards = {};

    categories.forEach(category => {
        categoryCards[category.id] = [];
    });

    allCards.forEach(card => {
        const categoryId = getCategory(card);

        if (!categoryCards[categoryId]) {
            categoryCards[categoryId] = [];
        }

        categoryCards[categoryId].push(card);
    });

    categories.forEach(category => {
        const cards = categoryCards[category.id] || [];

        const section = document.createElement("section");
        section.className = "category-section";
        section.id = category.id;
        section.dataset.category = category.id;

        const header = document.createElement("div");
        header.className = "category-heading";

        header.innerHTML = `
            <div class="category-heading-main">
                <div class="category-icon">
                    <i class="fa-solid ${category.icon}" aria-hidden="true"></i>
                </div>
                <div>
                    <h2>${category.title}</h2>
                    <p>${category.description}</p>
                </div>
            </div>
            <span class="category-count">${cards.length} ${cards.length === 1 ? "tool" : "tools"}</span>
        `;

        const grid = document.createElement("div");
        grid.className = "category-grid searchable";

        cards.forEach(card => {
            card.dataset.category = category.id;
            grid.appendChild(card);
        });

        section.appendChild(header);
        section.appendChild(grid);

        if (cards.length === 0) {
            const empty = document.createElement("div");
            empty.className = "category-coming-soon";
            empty.innerHTML = `
                <i class="fa-solid ${category.icon}" aria-hidden="true"></i>
                <h3>Coming Soon</h3>
                <p>New experiences for this category are being prepared.</p>
            `;
            section.appendChild(empty);
        }

        dashboard.appendChild(section);
    });

    // Hide original sections after their cards have been moved.
    sourceSections.forEach(section => {
        section.hidden = true;
        section.setAttribute("aria-hidden", "true");
    });

    /* -----------------------------------------------------
       6. FAVORITES SYSTEM
    ----------------------------------------------------- */

    const FAVORITES_KEY = "toolora_favorite_tools_v1";

    function readFavorites() {
        try {
            const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.warn("Toolora: Could not read favorites.", error);
            return [];
        }
    }

    let favorites = readFavorites();

    function saveFavorites() {
        try {
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        } catch (error) {
            console.warn("Toolora: Could not save favorites.", error);
        }
    }

    function getCardKey(card) {
        const href = card.getAttribute("href") || "";
        return href.trim().toLowerCase();
    }

    function isFavorite(card) {
        return favorites.includes(getCardKey(card));
    }

    let favoritesSection = document.getElementById("favorites-section");

    if (!favoritesSection) {
        favoritesSection = document.createElement("section");
        favoritesSection.id = "favorites-section";
        favoritesSection.className = "section favorites-section";

        favoritesSection.innerHTML = `
            <div class="section-title">
                <h2><i class="fa-solid fa-heart"></i> My Favorites</h2>
                <p>Your saved Toolora tools in one place.</p>
            </div>
            <div class="favorites-grid"></div>
        `;

        categoryContainer.insertAdjacentElement("afterend", favoritesSection);
    }

    const favoritesGrid = favoritesSection.querySelector(".favorites-grid");

    function createFavoriteButton(card) {
        if (card.querySelector(".favorite-btn")) return;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "favorite-btn";
        button.setAttribute("aria-label", "Add to favorites");
        button.setAttribute("aria-pressed", "false");
        button.innerHTML = '<i class="fa-regular fa-heart" aria-hidden="true"></i>';

        button.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();

            const key = getCardKey(card);
            if (!key) return;

            if (favorites.includes(key)) {
                favorites = favorites.filter(item => item !== key);
            } else {
                favorites.push(key);
            }

            saveFavorites();
            updateFavoriteButton(card);
            renderFavorites();
        });

        card.appendChild(button);
        updateFavoriteButton(card);
    }

    function updateFavoriteButton(card) {
        const button = card.querySelector(".favorite-btn");
        if (!button) return;

        const active = isFavorite(card);

        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
        button.setAttribute(
            "aria-label",
            active ? "Remove from favorites" : "Add to favorites"
        );

        button.innerHTML = active
            ? '<i class="fa-solid fa-heart" aria-hidden="true"></i>'
            : '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
    }

    function renderFavorites() {
        if (!favoritesGrid) return;

        favoritesGrid.innerHTML = "";

        const favoriteCards = allCards.filter(card => isFavorite(card));

        favoriteCards.forEach(originalCard => {
            const clone = originalCard.cloneNode(true);

            clone.classList.add("favorite-card-copy");

            const favoriteButton = clone.querySelector(".favorite-btn");

            if (favoriteButton) {
                favoriteButton.remove();
            }

            favoritesGrid.appendChild(clone);
        });

        favoritesSection.hidden = favoriteCards.length === 0;
    }

    allCards.forEach(createFavoriteButton);
    renderFavorites();

    /* -----------------------------------------------------
       7. SEARCH SYSTEM
    ----------------------------------------------------- */

    const searchInput = document.getElementById("searchInput");

    function filterTools() {
        if (!searchInput) return;

        const query = searchInput.value.trim().toLowerCase();

        categories.forEach(category => {
            const section = document.getElementById(category.id);
            if (!section) return;

            const cards = Array.from(section.querySelectorAll(".tool-card"));
            let visibleCount = 0;

            cards.forEach(card => {
                const searchableText = [
                    card.textContent || "",
                    card.getAttribute("href") || ""
                ].join(" ").toLowerCase();

                const matches = !query || searchableText.includes(query);

                card.hidden = !matches;

                if (matches) visibleCount++;
            });

            const emptyMessage = section.querySelector(".category-coming-soon");

            if (cards.length === 0) {
                section.hidden = Boolean(query);
            } else {
                section.hidden = visibleCount === 0;
            }

            if (emptyMessage && query) {
                emptyMessage.hidden = true;
            }
        });

        const categoryTitle = categoryContainer.querySelector(".section-title");

        if (categoryTitle) {
            categoryTitle.hidden = Boolean(query);
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterTools);

        searchInput.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                searchInput.value = "";
                filterTools();
                searchInput.blur();
            }

            if (event.key === "Enter") {
                const firstVisible = categoryContainer.querySelector(
                    ".category-section:not([hidden]) .tool-card:not([hidden])"
                );

                if (firstVisible) {
                    firstVisible.focus();
                }
            }
        });
    }

    /* -----------------------------------------------------
       8. MOBILE NAVIGATION
    ----------------------------------------------------- */

    const menuButton = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");

    function closeMobileMenu() {
        if (!menuButton || !mobileMenu) return;

        mobileMenu.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");

        const icon = menuButton.querySelector("i");

        if (icon) {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }
    }

    if (menuButton && mobileMenu) {
        menuButton.addEventListener("click", () => {
            const isOpen = mobileMenu.classList.toggle("active");

            menuButton.setAttribute("aria-expanded", String(isOpen));

            const icon = menuButton.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-bars", !isOpen);
                icon.classList.toggle("fa-xmark", isOpen);
            }
        });

        document.addEventListener("click", event => {
            if (
                mobileMenu.classList.contains("active") &&
                !mobileMenu.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                closeMobileMenu();
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMobileMenu();
            }
        });

        mobileMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMobileMenu);
        });
    }

    /* -----------------------------------------------------
       9. ENSURE ALL CATEGORIES APPEAR IN MOBILE MENU
    ----------------------------------------------------- */

    if (mobileMenu) {
        categories.forEach(category => {
            const alreadyExists = Array.from(
                mobileMenu.querySelectorAll("a")
            ).some(link => link.getAttribute("href") === `#${category.id}`);

            if (!alreadyExists) {
                const link = document.createElement("a");
                link.href = `#${category.id}`;
                link.textContent = category.title;
                mobileMenu.insertBefore(link, mobileMenu.querySelector('a[href="#favorites-section"]'));
            }
        });
    }

    /* -----------------------------------------------------
       10. CATEGORY NAVIGATION
    ----------------------------------------------------- */

    document.querySelectorAll(
        '.navbar nav a[href^="#category-"], .mobile-menu a[href^="#category-"]'
    ).forEach(link => {
        link.addEventListener("click", () => {
            if (searchInput && searchInput.value) {
                searchInput.value = "";
                filterTools();
            }
        });
    });

    /* -----------------------------------------------------
       11. ACCURATE CATEGORY COUNTS
    ----------------------------------------------------- */

    const categoryCounts = {};

    categories.forEach(category => {
        categoryCounts[category.id] = (categoryCards[category.id] || []).length;
    });

    const quizTotal =
        categoryCounts["category-exams"] +
        categoryCounts["category-quiz"];

    const utilityTotal = [
        "category-pdf",
        "category-image",
        "category-developer",
        "category-student",
        "category-calculators",
        "category-business",
        "category-utilities",
        "category-live",
        "category-world"
    ].reduce((total, id) => total + categoryCounts[id], 0);

    const stats = document.querySelectorAll(".stat-card h3[data-count]");

    if (stats.length >= 4) {
        stats[0].dataset.count = categoryCounts["category-ai"];
        stats[1].dataset.count = quizTotal;
        stats[2].dataset.count = utilityTotal;
        stats[3].dataset.count = categoryCounts["category-games"];
    }

    /* -----------------------------------------------------
       12. ANIMATED STATISTICS
    ----------------------------------------------------- */

    function animateCounter(element) {
        const target = Number(element.dataset.count || 0);

        if (!Number.isFinite(target)) return;

        const duration = 1300;
        const startTime = performance.now();

        function update(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            element.textContent = Math.round(target * eased);

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = target;
            }
        }

        requestAnimationFrame(update);
    }

    const statElements = document.querySelectorAll(".stat-card h3[data-count]");

    if ("IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.35 });

        statElements.forEach(element => counterObserver.observe(element));
    } else {
        statElements.forEach(animateCounter);
    }

    /* -----------------------------------------------------
       13. SCROLL TO TOP
    ----------------------------------------------------- */

    const scrollTopButton = document.getElementById("scrollTop");

    if (scrollTopButton) {
        function updateScrollButton() {
            scrollTopButton.classList.toggle(
                "show",
                window.scrollY > 450
            );
        }

        window.addEventListener("scroll", updateScrollButton, {
            passive: true
        });

        updateScrollButton();

        scrollTopButton.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    /* -----------------------------------------------------
       14. ACTIVE NAVIGATION
    ----------------------------------------------------- */

    const navigationLinks = document.querySelectorAll(
        '.navbar nav a[href^="#"], .mobile-menu a[href^="#"]'
    );

    const observedSections = Array.from(
        document.querySelectorAll(
            "#hero, #tool-categories, #featured, #trending, #statistics, #faq, " +
            categories.map(category => `#${category.id}`).join(", ")
        )
    );

    if ("IntersectionObserver" in window) {
        const activeObserver = new IntersectionObserver(entries => {
            const visibleEntries = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (!visibleEntries.length) return;

            const activeId = visibleEntries[0].target.id;

            navigationLinks.forEach(link => {
                const isActive = link.getAttribute("href") === `#${activeId}`;

                link.classList.toggle("active", isActive);

                if (isActive) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }, {
            rootMargin: "-20% 0px -65% 0px",
            threshold: [0, 0.2, 0.5, 0.8]
        });

        observedSections.forEach(section => {
            if (section) activeObserver.observe(section);
        });
    }

    /* -----------------------------------------------------
       15. CARD REVEAL ANIMATION
    ----------------------------------------------------- */

    const revealCards = document.querySelectorAll(
        ".category-section .tool-card, .feature-card, .why-card"
    );

    if (
        "IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08
        });

        revealCards.forEach(card => {
            card.classList.add("reveal-ready");
            revealObserver.observe(card);
        });
    } else {
        revealCards.forEach(card => card.classList.add("revealed"));
    }

    /* -----------------------------------------------------
       16. ACCESSIBILITY: HIDDEN CARD HANDLING
    ----------------------------------------------------- */

    document.querySelectorAll(".tool-card").forEach(card => {
        if (!card.hasAttribute("aria-label")) {
            const title = card.querySelector("h3");
            if (title) {
                card.setAttribute("aria-label", title.textContent.trim());
            }
        }
    });

    /* -----------------------------------------------------
       17. INITIALIZE
    ----------------------------------------------------- */

    filterTools();
    renderFavorites();

    console.info("Toolora AI homepage initialized.");
    console.info("Categories:", categories.length);
    console.info("Original tool cards:", allCards.length);
});


document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       1. MOBILE MENU
    ========================================= */

    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");

    function closeMenu() {
        if (!menuBtn || !mobileMenu) return;

        mobileMenu.classList.remove("active");
        menuBtn.setAttribute("aria-expanded", "false");

        const icon = menuBtn.querySelector("i");

        if (icon) {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }
    }

    if (menuBtn && mobileMenu) {

        menuBtn.addEventListener("click", () => {

            const isOpen = mobileMenu.classList.toggle("active");

            menuBtn.setAttribute("aria-expanded", String(isOpen));

            const icon = menuBtn.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-bars", !isOpen);
                icon.classList.toggle("fa-xmark", isOpen);
            }
        });

        mobileMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", event => {

            if (
                !mobileMenu.contains(event.target) &&
                !menuBtn.contains(event.target)
            ) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });
    }


    /* =========================================
       2. CATEGORY CONFIGURATION
    ========================================= */

    const categories = [

        {
            id: "category-ai",
            title: "AI Tools",
            description: "Smart AI-powered tools for writing and productivity.",
            icon: "fa-robot"
        },

        {
            id: "category-pdf",
            title: "PDF & Document Tools",
            description: "Convert, organize and manage your documents.",
            icon: "fa-file-pdf"
        },

        {
            id: "category-image",
            title: "Image & Design Tools",
            description: "Edit, resize, enhance and convert images.",
            icon: "fa-images"
        },

        {
            id: "category-developer",
            title: "Developer & Coding Tools",
            description: "Useful tools for developers and website creators.",
            icon: "fa-code"
        },

        {
            id: "category-student",
            title: "Student & Education Tools",
            description: "Learning resources, exam preparation and study tools.",
            icon: "fa-graduation-cap"
        },

        {
            id: "category-quiz",
            title: "Quiz Hub",
            description: "Explore knowledge and practice different subjects.",
            icon: "fa-lightbulb"
        },

        {
            id: "category-games",
            title: "Games & Brain Challenges",
            description: "Play browser games and test your skills.",
            icon: "fa-gamepad"
        },

        {
            id: "category-calculators",
            title: "Calculators & Converters",
            description: "Calculate and convert everyday values.",
            icon: "fa-calculator"
        },

        {
            id: "category-business",
            title: "Business & Productivity",
            description: "Manage work, tasks, expenses and business activities.",
            icon: "fa-briefcase"
        },

        {
            id: "category-live",
            title: "Live Maps & Environment",
            description: "Explore Earth, weather, space and live global data.",
            icon: "fa-earth-americas"
        },

        {
            id: "category-utilities",
            title: "Everyday Utilities",
            description: "Simple tools for everyday digital tasks.",
            icon: "fa-wrench"
        }

    ];


    /* =========================================
       3. CATEGORY MATCHING
    ========================================= */

    const categoryRules = [

        /* PDF AND DOCUMENTS */
        {
            category: "category-pdf",
            keywords: [
                "pdf-tools",
                "pdf-to-",
                "pdf-",
                "image-to-pdf",
                "word-to-pdf",
                "excel-to-pdf",
                "pdf-to-word",
                "pdf-to-jpg",
                "pdf-to-ppt",
                "pdf-to-excel"
            ]
        },

        /* IMAGE AND DESIGN */
        {
            category: "category-image",
            keywords: [
                "image-resizer",
                "image-compressor",
                "image-upscaler",
                "ai-image-upscaler",
                "image-to-text",
                "ai-background-remover",
                "passport-photo-maker",
                "photo-editor",
                "color-picker",
                "qr-generator",
                "qr-scanner",
                "qr-studio",
                "youtube-thumbnail-studio",
            ]
        },

        /* DEVELOPER AND CODING */
        {
            category: "category-developer",
            keywords: [
                "code-generator",
                "code-playground",
                "json-formatter",
                "regex-tester",
                "base64",
                "minifier",
                "markdown-to-html",
                "website-builder",
                "website-health-checker",
                "text-case-converter",
                "word-counter"
            ]
        },

        /* AI TOOLS */
        {
            category: "category-ai",
            keywords: [
                "ai-chat",
                "ai-writing",
                "essay-writer",
                "ai-paraphraser",
                "text-to-speech",
                "speech-to-text",
                "background-generator"
            ]
        },

        /* STUDENT AND EDUCATION */
        {
            category: "category-student",
            keywords: [
                "army.html",
                "nda.html",
                "navy.html",
                "airforce.html",
                "sscgd",
                "ssccgl",
                "police.html",
                "railway.html",
                "upsc.html",
                "cuet.html",
                "examos",
                "formula-hub",
                "virtual-lab",
                "science.html",
                "biology.html",
                "chemistry.html",
                "physics.html",
                "computer.html",
                "technology.html",
                "history.html",
                "english.html",
                "vocabulary.html",
                "reading.html",
                "ancient-history",
                "medieval-history",
                "modern-history",
                "technical.html"
            ]
        },

        /* QUIZZES */
        {
            category: "category-quiz",
            keywords: [
                "generalquiz",
                "worldgk",
                "sports.html",
                "movies.html",
                "country-capitals",
                "country-info",
                "countries.html",
                "brainquiz",
                "space.html"
            ]
        },

        /* GAMES */
        {
            category: "category-games",
            keywords: [
                "reaction",
                "chess",
                "block-puzzle",
                "memory",
                "pattern-memory",
                "aim-trainer",
                "speed-click",
                "guess-the",
                "puzzle",
                "escape-room",
                "typing-speed",
                "daily-challenge",
                "black-hole",
                "color-reflex",
                "skill-arena",
                "riddle",
                "spin-wheel",
                "number-puzzle",
                "brain-challenge",
                "iq-test",
                "iq.html"
            ]
        },

        /* CALCULATORS AND CONVERTERS */
        {
            category: "category-calculators",
            keywords: [
                "calculator",
                "percentage",
                "currency",
                "unit-converter",
                "age-calculator",
                "bmi-calculator",
                "random-number",
                "gpa",
                "cgpa",
                "equation-solver"
            ]
        },

        /* BUSINESS AND PRODUCTIVITY */
        {
            category: "category-business",
            keywords: [
                "small-business",
                "expense-tracker",
                "resume-builder",
                "invoice-generator",
                "todo.html",
                "notes-app",
                "daily-planner",
                "business-name"
            ]
        },

        /* LIVE MAPS AND ENVIRONMENT */
        {
            category: "category-live",
            keywords: [
                "solarwatch",
                "space-explorer",
                "flight-radar",
                "live-aqi",
                "live-earth",
                "wildfire",
                "earthquake",
                "world-explorer",
                "space-missions",
                "space-facts",
                "planets.html",
                "galaxy.html"
            ]
        }

    ];


    function getCategory(href) {

        const file = (href || "")
            .split("/")
            .pop()
            .split("?")[0]
            .split("#")[0]
            .toLowerCase();

        for (const rule of categoryRules) {

            const matched = rule.keywords.some(keyword =>
                file.includes(keyword)
            );

            if (matched) {
                return rule.category;
            }
        }

        return "category-utilities";
    }


    /* =========================================
       4. COLLECT ORIGINAL TOOL CARDS
    ========================================= */

    const sourceSectionIds = [
        "ai-tools",
        "quiz-hub",
        "utilities",
        "games"
    ];

    const sourceSections = sourceSectionIds
        .map(id => document.getElementById(id))
        .filter(Boolean);

    const cards = [];

    const uniqueCards = new Set();

    sourceSections.forEach(section => {

        section.querySelectorAll(".tool-card").forEach(card => {

            if (!uniqueCards.has(card)) {

                uniqueCards.add(card);
                cards.push(card);

            }
        });
    });


    /* =========================================
       5. CREATE CATEGORY SECTIONS
    ========================================= */

    const hero = document.getElementById("hero");
    const main = document.querySelector("main");

    let categoryContainer = document.getElementById("tool-categories");

    if (main && hero && cards.length > 0) {

        if (!categoryContainer) {

            categoryContainer = document.createElement("div");

            categoryContainer.id = "tool-categories";

            hero.insertAdjacentElement(
                "afterend",
                categoryContainer
            );
        }

        categoryContainer.innerHTML = "";

        const categoryElements = {};

        categories.forEach(category => {

            const section = document.createElement("section");

            section.className = "section category-section";
            section.id = category.id;

            const heading = document.createElement("div");

            heading.className = "section-title";

            const title = document.createElement("h2");

            const icon = document.createElement("i");

            icon.className = `fa-solid ${category.icon}`;

            title.appendChild(icon);
            title.appendChild(
                document.createTextNode(" " + category.title)
            );

            const description = document.createElement("p");

            description.textContent = category.description;

            heading.append(title, description);

            const grid = document.createElement("div");

            grid.className = "bento-grid searchable category-grid";

            section.append(heading, grid);

            categoryContainer.appendChild(section);

            categoryElements[category.id] = grid;
        });


        /* MOVE ALL CARDS INTO THEIR CATEGORIES */
        cards.forEach(card => {

            const href = card.getAttribute("href") || "";

            const categoryId = getCategory(href);

            const targetGrid = categoryElements[categoryId];

            if (targetGrid) {
                targetGrid.appendChild(card);
            }

        });


        /* HIDE ORIGINAL SOURCE SECTIONS */
        sourceSections.forEach(section => {
            section.hidden = true;
        });


        /* HIDE EMPTY CATEGORIES */
        categories.forEach(category => {

            const section = document.getElementById(category.id);

            const grid = categoryElements[category.id];

            if (section && grid && grid.children.length === 0) {
                section.hidden = true;
            }

        });

    }


/* =========================================
   5.5. TOOLORA FAVORITES SYSTEM
========================================= */

const FAVORITES_KEY = "toolora_favorite_tools_v1";

function getFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

let favoriteTools = getFavorites();

/* Add styles without editing index.css */
const favoriteStyles = document.createElement("style");

favoriteStyles.textContent = `
    .favorite-toggle {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 5;
        width: 36px;
        height: 36px;
        border: 1px solid rgba(255,255,255,.13);
        border-radius: 50%;
        background: rgba(10,15,35,.82);
        color: #cbd5e1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 15px;
        transition: .25s ease;
        backdrop-filter: blur(10px);
    }

    .favorite-toggle:hover {
        transform: scale(1.1);
        color: #ff5b8d;
        border-color: #ff5b8d;
    }

    .favorite-toggle.is-favorite {
        color: #ff5b8d;
        border-color: rgba(255,91,141,.5);
        background: rgba(255,91,141,.13);
    }

    .favorites-section {
        padding-top: 35px;
    }

    .favorites-empty {
        text-align: center;
        padding: 30px 15px;
        color: #aab3c5;
        border: 1px dashed rgba(255,255,255,.15);
        border-radius: 16px;
        grid-column: 1 / -1;
    }

    .favorites-empty i {
        display: block;
        font-size: 30px;
        margin-bottom: 12px;
        color: #ff5b8d;
    }
`;

document.head.appendChild(favoriteStyles);

/* Create Favorites section */
const favoritesSection = document.createElement("section");

favoritesSection.id = "favorites-section";
favoritesSection.className = "section favorites-section";

favoritesSection.innerHTML = `
    <div class="section-title">
        <h2><i class="fa-solid fa-heart" style="color:#ff5b8d"></i> My Favorite Tools</h2>
        <p>Your saved tools, all in one place.</p>
    </div>

    <div class="bento-grid favorites-grid"></div>
`;

const favoritesGrid = favoritesSection.querySelector(".favorites-grid");

if (categoryContainer) {
    categoryContainer.insertAdjacentElement("afterend", favoritesSection);
}

/* Get a unique tool ID */
function getToolId(card) {
    return card.getAttribute("href") || "";
}

/* Add or remove favorite */
function toggleFavorite(toolId) {

    if (!toolId) return;

    if (favoriteTools.includes(toolId)) {
        favoriteTools = favoriteTools.filter(id => id !== toolId);
    } else {
        favoriteTools.push(toolId);
    }

    saveFavorites(favoriteTools);

    updateFavoriteButtons();
    renderFavorites();
}

/* Add favorite button to every original card */
cards.forEach(card => {

    card.style.position = "relative";

    const toolId = getToolId(card);

    if (!toolId || card.querySelector(".favorite-toggle")) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "favorite-toggle";
    button.setAttribute("aria-label", "Add to favorites");
    button.innerHTML = '<i class="fa-regular fa-heart"></i>';

    button.addEventListener("click", event => {

        event.preventDefault();
        event.stopPropagation();

        toggleFavorite(toolId);

    });

    card.appendChild(button);
});

/* Update heart icons */
function updateFavoriteButtons() {

    cards.forEach(card => {

        const button = card.querySelector(".favorite-toggle");

        if (!button) return;

        const isFavorite = favoriteTools.includes(getToolId(card));

        button.classList.toggle("is-favorite", isFavorite);

        button.setAttribute(
            "aria-label",
            isFavorite ? "Remove from favorites" : "Add to favorites"
        );

        button.innerHTML = isFavorite
            ? '<i class="fa-solid fa-heart"></i>'
            : '<i class="fa-regular fa-heart"></i>';

    });
}

/* Render saved favorite cards */
function renderFavorites() {

    if (!favoritesGrid) return;

    favoritesGrid.innerHTML = "";

    const savedCards = cards.filter(card =>
        favoriteTools.includes(getToolId(card))
    );

    if (savedCards.length === 0) {

        favoritesSection.hidden = true;

        return;
    }

    favoritesSection.hidden = false;

    savedCards.forEach(card => {

        const clone = card.cloneNode(true);

        const favoriteButton = clone.querySelector(".favorite-toggle");

        if (favoriteButton) {
            favoriteButton.remove();
        }

        favoritesGrid.appendChild(clone);

        /* Add working favorite button to cloned card */
        const button = document.createElement("button");

        button.type = "button";
        button.className = "favorite-toggle is-favorite";
        button.setAttribute("aria-label", "Remove from favorites");
        button.innerHTML = '<i class="fa-solid fa-heart"></i>';

        button.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            toggleFavorite(getToolId(card));

        });

        clone.style.position = "relative";
        clone.appendChild(button);

    });

}

/* Initial setup */
updateFavoriteButtons();
renderFavorites();

    
    /* =========================================
       6. SEARCH ALL TOOLS
    ========================================= */

    const searchInput = document.getElementById("searchInput");

    function filterTools() {

        if (!searchInput || !categoryContainer) return;

        const query = searchInput.value
            .toLowerCase()
            .trim();

        const categorySections = categoryContainer.querySelectorAll(
            ".category-section"
        );

        categorySections.forEach(section => {

            const sectionCards = section.querySelectorAll(".tool-card");

            let visibleCount = 0;

            sectionCards.forEach(card => {

                const title = card.textContent.toLowerCase();

                const href = (
                    card.getAttribute("href") || ""
                ).toLowerCase();

                const matches =
                    query === "" ||
                    title.includes(query) ||
                    href.includes(query);

                card.hidden = !matches;

                if (matches) {
                    visibleCount++;
                }

            });

            /* Restore categories correctly when search is cleared */
            section.hidden = visibleCount === 0;

        });

    }

    if (searchInput) {
        searchInput.addEventListener("input", filterTools);
    }


    /* =========================================
       7. ANIMATED STATISTICS
    ========================================= */

    const counters = document.querySelectorAll("[data-count]");

    if ("IntersectionObserver" in window) {

        const counterObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    const counter = entry.target;

                    const target = Number(counter.dataset.count);

                    if (!Number.isFinite(target)) {
                        observer.unobserve(counter);
                        return;
                    }

                    const startTime = performance.now();

                    const duration = 1200;

                    function animateCounter(now) {

                        const progress = Math.min(
                            (now - startTime) / duration,
                            1
                        );

                        counter.textContent = Math.floor(
                            target * progress
                        );

                        if (progress < 1) {
                            requestAnimationFrame(animateCounter);
                        }

                    }

                    requestAnimationFrame(animateCounter);

                    observer.unobserve(counter);

                });

            },
            {
                threshold: 0.5
            }
        );

        counters.forEach(counter => {
            counterObserver.observe(counter);
        });

    } else {

        counters.forEach(counter => {
            counter.textContent = counter.dataset.count;
        });

    }


    /* =========================================
       8. SCROLL TO TOP
    ========================================= */

    const scrollTopBtn = document.getElementById("scrollTop");

    function updateScrollButton() {

        if (!scrollTopBtn) return;

        scrollTopBtn.style.display =
            window.scrollY > 500 ? "flex" : "none";

    }

    window.addEventListener(
        "scroll",
        updateScrollButton,
        { passive: true }
    );

    updateScrollButton();

    if (scrollTopBtn) {

        scrollTopBtn.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }


    /* =========================================
       9. CARD MOUSE GLOW
    ========================================= */

    const glowCards = document.querySelectorAll(
        ".tool-card, .feature-card, .stat-card, .why-card, .mini-card"
    );

    glowCards.forEach(card => {

        card.addEventListener("mousemove", event => {

            const rect = card.getBoundingClientRect();

            card.style.setProperty(
                "--mouse-x",
                `${event.clientX - rect.left}px`
            );

            card.style.setProperty(
                "--mouse-y",
                `${event.clientY - rect.top}px`
            );

        });

        card.addEventListener("mouseleave", () => {

            card.style.removeProperty("--mouse-x");

            card.style.removeProperty("--mouse-y");

        });

    });


    /* =========================================
       10. REVEAL ANIMATION
    ========================================= */

    if ("IntersectionObserver" in window) {

        const revealElements = document.querySelectorAll(
            ".tool-card, .feature-card, .stat-card, .why-card, .faq details"
        );

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.animate(
                        [
                            {
                                opacity: 0,
                                transform: "translateY(12px)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],
                        {
                            duration: 450,
                            easing: "ease-out"
                        }
                    );

                    observer.unobserve(entry.target);

                });

            },
            {
                threshold: 0.1
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    }


    /* =========================================
       11. ACTIVE NAVIGATION
    ========================================= */

    const navLinks = document.querySelectorAll(
        ".navbar nav a, .mobile-menu a"
    );

    const observedSections = document.querySelectorAll(
        "main section[id], #tool-categories section[id]"
    );

    function updateActiveNav() {

        let currentSection = "";

        observedSections.forEach(section => {

            if (section.hidden) return;

            const position = section.getBoundingClientRect();

            if (position.top <= 150) {
                currentSection = section.id;
            }

        });

        navLinks.forEach(link => {

            const href = link.getAttribute("href");

            const isActive = href === "#" + currentSection;

            link.classList.toggle("active", isActive);

        });

    }

    window.addEventListener(
        "scroll",
        updateActiveNav,
        { passive: true }
    );

    updateActiveNav();


    /* =========================================
       12. HANDLE CATEGORY NAVIGATION
    ========================================= */

    navLinks.forEach(link => {

        link.addEventListener("click", () => {

            const href = link.getAttribute("href");

            if (!href || !href.startsWith("#")) return;

            const target = document.querySelector(href);

            if (!target) return;

            if (searchInput && searchInput.value.trim() !== "") {

                searchInput.value = "";

                filterTools();

            }

            closeMenu();

        });

    });


    /* =========================================
       13. FINAL INITIALIZATION
    ========================================= */

    filterTools();

    updateScrollButton();

    updateActiveNav();

    console.log("Toolora AI initialized successfully.");

});

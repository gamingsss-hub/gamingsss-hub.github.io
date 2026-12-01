
document.addEventListener("DOMContentLoaded", () => {

    /* MOBILE MENU */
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
            mobileMenu.classList.toggle("active");

            const open = mobileMenu.classList.contains("active");
            menuBtn.setAttribute("aria-expanded", String(open));

            const icon = menuBtn.querySelector("i");
            if (icon) {
                icon.classList.toggle("fa-bars", !open);
                icon.classList.toggle("fa-xmark", open);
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
    }

    /* CATEGORY CONFIGURATION */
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

    /* CATEGORY MATCHING */
    function getCategory(href) {
        const file = href.toLowerCase().split("/").pop();

        const rules = [
            ["category-pdf", [
                "pdf-", "pdf-tools", "image-to-pdf",
                "word-to-pdf", "excel-to-pdf",
                "pdf-to-ppt", "pdf-to-excel"
            ]],

            ["category-image", [
                "image-", "ai-background-remover",
                "passport-photo-maker", "photo-editor",
                "image-upscaler"
            ]],

            ["category-developer", [
                "code-generator", "json-formatter",
                "regex-tester", "base64",
                "minifier", "markdown-to-html"
            ]],

            ["category-ai", [
                "ai-chat", "ai-writing", "essay-writer",
                "ai-paraphraser", "text-to-speech",
                "speech-to-text", "background-generator"
            ]],

            ["category-student", [
                "army.html", "nda.html", "navy.html",
                "airforce.html", "sscgd", "ssccgl",
                "police.html", "railway.html",
                "upsc.html", "cuet.html", "examos",
                "formula-hub", "virtual-lab",
                "science.html", "biology.html",
                "chemistry.html", "physics.html",
                "computer.html", "technology.html",
                "history.html", "english.html",
                "vocabulary.html", "reading.html",
                "ancient-history", "medieval-history",
                "modern-history", "technical.html"
            ]],

            ["category-quiz", [
                "generalquiz", "worldgk", "sports.html",
                "movies.html", "country-capitals",
                "country-info", "countries.html",
                "brainquiz"
            ]],

            ["category-games", [
                "reaction", "memory", "pattern-memory",
                "aim-trainer", "speed-click", "guess-the",
                "puzzle", "escape-room", "typing-speed",
                "daily-challenge", "black-hole",
                "color-reflex", "skill-arena",
                "riddle", "spin-wheel", "number-puzzle",
                "brain-challenge", "iq-test", "iq.html"
            ]],

            ["category-calculators", [
                "calculator", "percentage",
                "currency", "unit-converter",
                "age-calculator", "bmi-calculator",
                "random-number", "gpa", "cgpa",
                "equation-solver"
            ]],

            ["category-business", [
                "small-business", "expense-tracker",
                "resume-builder", "invoice-generator",
                "todo.html", "notes-app",
                "daily-planner", "business-name"
            ]],

            ["category-live", [
                "solarwatch", "space-explorer",
                "flight-radar", "live-aqi",
                "live-earth", "wildfire",
                "earthquake", "world-explorer",
                "space-missions", "space-facts",
                "planets.html", "galaxy.html"
            ]]
        ];

        for (const [category, keywords] of rules) {
            if (keywords.some(keyword => file.includes(keyword))) {
                return category;
            }
        }

        return "category-utilities";
    }

    /* CREATE CATEGORY SECTIONS */
    const sourceSections = [
        document.querySelector("#ai-tools"),
        document.querySelector("#quiz-hub"),
        document.querySelector("#utilities"),
        document.querySelector("#games")
    ].filter(Boolean);

    const cards = [];

    sourceSections.forEach(section => {
        section.querySelectorAll(".tool-card").forEach(card => {
            cards.push(card);
        });
    });

    const hero = document.querySelector("#hero");
    const main = document.querySelector("main");

    if (main && hero && cards.length) {

        let categoryContainer = document.getElementById("tool-categories");

        if (!categoryContainer) {
            categoryContainer = document.createElement("div");
            categoryContainer.id = "tool-categories";
            hero.insertAdjacentElement("afterend", categoryContainer);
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
            title.innerHTML =
                `<i class="fa-solid ${category.icon}"></i> ${category.title}`;

            const description = document.createElement("p");
            description.textContent = category.description;

            heading.append(title, description);

            const grid = document.createElement("div");
            grid.className = "bento-grid searchable category-grid";

            section.append(heading, grid);
            categoryContainer.appendChild(section);

            categoryElements[category.id] = grid;
        });

        cards.forEach(card => {
            const href = card.getAttribute("href") || "";
            const categoryId = getCategory(href);

            categoryElements[categoryId].appendChild(card);
        });

        /* Hide old containers only after moving all their cards.
           Original sections and their HTML are retained. */
        sourceSections.forEach(section => {
            section.hidden = true;
        });

        /* Hide categories with no cards */
        categories.forEach(category => {
            const section = document.getElementById(category.id);
            const grid = categoryElements[category.id];

            if (section && grid.children.length === 0) {
                section.hidden = true;
            }
        });
    }

    /* SEARCH ALL CATEGORIES */
    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const query = this.value.toLowerCase().trim();

            document.querySelectorAll(
                "#tool-categories .tool-card"
            ).forEach(card => {
                const text = card.textContent.toLowerCase();
                const href = (card.getAttribute("href") || "").toLowerCase();

                card.hidden = !text.includes(query) && !href.includes(query);
            });

            document.querySelectorAll(
                "#tool-categories .category-section"
            ).forEach(section => {
                const visibleCards = section.querySelectorAll(
                    ".tool-card:not([hidden])"
                );

                section.hidden = visibleCards.length === 0;
            });
        });
    }

    /* ANIMATED STATISTICS */
    const counters = document.querySelectorAll("[data-count]");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                const counter = entry.target;
                const target = parseInt(counter.dataset.count, 10);

                if (!Number.isFinite(target)) {
                    obs.unobserve(counter);
                    return;
                }

                const start = performance.now();
                const duration = 1200;

                function animate(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    counter.textContent = Math.floor(target * progress);

                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    }
                }

                requestAnimationFrame(animate);
                obs.unobserve(counter);
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => observer.observe(counter));
    } else {
        counters.forEach(counter => {
            counter.textContent = counter.dataset.count;
        });
    }

    /* SCROLL TO TOP */
    const scrollTopBtn = document.getElementById("scrollTop");

    function updateScrollButton() {
        if (!scrollTopBtn) return;

        scrollTopBtn.style.display =
            window.scrollY > 500 ? "flex" : "none";
    }

    window.addEventListener("scroll", updateScrollButton, {
        passive: true
    });

    updateScrollButton();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    /* CARD MOUSE GLOW */
    document.querySelectorAll(
        ".tool-card, .feature-card, .stat-card, .why-card, .mini-card"
    ).forEach(card => {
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

    /* REVEAL ANIMATION */
    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    entry.target.animate(
                        [
                            { opacity: 0, transform: "translateY(12px)" },
                            { opacity: 1, transform: "translateY(0)" }
                        ],
                        {
                            duration: 450,
                            easing: "ease-out"
                        }
                    );

                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.1 }
        );

        document.querySelectorAll(
            ".tool-card, .feature-card, .stat-card, .why-card, .faq details"
        ).forEach(item => revealObserver.observe(item));
    }

    /* ACTIVE NAVIGATION */
    const navLinks = document.querySelectorAll("nav a");

    function updateActiveNav() {
        let current = "";

        document.querySelectorAll(
            "main section[id], #tool-categories section[id]"
        ).forEach(section => {
            if (section.hidden) return;

            if (section.getBoundingClientRect().top <= 150) {
                current = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.getAttribute("href") === "#" + current
            );
        });
    }

    window.addEventListener("scroll", updateActiveNav, {
        passive: true
    });

    updateActiveNav();

});

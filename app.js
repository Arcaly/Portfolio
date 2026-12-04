(() => {
    "use strict";

    /* ==========================================================
     * CLONE NIXIE TUBE TEMPLATE
     * ========================================================== */

    const tubeTemplate = document.getElementById("tube-tpl");

    if (tubeTemplate) {
        document.querySelectorAll(".nixie-tube[data-tube]").forEach((tube) => {
            tube.append(tubeTemplate.content.cloneNode(true));
        });
    }

    /* ==========================================================
     * NIXIE CLOCK
     * ========================================================== */

    const tubes = Array.from(document.querySelectorAll("[data-tube]"));
    const dateEl = document.getElementById("clock-date");
    const a11yEl = document.getElementById("clock-a11y");
    const pad = (value) => String(value).padStart(2, "0");
    let lastAnnouncedMinute = "";

    function setDigit(tube, digit) {
        let changed = false;

        tube.querySelectorAll(".cathode").forEach((cathode) => {
            const lit = cathode.dataset.d === digit;
            if (lit && !cathode.classList.contains("is-lit")) changed = true;
            cathode.classList.toggle("is-lit", lit);
        });

        if (changed) {
            tube.classList.remove("tick");
            void tube.offsetWidth;
            tube.classList.add("tick");
        }
    }

    function tickClock() {
        const now = new Date();
        const hh = pad(now.getHours());
        const mm = pad(now.getMinutes());
        const ss = pad(now.getSeconds());
        const digits = (hh + mm + ss).split("");

        tubes.forEach((tube, index) => setDigit(tube, digits[index]));

        if (dateEl) {
            dateEl.textContent = now
            .toLocaleDateString("en-GB", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
            })
            .replace(",", "·")
            .toUpperCase();

            dateEl.setAttribute(
                "datetime",
                `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
            );
        }

        if (a11yEl && lastAnnouncedMinute !== hh + mm) {
            lastAnnouncedMinute = hh + mm;
            a11yEl.textContent = `Local time ${hh}:${mm}`;
        }
    }

    if (tubes.length === 6) {
        tickClock();
        window.setInterval(tickClock, 1000);
    }

    /* ==========================================================
     * TYPEWRITER QUIRKS
     * ========================================================== */

    const skipSelector =
    "script, style, svg, input, textarea, .sr-only, .hand, #clock-date, #clock-a11y, .nixie-svg";

                function buildQuirkFragment(text) {
                    const frag = document.createDocumentFragment();
                    let buffer = "";

                    const flush = () => {
                        if (buffer) {
                            frag.append(buffer);
                            buffer = "";
                        }
                    };

                    for (const ch of text) {
                        if (ch === "1") {
                            flush();
                            frag.append("l");
                            const sr = document.createElement("span");
                            sr.className = "sr-only";
                            sr.textContent = "1";
                            frag.append(sr);
                        } else if (ch === "!") {
                            flush();
                            const ex = document.createElement("span");
                            ex.className = "exclaim";
                            ex.setAttribute("aria-hidden", "true");
                            ex.textContent = "'";
                            frag.append(ex);
                            const sr = document.createElement("span");
                            sr.className = "sr-only";
                            sr.textContent = "!";
                            frag.append(sr);
                        } else {
                            buffer += ch;
                        }
                    }
                    flush();
                    return frag;
                }

                function applyQuirks(root) {
                    if (!root) return;

                    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                        acceptNode(node) {
                            if (node.parentElement.closest(skipSelector)) {
                                return NodeFilter.FILTER_REJECT;
                            }
                            return /[1!]/.test(node.nodeValue)
                            ? NodeFilter.FILTER_ACCEPT
                            : NodeFilter.FILTER_SKIP;
                        },
                    });

                    const nodes = [];
                    while (walker.nextNode()) nodes.push(walker.currentNode);

                    nodes.forEach((node) => {
                        node.parentNode.replaceChild(buildQuirkFragment(node.nodeValue), node);
                    });
                }

                document.querySelectorAll(".paper").forEach(applyQuirks);

                /* ==========================================================
                 * REVEALS
                 * ========================================================== */

                const prefersReduce = window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches;

                const revealEls = document.querySelectorAll(".reveal");

                if (prefersReduce || !("IntersectionObserver" in window)) {
                    revealEls.forEach((el) => el.classList.add("visible"));
                } else {
                    const io = new IntersectionObserver(
                        (entries) => {
                            entries.forEach((entry) => {
                                if (!entry.isIntersecting) return;
                                entry.target.classList.add("visible");
                                io.unobserve(entry.target);
                            });
                        },
                        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
                    );

                    revealEls.forEach((el) => io.observe(el));
                }

                /* ==========================================================
                 * PAGE TRANSITION FALLBACK
                 * ========================================================== */

                const hasViewTransitions =
                typeof CSS !== "undefined" &&
                typeof CSS.supports === "function" &&
                CSS.supports("view-transition-name: none");

                if (!hasViewTransitions && !prefersReduce) {
                    document.querySelectorAll("a[href]").forEach((link) => {
                        const rawHref = link.getAttribute("href");

                        if (
                            !rawHref ||
                            rawHref.startsWith("#") ||
                            link.target === "_blank" ||
                            link.hasAttribute("download")
                        ) {
                            return;
                        }

                        let url;
                        try {
                            url = new URL(link.href, window.location.href);
                        } catch {
                            return;
                        }

                        if (url.origin !== window.location.origin) return;
                        if (!url.pathname.endsWith(".html")) return;
                        if (url.pathname === window.location.pathname && url.hash) return;

                        link.addEventListener("click", (event) => {
                            if (
                                event.defaultPrevented ||
                                event.button !== 0 ||
                                event.metaKey ||
                                event.ctrlKey ||
                                event.shiftKey ||
                                event.altKey
                            ) {
                                return;
                            }

                            event.preventDefault();
                            document.body.classList.add("leaving");

                            window.setTimeout(() => {
                                window.location.assign(url.href);
                            }, 240);
                        });
                    });
                }

                window.addEventListener("pageshow", () => {
                    document.body.classList.remove("leaving");
                });

                /* ==========================================================
                 * CONTACT FORM DEMO
                 * ========================================================== */

                const form = document.getElementById("contact-form");

                if (form) {
                    form.addEventListener("submit", (event) => {
                        event.preventDefault();

                        if (!form.checkValidity()) {
                            form.reportValidity();
                                          return;
                        }

                        const status = form.querySelector(".form-status");

                        if (status) {
                            status.textContent =
                            "Dispatch sealed. This is a demonstration — no message has been sent.";
                        status.classList.add("visible");
                        }

                        form.reset();
                    });
                }
})();

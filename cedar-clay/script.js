(function () {
  "use strict";

  /* ---------- Header scroll state + reading progress ---------- */

  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");

  const updateScrollUI = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);

    if (progressBar) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
  };

  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI);

  /* ---------- Mobile menu ---------- */

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileClose = document.querySelector(".mobile-close");
  const mobileLinks = document.querySelectorAll(".mobile-nav a, .mobile-menu .brand");

  const setMenu = (open, returnFocus = true) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.toggle("open", open);
    mobileMenu.toggleAttribute("inert", !open);
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);

    if (open) {
      const firstLink = mobileMenu.querySelector(".mobile-nav a");
      if (firstLink) {
        window.setTimeout(() => {
          if (mobileMenu.classList.contains("open")) firstLink.focus();
        }, 60);
      }
    } else if (returnFocus) {
      menuToggle.focus();
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMenu(!mobileMenu.classList.contains("open"));
    });

    if (mobileClose) {
      mobileClose.addEventListener("click", () => setMenu(false));
    }

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenu(false, false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("open")) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && mobileMenu.classList.contains("open")) {
        setMenu(false, false);
      }
    });
  }

  /* ---------- Active section in desktop nav ---------- */

  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const navSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-34% 0px -56% 0px", threshold: 0 }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  // Clear the nav highlight while reading the hero and approach above "Work".
  const workSection = document.getElementById("work");
  if (workSection && navLinks.length) {
    const clearNavBeforeWork = () => {
      if (window.scrollY < workSection.offsetTop - window.innerHeight * 0.45) {
        navLinks.forEach((link) => {
          link.classList.remove("is-active");
          link.removeAttribute("aria-current");
        });
      }
    };
    window.addEventListener("scroll", clearNavBeforeWork, { passive: true });
    clearNavBeforeWork();
  }

  /* ---------- Reveal on scroll ---------- */

  const revealElements = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Project dialog ---------- */

  const projects = {
    hillcrest: {
      title: "Hillcrest Residence",
      tags: "Courtyard & planting · 2024",
      location: "Rhinebeck, NY · Vine pergola & courtyard garden",
      image: "images/patio.webp",
      imageAlt:
        "A shaded stone-flagged courtyard under a vine-covered pergola, with a low stone fountain, olive trees, cypress and sculptural agaves.",
      description:
        "A sheltered courtyard had good bones but little invitation to linger. We let the gnarled olive trees anchor the space and trained a vine-clad timber pergola across the walk, then reset the ground in irregular local flagstone. A low stone fountain cools the air, while cypress, agaves, and drought-tolerant perennials make a garden that looks settled in every season.",
      scope: [
        "Stone courtyard & fountain",
        "Vine-clad timber pergola",
        "Olive & cypress planting",
        "Drought-tolerant borders",
      ],
    },
    meadow: {
      title: "Meadow House",
      tags: "Meadow & paths · 2023",
      location: "Millbrook, NY · Stone path & pollinator meadow",
      image: "images/meadow.webp",
      imageAlt:
        "A curving path of flat stepping stones through a flowering meadow of pink and purple blooms and soft grasses.",
      description:
        "A former hay field beside a modern barn house became a garden that changes every week. We set a curving run of flat stepping stones through the grass and seeded a low meadow of pink and purple wildflowers, soft grasses, and pollinator favourites. From late spring to autumn, the path draws you out into the field — and the whole meadow hums with bees and butterflies.",
      scope: [
        "Native meadow seeding",
        "Stepping-stone path",
        "Seasonal meadow cut",
        "Pollinator planting",
      ],
    },
    dusk: {
      title: "Dusk House",
      tags: "Terrace & lighting · 2025",
      location: "Hudson, NY · Pergola terrace & garden lighting",
      image: "images/fire.webp",
      imageAlt:
        "A timber-beamed, terracotta-tiled pergola over a rustic garden terrace with a table and chairs, looking onto a stone courtyard and fountain.",
      description:
        "A new house on a windy ridge needed a sheltered place to gather after sunset. We built a timber-beamed pergola with a terracotta-tiled roof over a stone terrace, then opened the view across a courtyard and fountain. Warm festoon lighting and low fixtures pick out the beams and planting as the sky turns blue — a room outdoors that works from lunch until late.",
      scope: [
        "Timber-beam pergola",
        "Terracotta roof tiles",
        "Stone courtyard terrace",
        "Festoon & low lighting",
      ],
    },
    gatehouse: {
      title: "The Gatehouse",
      tags: "Woodland garden · 2022",
      location: "Copake, NY · Woodland walk & shade garden",
      image: "images/woodland.webp",
      imageAlt:
        "A soft woodland path beneath a canopy of mature trees and a flowering pink rhododendron, leading toward a sunlit lawn.",
      description:
        "An old path at the edge of ten acres of woodland had almost disappeared into brambles. We cleared the way, kept the great canopy trees, and widened the walk into a soft woodland garden of rhododendrons, ferns, and shade perennials. Now the walk opens to a bright lawn at the far end — a quiet route that feels as though it has always been there.",
      scope: [
        "Woodland path restoration",
        "Rhododendron & fern drifts",
        "Canopy thinning",
        "Shade garden planting",
      ],
    },
  };

  const dialog = document.getElementById("project-dialog");
  const modalImage = document.getElementById("modal-image");
  const modalTags = document.getElementById("modal-tags");
  const modalTitle = document.getElementById("modal-title");
  const modalLocation = document.getElementById("modal-location");
  const modalDesc = document.getElementById("modal-desc");
  const modalScope = document.getElementById("modal-scope");
  const modalClose = dialog ? dialog.querySelector(".modal-close") : null;

  const openProject = (key) => {
    const project = projects[key];
    if (!dialog || !project) return;

    modalImage.src = project.image;
    modalImage.alt = project.imageAlt;
    modalTags.textContent = project.tags;
    modalTitle.textContent = project.title;
    modalLocation.textContent = project.location;
    modalDesc.textContent = project.description;
    modalScope.innerHTML = "";

    project.scope.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalScope.appendChild(li);
    });

    document.body.classList.add("modal-open");
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    const body = dialog.querySelector(".modal-body");
    if (body) body.scrollTop = 0;
  };

  const closeDialog = () => {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      document.body.classList.remove("modal-open");
    }
  };

  if (dialog) {
    document.querySelectorAll("[data-project]").forEach((button) => {
      button.addEventListener("click", () => openProject(button.dataset.project));
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeDialog);
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      modalImage.removeAttribute("src");
      modalImage.alt = "";
    });
  }

  /* ---------- Contact form ---------- */

  const contactForm = document.getElementById("contact-form");
  const formSuccess = document.getElementById("form-success");

  if (contactForm && formSuccess) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const fullName = String(formData.get("name") || "").trim();
      const firstName = fullName.split(/\s+/)[0] || "friend";

      formSuccess.textContent =
        "Thank you, " +
        firstName +
        ". Your message is noted — we’ll be in touch within two working days.";
      formSuccess.hidden = false;
      contactForm.reset();
    });
  }
})();

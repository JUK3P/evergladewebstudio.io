(function () {
  "use strict";

  /* ---------- Header scroll state ---------- */

  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------- Mobile menu ---------- */

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileClose = document.querySelector(".mobile-close");
  const mobileLinks = document.querySelectorAll(".mobile-nav a, .mobile-menu .brand");

  const setMenu = (open, returnFocus = true) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.toggle("open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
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
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Project dialog ---------- */

  const projects = {
    hillcrest: {
      title: "Hillcrest Residence",
      tags: "Design & build · 2024",
      location: "Rhinebeck, NY · Stone terrace & shade garden",
      image: "images/patio.webp",
      imageAlt:
        "A cedar pergola over a long outdoor dining table on a stone terrace, framed by stone raised beds with ferns, hostas, and white hydrangeas.",
      description:
        "A 1920s stone farmhouse had a broad lawn and little reason to go outside. We drew a looser kind of formal garden: a bluestone terrace under a cedar pergola, low stone walls to hold the slope, and deep perennial borders that soften the house and carry the view toward the orchard.",
      scope: ["Bluestone terrace", "Cedar pergola", "Stone raised beds", "Perennial borders"],
    },
    meadow: {
      title: "Meadow House",
      tags: "Meadow & paths · 2023",
      location: "Millbrook, NY · Pollinator meadow & stone path",
      image: "images/meadow.webp",
      imageAlt:
        "A stone stepping-stone path through a summer meadow of pink coneflower, yellow rudbeckia, and tall ornamental grasses, with a wooden bench beside it.",
      description:
        "A former hay field beside a modern barn house became a garden that changes every week. We mowed a single curving path through the grass, set it with local stone, and seeded a native meadow of coneflower, rudbeckia, yarrow, and little bluestem. From June to October, the whole field hums with pollinators.",
      scope: ["Native meadow seeding", "Stone stepping path", "Bench setting", "Seasonal meadow cut"],
    },
    dusk: {
      title: "Dusk House",
      tags: "Terrace & lighting · 2025",
      location: "Hudson, NY · Sunken terrace & fire garden",
      image: "images/fire.webp",
      imageAlt:
        "A sunken bluestone terrace at dusk with built-in cushioned seating, warm low lighting, and a round corten steel fire bowl.",
      description:
        "A new house on a windy ridge needed a sheltered place to gather after sunset. A sunken bluestone terrace with built-in seating wraps a corten fire bowl, while low lighting picks out grasses and tree trunks as the sky turns blue.",
      scope: ["Sunken bluestone terrace", "Built-in seating", "Corten fire bowl", "Warm landscape lighting"],
    },
    gatehouse: {
      title: "The Gatehouse",
      tags: "Woodland garden · 2022",
      location: "Copake, NY · Woodland walk & moss garden",
      image: "images/woodland.webp",
      imageAlt:
        "A mossy stone wall and flagstone path through a shaded woodland garden with ferns, hostas, and wildflowers, leading to an open iron gate.",
      description:
        "An old iron gate stood at the edge of ten acres of woodland. We cleared the brambles, reset a mossy stone path, and planted ferns, hostas, and woodland flowers in broad drifts so the walk feels ancient again.",
      scope: ["Woodland stone path", "Moss wall restoration", "Fern & hosta drifts", "Gate setting"],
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
    dialog.showModal();
    const body = dialog.querySelector(".modal-body");
    if (body) body.scrollTop = 0;
  };

  if (dialog) {
    document.querySelectorAll("[data-project]").forEach((button) => {
      button.addEventListener("click", () => openProject(button.dataset.project));
    });

    if (modalClose) {
      modalClose.addEventListener("click", () => dialog.close());
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      modalImage.src = "";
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

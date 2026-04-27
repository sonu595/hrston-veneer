const { collections, filters, projects } = window.siteData;

const collectionGrid = document.getElementById("collection-grid");
const spotlightTitle = document.getElementById("spotlight-title");
const spotlightDescription = document.getElementById("spotlight-description");
const spotlightSpecs = document.getElementById("spotlight-specs");
const spotlightImage = document.getElementById("spotlight-image");
const projectGrid = document.getElementById("project-grid");
const filterBar = document.getElementById("filter-bar");
const modal = document.getElementById("project-modal");
const modalImage = document.getElementById("modal-image");
const modalMeta = document.getElementById("modal-meta");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalDetails = document.getElementById("modal-details");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
const siteHeader = document.querySelector(".site-header");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const heroVisual = document.getElementById("hero-visual");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let activeFilter = "All";
let activeCollectionId = collections[0]?.id ?? "";
let revealObserver;

function getRevealDelay(index) {
  return `${index * 70}ms`;
}

function renderCollections() {
  collectionGrid.innerHTML = collections.map((collection, index) => `
    <article class="collection-card reveal ${collection.id === activeCollectionId ? "is-active" : ""}" style="--reveal-delay:${getRevealDelay(index)}">
      <button type="button" data-collection-id="${collection.id}">
        <div class="media-frame">
          <img src="${collection.image}" alt="${collection.name}">
        </div>
        <div class="collection-card-copy">
          <span class="collection-card-meta">${collection.tone}</span>
          <h3>${collection.name}</h3>
          <p>${collection.description}</p>
        </div>
      </button>
    </article>
  `).join("");

  observeReveals(collectionGrid);
}

function updateSpotlight() {
  const current = collections.find((item) => item.id === activeCollectionId) ?? collections[0];
  if (!current) {
    return;
  }

  spotlightTitle.textContent = current.name;
  spotlightDescription.textContent = current.description;
  spotlightImage.src = current.image;
  spotlightImage.alt = current.name;
  spotlightSpecs.innerHTML = current.specs.map((spec) => `<li>${spec}</li>`).join("");
}

function renderFilters() {
  filterBar.innerHTML = filters.map((filter) => `
    <button
      type="button"
      class="filter-button ${filter === activeFilter ? "is-active" : ""}"
      data-filter="${filter}"
    >
      ${filter}
    </button>
  `).join("");
}

function getVisibleProjects() {
  if (activeFilter === "All") {
    return projects;
  }

  return projects.filter((project) => project.category === activeFilter);
}

function renderProjects() {
  const visibleProjects = getVisibleProjects();
  projectGrid.innerHTML = visibleProjects.map((project, index) => `
    <article class="project-card reveal ${project.featured ? "is-featured" : ""}" style="--reveal-delay:${getRevealDelay(index)}">
      <button type="button" data-project-id="${project.id}">
        <div class="media-frame">
          <img src="${project.image}" alt="${project.title}">
        </div>
        <div class="project-card-copy">
          <span class="project-card-meta">${project.category} / ${project.location}</span>
          <h3>${project.title}</h3>
          <p>${project.description}</p>
          <span class="project-view">View project</span>
          <span class="project-chip">${project.material}</span>
        </div>
      </button>
    </article>
  `).join("");

  observeReveals(projectGrid);
}

function openModal(projectId) {
  const project = projects.find((item) => item.id === projectId);
  if (!project) {
    return;
  }

  modalImage.src = project.image;
  modalImage.alt = project.title;
  modalMeta.textContent = `${project.category} / ${project.location}`;
  modalTitle.textContent = project.title;
  modalDescription.textContent = project.description;
  modalDetails.innerHTML = project.details.map((detail) => `<li>${detail}</li>`).join("");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const duration = 1400;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    counter.textContent = Math.round(progress * target);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

function createRevealObserver() {
  const animatedCounters = new WeakSet();

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");

      if (entry.target.classList.contains("counter") && !animatedCounters.has(entry.target)) {
        animateCounter(entry.target);
        animatedCounters.add(entry.target);
      }

      const nestedCounter = entry.target.querySelector?.(".counter");
      if (nestedCounter && !animatedCounters.has(nestedCounter)) {
        animateCounter(nestedCounter);
        animatedCounters.add(nestedCounter);
      }

      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
}

function observeReveals(root = document) {
  if (!revealObserver) {
    createRevealObserver();
  }

  root.querySelectorAll(".reveal:not([data-reveal-bound])").forEach((element) => {
    element.dataset.revealBound = "true";
    revealObserver.observe(element);
  });
}

function handleCollectionClicks(event) {
  const button = event.target.closest("[data-collection-id]");
  if (!button) {
    return;
  }

  activeCollectionId = button.dataset.collectionId;
  renderCollections();
  updateSpotlight();
}

function handleFilterClicks(event) {
  const button = event.target.closest("[data-filter]");
  if (!button) {
    return;
  }

  activeFilter = button.dataset.filter;
  renderFilters();
  renderProjects();
}

function handleProjectClicks(event) {
  const button = event.target.closest("[data-project-id]");
  if (!button) {
    return;
  }

  openModal(button.dataset.projectId);
}

function setupNavigation() {
  menuToggle?.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileMenu?.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      mobileMenu.classList.remove("is-open");
      menuToggle?.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 16);
  });
}

function setupModal() {
  modal.addEventListener("click", (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeModal === "true") {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
}

function validateForm(formData) {
  const errors = {};
  const email = String(formData.get("email") || "").trim();

  if (!String(formData.get("name") || "").trim()) {
    errors.name = "Please enter your name.";
  }

  if (!email) {
    errors.email = "Please enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!String(formData.get("projectType") || "").trim()) {
    errors.projectType = "Please select a project type.";
  }

  if (String(formData.get("message") || "").trim().length < 12) {
    errors.message = "Please share a few more details about the project.";
  }

  return errors;
}

function updateFieldStates(errors) {
  const fields = contactForm.querySelectorAll("input, select, textarea");
  fields.forEach((field) => {
    field.classList.toggle("field-error", Boolean(errors[field.name]));
  });
}

function setupForm() {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const errors = validateForm(formData);
    updateFieldStates(errors);

    if (Object.keys(errors).length > 0) {
      formStatus.textContent = Object.values(errors)[0];
      formStatus.className = "form-status is-error";
      return;
    }

    formStatus.textContent = "Consultation request captured. We'll follow up with finish suggestions and next steps.";
    formStatus.className = "form-status is-success";
    contactForm.reset();
    updateFieldStates({});
  });
}

function setupAmbientPointer() {
  if (prefersReducedMotion || !window.matchMedia("(pointer: fine)").matches) {
    return;
  }

  window.addEventListener("pointermove", (event) => {
    document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
  });
}

function setupHeroParallax() {
  if (!heroVisual || prefersReducedMotion || !window.matchMedia("(pointer: fine)").matches) {
    return;
  }

  heroVisual.addEventListener("pointermove", (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const tiltX = (0.5 - y) * 3.2;
    const tiltY = (x - 0.5) * 4.2;

    heroVisual.style.setProperty("--tilt-x", `${tiltX}deg`);
    heroVisual.style.setProperty("--tilt-y", `${tiltY}deg`);
  });

  heroVisual.addEventListener("pointerleave", () => {
    heroVisual.style.setProperty("--tilt-x", "0deg");
    heroVisual.style.setProperty("--tilt-y", "0deg");
  });
}

function init() {
  renderCollections();
  updateSpotlight();
  renderFilters();
  renderProjects();
  setupNavigation();
  setupModal();
  setupForm();
  setupAmbientPointer();
  setupHeroParallax();
  observeReveals(document);

  collectionGrid.addEventListener("click", handleCollectionClicks);
  filterBar.addEventListener("click", handleFilterClicks);
  projectGrid.addEventListener("click", handleProjectClicks);
}

init();

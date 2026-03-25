const revealItems = document.querySelectorAll(".reveal");
const topbar = document.querySelector(".topbar");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = document.querySelectorAll(".primary-nav a");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxMeta = document.querySelector(".lightbox-meta");
const lightboxCaption = document.querySelector(".lightbox-caption");
const lightboxClose = document.querySelector(".lightbox-close");
const lightboxTriggers = document.querySelectorAll("[data-lightbox-trigger]");
const lightboxPrev = document.querySelector("[data-lightbox-prev]");
const lightboxNext = document.querySelector("[data-lightbox-next]");
let currentLightboxIndex = -1;

const currentPath = window.location.pathname.split("/").pop() || "index.html";
const normalisedPath = currentPath === "" ? "index.html" : currentPath;

navLinks.forEach((link) => {
  const linkPath = link.getAttribute("href");
  const isActive =
    (normalisedPath === "index.html" && linkPath === "index.html") ||
    (normalisedPath !== "index.html" && linkPath === normalisedPath);

  if (isActive) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  }

  link.addEventListener("click", () => {
    if (primaryNav?.classList.contains("is-open")) {
      primaryNav.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    }
  });
});

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const willOpen = !primaryNav.classList.contains("is-open");
    primaryNav.classList.toggle("is-open", willOpen);
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    document.body.classList.toggle("nav-open", willOpen);
  });
}

const updateTopbar = () => {
  if (!topbar) {
    return;
  }

  topbar.classList.toggle("is-scrolled", window.scrollY > 12);
};

updateTopbar();
window.addEventListener("scroll", updateTopbar, { passive: true });

if (window.matchMedia("(min-width: 861px)").matches && primaryNav) {
  primaryNav.classList.remove("is-open");
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 860 && primaryNav?.classList.contains("is-open")) {
    primaryNav.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -6% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const closeLightbox = () => {
  if (!lightbox) {
    return;
  }

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
};

const openLightbox = (button) => {
  if (!lightbox || !lightboxImage || !lightboxCaption) {
    return;
  }

  currentLightboxIndex = [...lightboxTriggers].indexOf(button);
  lightboxImage.src = button.dataset.image;
  lightboxImage.alt = button.dataset.alt;
  if (lightboxMeta) {
    const sequence = button.dataset.sequence ?? "";
    const group = button.dataset.group ?? "";
    lightboxMeta.textContent = [sequence, group].filter(Boolean).join(" / ");
  }
  lightboxCaption.textContent = button.dataset.caption;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
};

const stepLightbox = (direction) => {
  if (currentLightboxIndex === -1 || lightboxTriggers.length === 0) {
    return;
  }

  currentLightboxIndex =
    (currentLightboxIndex + direction + lightboxTriggers.length) % lightboxTriggers.length;
  openLightbox(lightboxTriggers[currentLightboxIndex]);
};

lightboxTriggers.forEach((button) => {
  button.addEventListener("click", () => openLightbox(button));
});

lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
lightboxNext?.addEventListener("click", () => stepLightbox(1));

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowLeft" && lightbox?.classList.contains("is-open")) {
    stepLightbox(-1);
  }

  if (event.key === "ArrowRight" && lightbox?.classList.contains("is-open")) {
    stepLightbox(1);
  }
});

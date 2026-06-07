const desktopMedia = window.matchMedia("(min-width: 992px)");
const reduceMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupMegaMenu() {
  const megaItem = document.querySelector(".mega-item");
  const megaToggle = document.querySelector(".mega-toggle");

  if (!megaItem || !megaToggle) {
    return;
  }

  const closeMega = () => {
    megaItem.classList.remove("is-open");
    megaToggle.setAttribute("aria-expanded", "false");
  };

  const openMega = () => {
    megaItem.classList.add("is-open");
    megaToggle.setAttribute("aria-expanded", "true");
  };

  megaToggle.addEventListener("click", (event) => {
    if (desktopMedia.matches) {
      return;
    }

    event.preventDefault();

    if (megaItem.classList.contains("is-open")) {
      closeMega();
      return;
    }

    openMega();
  });

  document.addEventListener("click", (event) => {
    if (!megaItem.contains(event.target)) {
      closeMega();
    }
  });

  desktopMedia.addEventListener("change", (event) => {
    if (event.matches) {
      closeMega();
    }
  });
}

function setupSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotionMedia.matches ? "auto" : "smooth",
        block: "start"
      });

      history.pushState(null, "", targetId);

      const navMenu = document.querySelector("#main-nav-menu");
      if (navMenu && navMenu.classList.contains("show") && window.bootstrap?.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
      }
    });
  });
}

function setupCarousel() {
  const carousel = document.querySelector("[data-carousel]");

  if (!carousel) {
    return;
  }

  const track = carousel.querySelector("[data-carousel-track]");
  const slides = [...carousel.querySelectorAll("[data-slide]")];
  const dots = [...carousel.querySelectorAll("[data-carousel-dot]")];
  const prevButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");

  if (!track || slides.length === 0) {
    return;
  }

  let currentIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));

  if (currentIndex < 0) {
    currentIndex = 0;
  }

  const moveToSlide = (index) => {
    const targetSlide = slides[index];

    if (!targetSlide) {
      return;
    }

    track.style.transform = `translateX(-${targetSlide.offsetLeft}px)`;
  };

  const render = (index) => {
    moveToSlide(index);

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === index;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.tabIndex = isActive ? 0 : -1;
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });

    currentIndex = index;
  };

  prevButton?.addEventListener("click", () => {
    const nextIndex = (currentIndex - 1 + slides.length) % slides.length;
    render(nextIndex);
  });

  nextButton?.addEventListener("click", () => {
    const nextIndex = (currentIndex + 1) % slides.length;
    render(nextIndex);
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => render(index));
  });

  render(currentIndex);

  window.addEventListener("resize", () => {
    render(currentIndex);
  });
}

function setupEnquiryForm() {
  const form = document.querySelector("[data-enquiry-form]");
  const success = document.querySelector("[data-enquiry-success]");

  if (!form || !success) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({
      behavior: reduceMotionMedia.matches ? "auto" : "smooth",
      block: "nearest"
    });
  });
}

function setupReducedMotionVideo() {
  const heroVideo = document.querySelector(".hero-video");

  if (!heroVideo) {
    return;
  }

  const syncVideo = () => {
    if (reduceMotionMedia.matches) {
      heroVideo.pause();
      return;
    }

    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  };

  syncVideo();
  reduceMotionMedia.addEventListener("change", syncVideo);
}

function initPage() {
  setupMegaMenu();
  setupSmoothAnchors();
  setupCarousel();
  setupEnquiryForm();
  setupReducedMotionVideo();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPage, { once: true });
} else {
  initPage();
}

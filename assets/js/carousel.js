/**
 * Campus Hero Carousel controller for index.html
 * - Auto-advances every 3 seconds with smooth CSS transitions
 * - Pauses on user toggle, pointer hover, keyboard focus, hidden tab, or reduced-motion
 * - Supports Prev/Next buttons, slide dots, keyboard arrows, and touch swipe
 */
(() => {
  const carousel = document.querySelector(".campus-carousel");

if (carousel) {
  const slides = Array.from(carousel.querySelectorAll(".campus-slide"));
  const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
  const prevBtn = carousel.querySelector("[data-carousel-prev]");
  const nextBtn = carousel.querySelector("[data-carousel-next]");
  const toggleBtn = carousel.querySelector("[data-carousel-toggle]");
  const statusEl = carousel.querySelector(".carousel-status");

  const AUTOPLAY_MS = 3000;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let current = 0;
  let timerId = null;
  let pausedByUser = false;
  let pointerInside = false;
  let focusInside = false;

  const isPaused = () =>
    pausedByUser ||
    pointerInside ||
    focusInside ||
    document.hidden ||
    reducedMotionQuery.matches;

  const updateToggleButton = () => {
    if (!toggleBtn) return;
    const paused = pausedByUser || reducedMotionQuery.matches;
    toggleBtn.dataset.state = paused ? "paused" : "playing";
    toggleBtn.setAttribute(
      "aria-label",
      paused ? "Play automatic slideshow" : "Pause automatic slideshow"
    );
    const labelEl = toggleBtn.querySelector(".toggle-label");
    if (labelEl) {
      labelEl.textContent = paused ? "Play" : "Pause";
    }
  };

  const syncPlayState = () => {
    window.clearTimeout(timerId);
    timerId = null;

    const paused = isPaused();
    carousel.classList.toggle("is-paused", paused);

    if (!paused && slides.length > 1) {
      timerId = window.setTimeout(() => {
        goTo(current + 1, false);
      }, AUTOPLAY_MS);
    }
  };

  const restartDotProgress = () => {
    dots.forEach((dot) => {
      dot.classList.remove("is-progress");
    });
    const activeDot = dots[current];
    if (activeDot && !isPaused()) {
      // Force reflow so the 3s progress bar restarts cleanly on slide change
      void activeDot.offsetWidth;
      activeDot.classList.add("is-progress");
    }
  };

  const goTo = (index, announce = false) => {
    if (!slides.length) return;
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
      slide.inert = !active;
    });

    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    if (announce && statusEl) {
      const title = slides[current].querySelector(".campus-slide-title")?.textContent?.trim();
      statusEl.textContent = title
        ? `Slide ${current + 1} of ${slides.length}: ${title}`
        : `Slide ${current + 1} of ${slides.length}`;
    }

    restartDotProgress();
    syncPlayState();
  };

  // Initialize slide states cleanly
  slides.forEach((slide, i) => {
    const active = i === 0;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", active ? "false" : "true");
    slide.inert = !active;
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goTo(current - 1, true));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => goTo(current + 1, true));
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => goTo(i, true));
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      pausedByUser = !pausedByUser;
      updateToggleButton();
      restartDotProgress();
      syncPlayState();
    });
  }

  carousel.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      pointerInside = true;
      syncPlayState();
    }
  });

  carousel.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      pointerInside = false;
      restartDotProgress();
      syncPlayState();
    }
  });

  carousel.addEventListener("focusin", () => {
    focusInside = true;
    syncPlayState();
  });

  carousel.addEventListener("focusout", (e) => {
    if (!carousel.contains(e.relatedTarget)) {
      focusInside = false;
      restartDotProgress();
      syncPlayState();
    }
  });

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current - 1, true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current + 1, true);
    }
  });

  // Touch swipe support for phones and tablets
  let touchStartX = 0;
  let touchStartY = 0;

  carousel.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  carousel.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? current + 1 : current - 1, true);
      }
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    restartDotProgress();
    syncPlayState();
  });

  reducedMotionQuery.addEventListener("change", () => {
    updateToggleButton();
    restartDotProgress();
    syncPlayState();
  });

  updateToggleButton();
  restartDotProgress();
  syncPlayState();
}
})();

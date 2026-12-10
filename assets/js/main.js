/**
 * Tagore Institute of Art and Education Private ITI
 * main.js — Shared Navigation Dropdowns, Mobile Drawer, Form Validation,
 *           Gallery Filter & Lightbox, and Notice Board Search/Filter
 */

/* =====================================================================
   1. Navigation Dropdowns & Mobile Drawer
   ===================================================================== */
(() => {
  const nav = document.querySelector(".site-nav");
  const menuBtn = document.querySelector(".menu-button");
  const dropItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));
  const canHover = () =>
    window.matchMedia("(hover: hover)").matches && window.innerWidth > 1120;

  let pinnedItem = null;
  let leaveTimer = null;

  const setOpenState = (item, open) => {
    const btn = item.querySelector(".nav-drop-btn");
    const menu = item.querySelector(".dropdown-menu");
    if (btn) btn.setAttribute("aria-expanded", String(open));
    if (menu) menu.hidden = !open;
    if (!open) {
      delete item.dataset.hoverPreview;
      if (pinnedItem === item) pinnedItem = null;
    }
  };

  const closeAllDropdowns = (exceptItem = null) => {
    dropItems.forEach((item) => {
      if (item !== exceptItem) setOpenState(item, false);
    });
  };

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
      const next = !isOpen;
      menuBtn.setAttribute("aria-expanded", String(next));
      nav.classList.toggle("is-open", next);
      if (!next) closeAllDropdowns();
    });
  }

  dropItems.forEach((item) => {
    const btn = item.querySelector(".nav-drop-btn");
    const menu = item.querySelector(".dropdown-menu");
    if (!btn || !menu) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      window.clearTimeout(leaveTimer);

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      // If opened via hover preview, clicking pins it open instead of closing it
      if (isExpanded && item.dataset.hoverPreview === "true") {
        delete item.dataset.hoverPreview;
        pinnedItem = item;
        return;
      }

      const willOpen = !isExpanded;
      closeAllDropdowns(item);
      setOpenState(item, willOpen);
      pinnedItem = willOpen ? item : null;
    });

    item.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !canHover()) return;
      window.clearTimeout(leaveTimer);
      if (pinnedItem && pinnedItem !== item) {
        pinnedItem = null;
      }
      closeAllDropdowns(item);
      if (pinnedItem !== item) {
        item.dataset.hoverPreview = "true";
      }
      setOpenState(item, true);
    });

    item.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse" || !canHover()) return;
      if (pinnedItem === item) return;
      window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        if (pinnedItem !== item) setOpenState(item, false);
      }, 120);
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeAllDropdowns();
        if (menuBtn && nav && nav.classList.contains("is-open")) {
          menuBtn.setAttribute("aria-expanded", "false");
          nav.classList.remove("is-open");
        }
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".site-nav")) {
      closeAllDropdowns();
    }
    if (
      nav &&
      menuBtn &&
      nav.classList.contains("is-open") &&
      !e.target.closest(".site-header")
    ) {
      menuBtn.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const openBtn = document.querySelector('.nav-drop-btn[aria-expanded="true"]');
      closeAllDropdowns();
      if (openBtn) openBtn.focus();
      if (nav && menuBtn && nav.classList.contains("is-open")) {
        menuBtn.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        menuBtn.focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1120 && nav && menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      closeAllDropdowns();
    }
  });
})();

/* =====================================================================
   2. Accessible Client-Side Form Validation (Admissions & Contact)
   ===================================================================== */
(() => {
  const forms = document.querySelectorAll("form[data-validate]");
  if (!forms.length) return;

  const getErrorEl = (field) => {
    let err = field.querySelector(".field-error");
    if (!err) {
      err = document.createElement("span");
      err.className = "field-error";
      err.setAttribute("role", "alert");
      field.appendChild(err);
    }
    return err;
  };

  const validateInput = (input) => {
    const field = input.closest(".field");
    if (!field) return true;
    const errEl = getErrorEl(field);
    const val = input.value.trim();
    let msg = "";

    if (input.hasAttribute("required") && !val) {
      msg = "This field is required.";
    } else if (input.type === "tel" && val) {
      const digits = val.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) {
        msg = "Please enter a valid 10-digit mobile number.";
      }
    } else if (input.type === "email" && val) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!emailOk) {
        msg = "Please enter a valid email address.";
      }
    } else if (input.dataset.validateMarks !== undefined && val) {
      const num = parseFloat(val.replace("%", "").trim());
      if (Number.isNaN(num) || num < 20 || num > 100) {
        msg = "Enter a valid Class 10th percentage (20% – 100%).";
      }
    }

    input.setAttribute("aria-invalid", msg ? "true" : "false");
    field.classList.toggle("has-error", Boolean(msg));
    errEl.textContent = msg;
    return !msg;
  };

  forms.forEach((form) => {
    form.setAttribute("novalidate", "");
    const inputs = Array.from(form.querySelectorAll("input, select, textarea"));

    inputs.forEach((input) => {
      input.addEventListener("blur", () => validateInput(input));
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          validateInput(input);
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let firstInvalid = null;
      let allValid = true;

      inputs.forEach((input) => {
        const ok = validateInput(input);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!allValid && firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const notice = form.closest(".form-card")?.querySelector(".submit-notice");
      if (notice) {
        notice.hidden = false;
        notice.classList.add("is-visible");
        notice.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      form.reset();
      inputs.forEach((input) => {
        input.removeAttribute("aria-invalid");
        input.closest(".field")?.classList.remove("has-error");
      });
    });
  });
})();

/* =====================================================================
   3. Photo Gallery Category Filters & Lightbox (pages/gallery.html)
   ===================================================================== */
(() => {
  const galleryRoot = document.querySelector("[data-gallery]");
  if (!galleryRoot) return;

  const filterBtns = Array.from(galleryRoot.querySelectorAll("[data-filter]"));
  const items = Array.from(galleryRoot.querySelectorAll(".gallery-item"));
  const emptyMsg = galleryRoot.querySelector(".gallery-empty");
  const lightbox = document.getElementById("gallery-lightbox");

  let activeFilter = "all";
  let visibleItems = [...items];
  let currentIndex = 0;

  const applyFilter = (category) => {
    activeFilter = category;
    visibleItems = [];

    items.forEach((item) => {
      const itemCat = item.dataset.category || "";
      const match = category === "all" || itemCat === category;
      item.hidden = !match;
      if (match) visibleItems.push(item);
    });

    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleItems.length > 0;
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter || "all"));
  });

  if (lightbox) {
    const lbImg = lightbox.querySelector(".lightbox-img");
    const lbTitle = lightbox.querySelector(".lightbox-title");
    const lbMeta = lightbox.querySelector(".lightbox-meta");
    const lbCount = lightbox.querySelector(".lightbox-count");
    const closeBtn = lightbox.querySelector("[data-lightbox-close]");
    const prevBtn = lightbox.querySelector("[data-lightbox-prev]");
    const nextBtn = lightbox.querySelector("[data-lightbox-next]");

    const renderLightbox = (index) => {
      if (!visibleItems.length) return;
      currentIndex = (index + visibleItems.length) % visibleItems.length;
      const item = visibleItems[currentIndex];
      const img = item.querySelector("img");
      const title = item.dataset.title || img?.alt || "Campus Photograph";
      const catLabel = item.dataset.categoryLabel || item.dataset.category || "Campus";

      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle) lbTitle.textContent = title;
      if (lbMeta) lbMeta.textContent = catLabel;
      if (lbCount) lbCount.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
    };

    items.forEach((item) => {
      const trigger = item.querySelector(".gallery-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const idx = visibleItems.indexOf(item);
        renderLightbox(idx >= 0 ? idx : 0);
        if (typeof lightbox.showModal === "function") {
          lightbox.showModal();
        } else {
          lightbox.setAttribute("open", "");
        }
      });
    });

    const closeModal = () => {
      if (typeof lightbox.close === "function") {
        lightbox.close();
      } else {
        lightbox.removeAttribute("open");
      }
    };

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (prevBtn) prevBtn.addEventListener("click", () => renderLightbox(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderLightbox(currentIndex + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeModal();
    });

    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        renderLightbox(currentIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        renderLightbox(currentIndex + 1);
      }
    });
  }

  applyFilter("all");
})();

/* =====================================================================
   4. Notices Search, Category Filter & Circular Viewer (pages/notices.html)
   ===================================================================== */
(() => {
  const board = document.querySelector("[data-notices-board]");
  if (!board) return;

  const searchInput = board.querySelector("[data-notice-search]");
  const catBtns = Array.from(board.querySelectorAll("[data-notice-filter]"));
  const cards = Array.from(board.querySelectorAll(".notice-card"));
  const emptyState = board.querySelector(".notices-empty");
  const countEl = board.querySelector("[data-notices-count]");
  const modal = document.getElementById("notice-modal");

  let selectedCat = "all";
  let query = "";

  const updateNotices = () => {
    let visibleCount = 0;
    const q = query.trim().toLowerCase();

    cards.forEach((card) => {
      const cat = card.dataset.category || "";
      const text = card.textContent.toLowerCase();
      const catMatch = selectedCat === "all" || cat === selectedCat;
      const textMatch = !q || text.includes(q);
      const show = catMatch && textMatch;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyState) emptyState.hidden = visibleCount > 0;
    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${cards.length} notices`;
    }
  };

  catBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCat = btn.dataset.noticeFilter || "all";
      catBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      updateNotices();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      query = searchInput.value;
      updateNotices();
    });
  }

  if (modal) {
    const mTitle = modal.querySelector("[data-modal-title]");
    const mMeta = modal.querySelector("[data-modal-meta]");
    const mBody = modal.querySelector("[data-modal-body]");
    const mClose = modal.querySelector("[data-modal-close]");
    const mPrint = modal.querySelector("[data-modal-print]");

    board.querySelectorAll("[data-open-notice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".notice-card");
        if (!card) return;
        if (mTitle) mTitle.textContent = card.querySelector("h3")?.textContent || "Notice";
        if (mMeta) {
          const cat = card.querySelector(".badge")?.textContent || "";
          const dt = card.querySelector(".notice-date")?.textContent || "";
          mMeta.textContent = `${cat} · ${dt}`;
        }
        if (mBody) {
          mBody.textContent =
            card.dataset.fullText ||
            card.querySelector(".notice-desc")?.textContent ||
            "";
        }
        if (typeof modal.showModal === "function") modal.showModal();
      });
    });

    if (mClose) mClose.addEventListener("click", () => modal.close());
    if (mPrint) mPrint.addEventListener("click", () => window.print());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
  }

  updateNotices();
})();

/* =====================================================================
   5. Top Announcement Marquee Pause/Play Control
   ===================================================================== */
(() => {
  const topBar = document.querySelector(".top-bar");
  const toggleBtn = document.querySelector("[data-marquee-toggle]");
  if (!topBar || !toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const paused = topBar.classList.toggle("is-paused");
    toggleBtn.textContent = paused ? "Play" : "Pause";
    toggleBtn.setAttribute(
      "aria-label",
      paused ? "Play announcement ticker" : "Pause announcement ticker"
    );
  });
})();

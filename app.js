/* ==========================================================================
   Portfolio — Amelys Neveu
   Scroll choreography, chameleon themes, mobile burger drawer & side timeline
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  // 1. Scroll reveals
  const revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach((el) => {
    const delay = el.getAttribute("data-delay");
    if (delay) {
      el.style.setProperty("--reveal-delay", `${delay}ms`);
    }
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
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
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // 2. Chameleon theme switching + active section sync (header, drawer, timeline)
  const themeSections = Array.from(document.querySelectorAll("[data-theme][data-label]"));
  const statusEl = document.getElementById("section-status");
  const sideRail = document.getElementById("side-rail");
  const sideRailScrubber = document.getElementById("side-rail-scrubber");
  const sideRailFill = document.getElementById("side-rail-fill");
  const sideRailCode = document.getElementById("side-rail-code");
  const sideRailBubble = document.getElementById("side-rail-bubble");
  const drawerProjectLinks = Array.from(document.querySelectorAll(".drawer-project-link[data-section-ref]"));
  const timelineNodeLinks = Array.from(document.querySelectorAll(".timeline-node[data-section-ref]"));

  const SECTION_CODES = {
    top: { code: "00", timelineRef: "top" },
    apropos: { code: "CV", timelineRef: "apropos" },
    sommaire: { code: "00", timelineRef: "apropos" },
    "projet-01": { code: "01", timelineRef: "projet-01" },
    "projet-02": { code: "02", timelineRef: "projet-02" },
    "projet-03": { code: "03", timelineRef: "projet-03" },
    "projet-04": { code: "04", timelineRef: "projet-04" },
    "projet-05": { code: "05", timelineRef: "projet-05" },
    "projet-06": { code: "06", timelineRef: "projet-06" },
    "projet-07": { code: "07", timelineRef: "projet-07" },
    "projet-08": { code: "08", timelineRef: "projet-08" },
    contact: { code: "Fin", timelineRef: "contact" }
  };

  let activeSectionId = "";

  function applySectionTheme(section) {
    if (!section) return;
    const theme = section.getAttribute("data-theme") || "light";
    const label = section.getAttribute("data-label") || "Portfolio";
    const id = section.id || "top";

    if (document.body.getAttribute("data-theme") !== theme) {
      document.body.setAttribute("data-theme", theme);
    }
    if (statusEl && statusEl.textContent !== label) {
      statusEl.textContent = label;
    }
    if (sideRailBubble && sideRailBubble.textContent !== label) {
      sideRailBubble.textContent = label;
    }

    if (activeSectionId !== id) {
      activeSectionId = id;
      const meta = SECTION_CODES[id] || { code: "00", timelineRef: "top" };

      if (sideRailCode) {
        sideRailCode.textContent = meta.code;
      }

      drawerProjectLinks.forEach((link) => {
        link.classList.toggle("is-current", link.getAttribute("data-section-ref") === id);
      });

      timelineNodeLinks.forEach((node) => {
        node.classList.toggle("is-current", node.getAttribute("data-section-ref") === meta.timelineRef);
      });
    }
  }

  function updateActiveThemeOnScroll() {
    const anchorY = window.innerHeight * 0.42;
    let current = themeSections[0];
    for (const sec of themeSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= anchorY) {
        current = sec;
      } else {
        break;
      }
    }
    applySectionTheme(current);
  }

  // 3. Mobile Burger Sommaire Drawer
  const burgerBtn = document.getElementById("burger-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerLinks = document.querySelectorAll("[data-drawer-link]");

  function isDrawerOpen() {
    return Boolean(mobileDrawer && mobileDrawer.classList.contains("is-open"));
  }

  function openDrawer() {
    if (!mobileDrawer || !burgerBtn) return;
    closeTimeline();
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    burgerBtn.setAttribute("aria-expanded", "true");
    burgerBtn.setAttribute("aria-label", "Fermer le sommaire");
    document.body.classList.add("drawer-locked");
  }

  function closeDrawer() {
    if (!mobileDrawer || !burgerBtn) return;
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    burgerBtn.setAttribute("aria-expanded", "false");
    burgerBtn.setAttribute("aria-label", "Ouvrir le sommaire");
    document.body.classList.remove("drawer-locked");
  }

  if (burgerBtn) {
    burgerBtn.addEventListener("click", () => {
      if (isDrawerOpen()) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });
  }

  drawerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeDrawer();
    });
  });

  // 4. Mobile Side Scrollbar (fast scrub) & Expandable Interactive Timeline
  const sideRailBackdrop = document.getElementById("side-rail-backdrop");
  const sideRailTimeline = document.getElementById("side-rail-timeline");
  const sideRailClose = document.getElementById("side-rail-close");
  const timelineRailList = document.getElementById("timeline-rail-list");
  let awakeTimer = null;

  function wakeSideRail() {
    if (!sideRail) return;
    sideRail.classList.add("is-awake");
    if (awakeTimer) window.clearTimeout(awakeTimer);
    awakeTimer = window.setTimeout(() => {
      if (!sideRail.classList.contains("is-dragging")) {
        sideRail.classList.remove("is-awake");
      }
    }, 1500);
  }

  function isTimelineOpen() {
    return Boolean(sideRail && sideRail.classList.contains("is-expanded"));
  }

  function openTimeline() {
    if (!sideRail || !sideRailTimeline || !sideRailScrubber) return;
    closeDrawer();
    sideRail.classList.add("is-expanded");
    sideRailTimeline.setAttribute("aria-hidden", "false");
    sideRailScrubber.setAttribute("aria-expanded", "true");
    if (sideRailBackdrop) sideRailBackdrop.classList.add("is-open");
  }

  function closeTimeline() {
    if (!sideRail || !sideRailTimeline || !sideRailScrubber) return;
    sideRail.classList.remove("is-expanded");
    sideRailTimeline.setAttribute("aria-hidden", "true");
    sideRailScrubber.setAttribute("aria-expanded", "false");
    if (sideRailBackdrop) sideRailBackdrop.classList.remove("is-open");
  }

  function updateSideRailThumb(progress) {
    if (!sideRail || !sideRailScrubber) return;
    const railH = sideRailScrubber.clientHeight || 0;
    const thumbH = 34;
    const maxTravel = Math.max(0, railH - thumbH);
    const thumbY = progress * maxTravel;
    sideRail.style.setProperty("--thumb-y", `${thumbY.toFixed(1)}px`);
    if (sideRailFill) {
      sideRailFill.style.transform = `scaleY(${progress.toFixed(4)})`;
    }
  }

  if (sideRailScrubber && sideRail) {
    let pointerActive = false;
    let startClientY = 0;
    let dragged = false;

    function scrubToClientY(clientY) {
      const rect = sideRailScrubber.getBoundingClientRect();
      const thumbH = 34;
      const usableH = Math.max(1, rect.height - thumbH);
      const ratio = Math.max(0, Math.min(1, (clientY - rect.top - thumbH / 2) / usableH));
      const docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: ratio * docHeight, behavior: "instant" });
      updateSideRailThumb(ratio);
      updateActiveThemeOnScroll();
    }

    sideRailScrubber.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      pointerActive = true;
      dragged = false;
      startClientY = e.clientY;
      wakeSideRail();
      if (sideRailScrubber.setPointerCapture) {
        try {
          sideRailScrubber.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
      }
    });

    sideRailScrubber.addEventListener("pointermove", (e) => {
      if (!pointerActive) return;
      if (!dragged && Math.abs(e.clientY - startClientY) > 7) {
        dragged = true;
        sideRail.classList.add("is-dragging");
      }
      if (dragged) {
        e.preventDefault();
        scrubToClientY(e.clientY);
      }
    });

    function finishScrub(e) {
      if (!pointerActive) return;
      pointerActive = false;
      sideRail.classList.remove("is-dragging");
      if (sideRailScrubber.releasePointerCapture && e && e.pointerId !== undefined) {
        try {
          sideRailScrubber.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore release errors
        }
      }
      if (!dragged) {
        openTimeline();
      } else {
        wakeSideRail();
      }
    }

    sideRailScrubber.addEventListener("pointerup", finishScrub);
    sideRailScrubber.addEventListener("pointercancel", () => {
      pointerActive = false;
      dragged = false;
      sideRail.classList.remove("is-dragging");
    });

    sideRailScrubber.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (isTimelineOpen()) {
          closeTimeline();
        } else {
          openTimeline();
        }
      }
    });
  }

  // Interactive scrubbing + tap inside the expanded Timeline
  if (timelineRailList && timelineNodeLinks.length > 0) {
    let listPointerActive = false;
    let listStartY = 0;
    let listDragged = false;
    let lastScrubRef = "";

    function scrollSectionByIndex(idx, instant) {
      const clampedIdx = Math.max(0, Math.min(timelineNodeLinks.length - 1, idx));
      const link = timelineNodeLinks[clampedIdx];
      const refId = link.getAttribute("data-section-ref");
      if (!refId || (instant && refId === lastScrubRef)) return;
      lastScrubRef = refId;
      const targetEl = document.getElementById(refId);
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, y - 48), behavior: instant ? "instant" : "smooth" });
      }
    }

    timelineRailList.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      listPointerActive = true;
      listDragged = false;
      lastScrubRef = "";
      listStartY = e.clientY;
    });

    timelineRailList.addEventListener("pointermove", (e) => {
      if (!listPointerActive) return;
      if (!listDragged && Math.abs(e.clientY - listStartY) > 9) {
        listDragged = true;
        if (timelineRailList.setPointerCapture) {
          try {
            timelineRailList.setPointerCapture(e.pointerId);
          } catch {
            // Ignore
          }
        }
      }
      if (listDragged) {
        e.preventDefault();
        const rect = timelineRailList.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / Math.max(1, rect.height)));
        const idx = Math.floor(ratio * timelineNodeLinks.length);
        scrollSectionByIndex(idx, true);
      }
    });

    function endTimelineListGesture() {
      if (!listPointerActive) return;
      const wasDragged = listDragged;
      listPointerActive = false;
      listDragged = false;
      if (wasDragged) {
        window.setTimeout(closeTimeline, 160);
      }
    }

    timelineRailList.addEventListener("pointerup", endTimelineListGesture);
    timelineRailList.addEventListener("pointercancel", () => {
      listPointerActive = false;
      listDragged = false;
    });

    timelineNodeLinks.forEach((node) => {
      node.addEventListener("click", (e) => {
        if (listDragged) {
          e.preventDefault();
          return;
        }
        closeTimeline();
      });
    });
  }

  if (sideRailClose) sideRailClose.addEventListener("click", closeTimeline);
  if (sideRailBackdrop) sideRailBackdrop.addEventListener("click", closeTimeline);

  // 5. Scroll progress bar, side rail sync & subtle parallax via rAF
  const progressBar = document.getElementById("scroll-progress");
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  let ticking = false;

  function onScrollFrame() {
    ticking = false;

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    updateSideRailThumb(progress);
    updateActiveThemeOnScroll();

    if (!prefersReducedMotion) {
      const vh = window.innerHeight;
      for (const el of parallaxEls) {
        const speed = parseFloat(el.getAttribute("data-parallax") || "0.04");
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-28, Math.min(28, centerOffset * -speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      wakeSideRail();
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 980) {
        closeDrawer();
        closeTimeline();
      }
      onScrollFrame();
    },
    { passive: true }
  );

  onScrollFrame();

  // 6. Sommaire floating cursor preview (desktop fine pointer only)
  const previewBox = document.getElementById("cursor-preview");
  const previewImg = document.getElementById("cursor-preview-img");
  const previewLinks = document.querySelectorAll("[data-preview]");

  if (hasFinePointer && !prefersReducedMotion && previewBox && previewImg) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isPreviewVisible = false;
    let rafId = null;

    function animatePreview() {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      previewBox.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) rotate(-2deg)`;
      if (isPreviewVisible) {
        rafId = window.requestAnimationFrame(animatePreview);
      } else {
        rafId = null;
      }
    }

    previewLinks.forEach((link) => {
      link.addEventListener("mouseenter", (e) => {
        const src = link.getAttribute("data-preview");
        if (src && previewImg.getAttribute("src") !== src) {
          previewImg.setAttribute("src", src);
        }
        targetX = e.clientX + 24;
        targetY = e.clientY - 90;
        currentX = targetX;
        currentY = targetY;
        isPreviewVisible = true;
        previewBox.classList.add("is-active");
        if (!rafId) rafId = window.requestAnimationFrame(animatePreview);
      });

      link.addEventListener("mousemove", (e) => {
        targetX = Math.min(window.innerWidth - 280, e.clientX + 24);
        targetY = Math.max(80, Math.min(window.innerHeight - 210, e.clientY - 90));
      });

      link.addEventListener("mouseleave", () => {
        isPreviewVisible = false;
        previewBox.classList.remove("is-active");
      });
    });
  }

  // 7. Subtle 3D tilt on featured cards/posters (desktop fine pointer only)
  if (hasFinePointer && !prefersReducedMotion) {
    const tiltEls = document.querySelectorAll("[data-tilt]");
    tiltEls.forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = (x * 7).toFixed(2);
        const rotX = (-y * 7).toFixed(2);
        el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.015)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // 8. Accessible Lightbox modal
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  const triggers = Array.from(document.querySelectorAll("[data-lightbox]"));

  let activeIndex = -1;
  let lastTrigger = null;

  function renderLightbox(index) {
    if (!triggers.length) return;
    activeIndex = (index + triggers.length) % triggers.length;
    const item = triggers[activeIndex];
    const src = item.getAttribute("data-lightbox") || "";
    const caption = item.getAttribute("data-caption") || "";
    const imgEl = item.querySelector("img");

    lbImg.setAttribute("src", src);
    lbImg.setAttribute("alt", imgEl ? imgEl.getAttribute("alt") || caption : caption);
    lbCaption.textContent = caption;
    lbCounter.textContent = `${activeIndex + 1} / ${triggers.length}`;
  }

  function openLightbox(index, triggerEl) {
    lastTrigger = triggerEl;
    renderLightbox(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  triggers.forEach((btn, idx) => {
    btn.addEventListener("click", () => openLightbox(idx, btn));
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => renderLightbox(activeIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => renderLightbox(activeIndex + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox-stage")) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && lightbox.classList.contains("is-open")) {
        closeLightbox();
        return;
      }
      if (isDrawerOpen()) {
        closeDrawer();
        return;
      }
      if (isTimelineOpen()) {
        closeTimeline();
      }
      return;
    }

    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "ArrowLeft") renderLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") renderLightbox(activeIndex + 1);
  });

  // 9. Copy email button
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    const defaultLabel = copyBtn.textContent.trim();
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "amelysnev@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copié !";
        window.setTimeout(() => {
          copyBtn.textContent = defaultLabel;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
})();

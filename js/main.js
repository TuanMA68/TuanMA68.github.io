(function () {
  const config = window.PORTFOLIO_CONFIG || {};

  const state = {
    allProjects: [],
    filteredProjects: [],
    activeCategory: "All",
    activeClient: "All",
    showAllInAllTab: false,
    lightboxItems: [],
    lightboxIndex: -1,
    heroPaused: false
  };

  // DOM refs
  const header = document.getElementById("site-header");
  const heroReel = document.getElementById("hero-reel");
  const heroToggleBtn = document.getElementById("hero-toggle-btn");
  const heroToggleIcon = document.getElementById("hero-toggle-icon");
  const heroVideos = Array.from(document.querySelectorAll(".hero-reel-video"));
  const heroPanels = Array.from(document.querySelectorAll(".hero-reel-panel"));
  const marqueeEl = document.getElementById("client-marquee");
  const categoryFiltersEl = document.getElementById("category-filters");
  const clientFiltersEl = document.getElementById("client-filters");
  const gridEl = document.getElementById("work-grid");
  const toggleAllBtn = document.getElementById("toggle-all-btn");
  const statProjects = document.getElementById("stat-projects");
  const statClients = document.getElementById("stat-clients");
  const syncStatus = document.getElementById("sync-status");

  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  const lightbox = document.getElementById("lightbox");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxStage = document.getElementById("lightbox-stage");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxDriveLink = document.getElementById("lightbox-drive-link");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  document.getElementById("current-year").textContent = new Date().getFullYear();

  // Update Google Drive Archive links to new root folder
  if (config.driveFolderUrl) {
    document.querySelectorAll('a[href*="drive.google.com/drive/folders/"]').forEach((a) => {
      a.href = config.driveFolderUrl;
    });
  }

  /* ------------------------------------------------------------------------
     1. Header Scroll State & Active Nav Highlight
     ------------------------------------------------------------------------ */
  const lowerDock = document.getElementById("lower-dock");
  const lowerSheet = document.getElementById("lower-sections-sheet");
  const lowerSheetHandle = document.getElementById("lower-sheet-handle");
  const capabilitiesSec = document.getElementById("capabilities");

  function isMobileSheetMode() {
    return window.matchMedia && window.matchMedia("(max-width: 767px)").matches;
  }

  function updateHeaderState() {
    if (!heroReel || !header) return;
    const threshold = Math.max(120, heroReel.offsetHeight - 88);
    const sheetOpen = Boolean(lowerSheet && lowerSheet.classList.contains("is-open"));
    if (window.scrollY > threshold || sheetOpen) {
      header.classList.add("nav-solid");
    } else {
      header.classList.remove("nav-solid");
    }

    if (lowerDock && capabilitiesSec) {
      const aboveWork = window.scrollY < threshold * 0.5;
      if (isMobileSheetMode()) {
        lowerDock.classList.toggle("is-hidden", aboveWork || sheetOpen);
      } else {
        const capTop = capabilitiesSec.getBoundingClientRect().top;
        const inLower = capTop <= window.innerHeight - 40;
        lowerDock.classList.toggle("is-hidden", inLower || aboveWork);
      }
    }
  }

  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  const navLinks = Array.from(document.querySelectorAll("#desktop-nav .nav-link"));
  const observedSections = ["work", "capabilities", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.section === id);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  observedSections.forEach((sec) => sectionObserver.observe(sec));

  /* ------------------------------------------------------------------------
     2. Mobile Menu Toggle
     ------------------------------------------------------------------------ */
  function setMobileMenu(open) {
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.textContent = open ? "Close" : "Menu";
    if (open) {
      header.classList.add("nav-solid");
    } else {
      updateHeaderState();
    }
  }

  mobileToggle.addEventListener("click", () => {
    setMobileMenu(!mobileMenu.classList.contains("is-open"));
  });

  mobileMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMobileMenu(false));
  });

  /* ------------------------------------------------------------------------
     3. Dual Hero Autoplay Reels & Lightbox Launch
     ------------------------------------------------------------------------ */
  function playHeroVideo(video) {
    if (!video || state.heroPaused) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    if (!video.paused && video.readyState >= 2) return;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  function isHeroInViewport() {
    if (!heroReel) return false;
    const rect = heroReel.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }

  function tryPlayAllHeroVideos() {
    if (state.heroPaused || !isHeroInViewport()) return;
    heroVideos.forEach((v) => playHeroVideo(v));
  }

  function ensureHeroAutoplay() {
    heroVideos.forEach((video) => {
      playHeroVideo(video);
      video.addEventListener("loadedmetadata", () => playHeroVideo(video));
      video.addEventListener("loadeddata", () => playHeroVideo(video));
      video.addEventListener("canplay", () => playHeroVideo(video));
      video.addEventListener("canplaythrough", () => playHeroVideo(video));
    });
    // Staggered retries for mobile Safari when buffers arrive shortly after load
    setTimeout(tryPlayAllHeroVideos, 350);
    setTimeout(tryPlayAllHeroVideos, 1100);
    setTimeout(tryPlayAllHeroVideos, 2200);
  }
  ensureHeroAutoplay();

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tryPlayAllHeroVideos();
  });
  window.addEventListener("pageshow", tryPlayAllHeroVideos);

  // Keep touch unlock listener active until all 3 hero videos are actually playing
  function unlockMobileAutoplay() {
    if (state.heroPaused) return;
    if (isHeroInViewport()) {
      heroVideos.forEach((v) => playHeroVideo(v));
      const allPlaying = heroVideos.every((v) => !v.paused && v.readyState >= 2);
      if (allPlaying) {
        window.removeEventListener("touchstart", unlockMobileAutoplay);
        window.removeEventListener("touchend", unlockMobileAutoplay);
        window.removeEventListener("pointerdown", unlockMobileAutoplay);
      }
    }
  }
  window.addEventListener("touchstart", unlockMobileAutoplay, { passive: true });
  window.addEventListener("touchend", unlockMobileAutoplay, { passive: true });
  window.addEventListener("pointerdown", unlockMobileAutoplay, { passive: true });

  function setHeroPaused(paused) {
    state.heroPaused = paused;
    heroVideos.forEach((v) => {
      if (paused) v.pause();
      else playHeroVideo(v);
    });
    heroToggleIcon.innerHTML = paused
      ? '<polygon points="7,5 20,12 7,19" />'
      : '<rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" />';
  }

  if (heroToggleBtn) {
    heroToggleBtn.addEventListener("click", () => setHeroPaused(!state.heroPaused));
  }

  // Pause hero videos automatically when scrolled out of view to free CPU & bandwidth
  if (heroReel && heroVideos.length > 0) {
    const heroVisibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (state.heroPaused) return;
          heroVideos.forEach((v) => {
            if (entry.isIntersecting) {
              playHeroVideo(v);
            } else {
              v.pause();
            }
          });
        });
      },
      { threshold: 0.05 }
    );
    heroVisibilityObserver.observe(heroReel);
  }

  // 2 Draggable Split Dividers for the 3 Hero Reels (with progressive edge resistance)
  const heroDivider1 = document.getElementById("hero-divider-1");
  const heroDivider2 = document.getElementById("hero-divider-2");
  const heroPanelEls = [
    document.getElementById("hero-panel-0"),
    document.getElementById("hero-panel-1"),
    document.getElementById("hero-panel-2")
  ];

  // Live reel IDs mapped by category (auto-updated whenever Drive direct videos change)
  const activeHeroReelIds = {
    Animation: (config.heroReels && config.heroReels[0] && config.heroReels[0].fileId) || "",
    Motion: (config.heroReels && config.heroReels[1] && config.heroReels[1].fileId) || "",
    Tools: (config.heroReels && config.heroReels[2] && config.heroReels[2].fileId) || ""
  };

  let split1 = 33.33;
  let split2 = 66.67;
  let activeDividerIndex = 0; // 1 or 2
  let suppressNextPanelClick = false;

  function applyThreeWaySplit(s1, s2) {
    split1 = Math.min(76, Math.max(12, s1));
    split2 = Math.min(88, Math.max(split1 + 12, s2));

    heroReel.style.setProperty("--split-1", `${split1.toFixed(2)}%`);
    heroReel.style.setProperty("--split-2", `${split2.toFixed(2)}%`);

    if (heroDivider1) heroDivider1.setAttribute("aria-valuenow", String(Math.round(split1)));
    if (heroDivider2) heroDivider2.setAttribute("aria-valuenow", String(Math.round(split2)));

    const widths = [split1, split2 - split1, 100 - split2];
    heroPanelEls.forEach((el, idx) => {
      if (el) el.classList.toggle("is-narrow", widths[idx] < 19);
    });
  }

  // Smooth asymptotic resistance near boundaries
  function resistRange(raw, softMin, softMax, hardMin, hardMax) {
    if (raw >= softMin && raw <= softMax) return raw;
    if (raw > softMax) {
      const excess = raw - softMax;
      const maxExtra = Math.max(1, hardMax - softMax);
      return softMax + (maxExtra * excess) / (excess + maxExtra * 1.15);
    }
    const excess = softMin - raw;
    const maxExtra = Math.max(1, softMin - hardMin);
    return softMin - (maxExtra * excess) / (excess + maxExtra * 1.15);
  }

  function bindDivider(dividerEl, index) {
    if (!dividerEl || !heroReel) return;

    const updateFromClientX = (clientX) => {
      const rect = heroReel.getBoundingClientRect();
      if (!rect.width) return;
      const rawPct = ((clientX - rect.left) / rect.width) * 100;

      if (index === 1) {
        const hardMin = 12;
        const hardMax = split2 - 12;
        const softMin = Math.min(hardMax, 20);
        const softMax = Math.max(softMin, hardMax - 8);
        applyThreeWaySplit(resistRange(rawPct, softMin, softMax, hardMin, hardMax), split2);
      } else {
        const hardMin = split1 + 12;
        const hardMax = 88;
        const softMin = Math.min(hardMax, hardMin + 8);
        const softMax = Math.max(softMin, 80);
        applyThreeWaySplit(split1, resistRange(rawPct, softMin, softMax, hardMin, hardMax));
      }
    };

    dividerEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activeDividerIndex = index;
      suppressNextPanelClick = true;
      heroReel.classList.add("is-dragging");
      dividerEl.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    dividerEl.addEventListener("pointermove", (e) => {
      if (activeDividerIndex !== index) return;
      updateFromClientX(e.clientX);
    });

    const endDrag = (e) => {
      if (activeDividerIndex !== index) return;
      activeDividerIndex = 0;
      heroReel.classList.remove("is-dragging");
      if (e && dividerEl.hasPointerCapture(e.pointerId)) {
        dividerEl.releasePointerCapture(e.pointerId);
      }
      setTimeout(() => {
        suppressNextPanelClick = false;
      }, 60);
    };

    dividerEl.addEventListener("pointerup", endDrag);
    dividerEl.addEventListener("pointercancel", endDrag);
    dividerEl.addEventListener("dblclick", () => applyThreeWaySplit(33.33, 66.67));

    dividerEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (index === 1) applyThreeWaySplit(split1 - 4, split2);
        else applyThreeWaySplit(split1, split2 - 4);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (index === 1) applyThreeWaySplit(split1 + 4, split2);
        else applyThreeWaySplit(split1, split2 + 4);
      } else if (e.key === "Home" || e.key === "Enter") {
        e.preventDefault();
        applyThreeWaySplit(33.33, 66.67);
      }
    });
  }

  bindDivider(heroDivider1, 1);
  bindDivider(heroDivider2, 2);

  // Dynamically update any Hero Reel panel if the user replaced the direct video
  // inside Animation/, Motion/, or Tools/ on Google Drive!
  function syncHeroReelsFromDrive(reels) {
    if (!Array.isArray(reels) || reels.length === 0) return;

    reels.forEach((reel) => {
      const cat = reel.category; // "Animation", "Motion", or "Tools"
      const panel = heroPanelEls.find((el) => el && el.dataset.reelCategory === cat);
      if (!panel) return;

      const prevId = activeHeroReelIds[cat];
      activeHeroReelIds[cat] = reel.id;

      const video = panel.querySelector(".hero-reel-video");
      if (video && prevId !== reel.id) {
        video.poster = reel.thumbnailUrl;
        video.src = reel.reelVideoUrl;
        video.load();
        if (!state.heroPaused) {
          video.play().catch(() => {});
        }
      }
    });
  }

  heroPanels.forEach((panel) => {
    const cat = panel.dataset.reelCategory;
    const goToReel = () => {
      if (suppressNextPanelClick) return;
      const fid = activeHeroReelIds[cat];
      if (fid) {
        window.location.href = `project.html?id=${encodeURIComponent(fid)}`;
      }
    };
    panel.addEventListener("click", goToReel);
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goToReel();
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );

  function observeReveals(root = document) {
    root.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
  }
  observeReveals();

  /* ------------------------------------------------------------------------
     5. Marquee, Category Tabs & Client Filters
     ------------------------------------------------------------------------ */
  function getUniqueClients(projects) {
    const seen = new Set();
    const list = [];
    projects.forEach((p) => {
      if (!seen.has(p.client)) {
        seen.add(p.client);
        list.push(p.client);
      }
    });
    return list;
  }

  function getLeadProjectForClient(clientName) {
    const matches = state.allProjects.filter((p) => p.client === clientName);
    if (matches.length === 0) return null;
    return matches.find((p) => p.featured) || matches[0];
  }

  function navigateToUrl(url, openNewTab) {
    if (!url) return;
    if (url.startsWith("#")) {
      const target = document.querySelector(url);
      if (target) target.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (openNewTab) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = url;
    }
  }

  function bindCardNavigation(el, url) {
    el.addEventListener("click", (e) => {
      navigateToUrl(url, e.ctrlKey || e.metaKey || e.shiftKey);
    });
    el.addEventListener("auxclick", (e) => {
      if (e.button === 1) {
        e.preventDefault();
        navigateToUrl(url, true);
      }
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        navigateToUrl(url, e.ctrlKey || e.metaKey);
      }
    });
  }

  function renderMarquee(clients) {
    const baseItems = clients.length > 0 ? clients : ["Animation", "Motion"];
    const repeated = [];
    while (repeated.length < 12) {
      repeated.push(...baseItems);
    }

    const groupHtml = repeated
      .map((name) => {
        const lead = getLeadProjectForClient(name);
        const target = lead ? `project.html?id=${encodeURIComponent(lead.id)}` : "#work";
        return `<span role="link" tabindex="0" data-href="${escapeAttr(target)}" class="marquee-item">${escapeHtml(name)}</span>`;
      })
      .join("");

    marqueeEl.innerHTML = `
      <div class="marquee-group">${groupHtml}</div>
      <div class="marquee-group" aria-hidden="true">${groupHtml}</div>
    `;
  }

  if (marqueeEl) {
    marqueeEl.addEventListener("click", (e) => {
      const item = e.target.closest(".marquee-item[data-href]");
      if (!item) return;
      navigateToUrl(item.dataset.href, e.ctrlKey || e.metaKey || e.shiftKey);
    });
    marqueeEl.addEventListener("auxclick", (e) => {
      if (e.button !== 1) return;
      const item = e.target.closest(".marquee-item[data-href]");
      if (!item) return;
      e.preventDefault();
      navigateToUrl(item.dataset.href, true);
    });
    marqueeEl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const item = e.target.closest(".marquee-item[data-href]");
      if (!item) return;
      e.preventDefault();
      navigateToUrl(item.dataset.href, e.ctrlKey || e.metaKey);
    });
  }

  function renderCategoryFilters() {
    const categories = ["All", "Animation", "Motion", "Tools"];
    categoryFiltersEl.innerHTML = categories
      .map((cat) => {
        const active = cat === state.activeCategory ? "is-active" : "";
        const label = cat === "All" && window.SiteI18n ? window.SiteI18n.t("work.all") : cat;
        return `<button type="button" class="category-btn ${active}" role="tab" aria-selected="${cat === state.activeCategory}" data-category="${escapeAttr(cat)}">${escapeHtml(label)}</button>`;
      })
      .join("");

    categoryFiltersEl.querySelectorAll(".category-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.category;
        state.activeClient = "All";
        state.showAllInAllTab = false;
        renderCategoryFilters();
        renderClientFilters();
        renderWorkGrid();
      });
    });
  }

  function getCategoryScopedProjects() {
    if (state.activeCategory === "All") return state.allProjects;
    return state.allProjects.filter((p) => p.category === state.activeCategory);
  }

  function renderClientFilters() {
    const scoped = getCategoryScopedProjects();
    const clients = getUniqueClients(scoped);
    const tabs = ["All", ...clients];

    clientFiltersEl.innerHTML = tabs
      .map((client) => {
        const active = client === state.activeClient ? "is-active" : "";
        const label = client === "All" && window.SiteI18n ? window.SiteI18n.t("work.all") : client;
        return `<button type="button" class="filter-btn ${active}" role="tab" aria-selected="${client === state.activeClient}" data-client="${escapeAttr(client)}">${escapeHtml(label)}</button>`;
      })
      .join("");

    clientFiltersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeClient = btn.dataset.client;
        state.showAllInAllTab = false;
        renderClientFilters();
        renderWorkGrid();
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Progressive Top-to-Bottom 2-Column Grid + Hover-to-Load-and-Play
     ------------------------------------------------------------------------ */
  const INITIAL_COUNT = 6; // 3 rows initially so user can scroll smoothly to Contact
  const LOAD_MORE_STEP = 2; // +1 row at a time so the lower section stays within easy reach
  let renderedCount = 0;
  let lastWheelLoadTs = 0;

  function getVisibleProjects() {
    const scoped = getCategoryScopedProjects();
    return state.activeClient !== "All"
      ? scoped.filter((p) => p.client === state.activeClient)
      : scoped;
  }

  function updateToggleAllBtn() {
    if (!toggleAllBtn) return;
    const total = state.filteredProjects.length;
    if (total <= INITIAL_COUNT) {
      toggleAllBtn.hidden = true;
      return;
    }
    toggleAllBtn.hidden = false;
    toggleAllBtn.textContent =
      renderedCount >= total
        ? t("work.showFewer")
        : t("work.viewAll", { n: total });
  }

  const isTouchDevice = Boolean(
    (window.matchMedia && window.matchMedia("(hover: none)").matches) ||
      window.__IS_MOBILE_CLIENT__
  );

  const mobileVisibleCards = new Map();
  let activeMobileCards = new Set();

  function preloadAdjacentMobileCards(activeCard) {
    if (!isTouchDevice || !activeCard || !gridEl) return;
    const allCards = Array.from(gridEl.querySelectorAll(".project-card"));
    const idx = allCards.indexOf(activeCard);
    if (idx === -1) return;
    [idx + 1, idx + 2, idx - 1].forEach((neighborIdx) => {
      const card = allCards[neighborIdx];
      if (card && card._previewCtrl && typeof card._previewCtrl.preload === "function") {
        card._previewCtrl.preload();
      }
    });
  }

  function syncMobileAutoplayCards() {
    if (!isTouchDevice) return;
    const viewportMid = window.innerHeight * 0.5;
    const candidates = [];

    mobileVisibleCards.forEach((ratio, cardEl) => {
      if (ratio < 0.25 || !document.body.contains(cardEl)) return;
      const rect = cardEl.getBoundingClientRect();
      const cardMid = rect.top + rect.height * 0.5;
      candidates.push({ cardEl, dist: Math.abs(cardMid - viewportMid) });
    });

    candidates.sort((a, b) => a.dist - b.dist);
    // Play the 1 card closest to the center of the phone screen and preload the next 2 ahead
    const nextActive = new Set(candidates.slice(0, 1).map((c) => c.cardEl));

    activeMobileCards.forEach((cardEl) => {
      if (!nextActive.has(cardEl) && cardEl._previewCtrl) {
        cardEl._previewCtrl.stop();
      }
    });
    nextActive.forEach((cardEl) => {
      if (cardEl._previewCtrl) {
        cardEl._previewCtrl.start();
      }
      preloadAdjacentMobileCards(cardEl);
    });
    activeMobileCards = nextActive;
  }

  const mobileCardObserver = isTouchDevice
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
              mobileVisibleCards.set(entry.target, entry.intersectionRatio);
            } else {
              mobileVisibleCards.delete(entry.target);
            }
          });
          syncMobileAutoplayCards();
        },
        { threshold: [0, 0.25, 0.55], rootMargin: "-5% 0px -5% 0px" }
      )
    : null;

  if (isTouchDevice) {
    let scrollSyncTimer = null;
    window.addEventListener(
      "scroll",
      () => {
        if (scrollSyncTimer) return;
        scrollSyncTimer = setTimeout(() => {
          scrollSyncTimer = null;
          syncMobileAutoplayCards();
        }, 60);
      },
      { passive: true }
    );
    window.addEventListener("touchstart", () => syncMobileAutoplayCards(), { once: true, passive: true });
  }

  function attachHoverVideoPreview(cardEl, project) {
    const mediaBox = cardEl.querySelector(".card-media");
    if (!mediaBox) return;

    let videoEl = null;
    let gifImgEl = null;

    function ensurePreviewMedia() {
      if (project.kind === "gif") {
        if (!gifImgEl) {
          gifImgEl = document.createElement("img");
          gifImgEl.className = "card-hover-gif";
          gifImgEl.alt = "";
          gifImgEl.referrerPolicy = "no-referrer";
          gifImgEl.addEventListener("load", () => {
            if (mediaBox.classList.contains("is-hovering")) {
              mediaBox.classList.add("is-preview-playing");
            }
          });
          gifImgEl.addEventListener("error", () => {
            mediaBox.classList.add("is-preview-error");
          });
          gifImgEl.src = project.gifUrl;
          mediaBox.appendChild(gifImgEl);
        }
        return;
      }

      if (!videoEl) {
        const isLocalPreview = project.hoverPreviewUrl && project.hoverPreviewUrl.startsWith("assets/");
        videoEl = document.createElement("video");
        videoEl.className = "card-hover-video";
        videoEl.muted = true;
        videoEl.defaultMuted = true;
        videoEl.loop = true;
        videoEl.playsInline = true;
        videoEl.setAttribute("muted", "");
        videoEl.setAttribute("playsinline", "");
        videoEl.setAttribute("webkit-playsinline", "");
        videoEl.preload = isLocalPreview ? "auto" : "metadata";
        videoEl.src = isLocalPreview ? project.hoverPreviewUrl : `${project.hoverPreviewUrl}#t=0,5`;

        const applyVideoRatio = () => {
          if (videoEl.videoWidth && videoEl.videoHeight) {
            mediaBox.style.setProperty("--media-ratio", `${videoEl.videoWidth} / ${videoEl.videoHeight}`);
            if (videoEl.videoWidth / videoEl.videoHeight < 1.25) {
              mediaBox.classList.add("is-portrait");
            }
          }
        };
        const markPlaying = () => {
          applyVideoRatio();
          if (mediaBox.classList.contains("is-hovering")) {
            mediaBox.classList.add("is-preview-playing");
          }
        };
        videoEl.addEventListener("loadedmetadata", applyVideoRatio);
        videoEl.addEventListener("playing", markPlaying);
        videoEl.addEventListener("timeupdate", () => {
          if (videoEl.currentTime >= 5) {
            videoEl.currentTime = 0;
            if (mediaBox.classList.contains("is-hovering")) {
              const p = videoEl.play();
              if (p && typeof p.catch === "function") p.catch(() => {});
            }
          }
        });
        videoEl.addEventListener("error", () => {
          mediaBox.classList.remove("is-preview-playing");
          mediaBox.classList.add("is-preview-error");
        });
        mediaBox.appendChild(videoEl);
        if (isLocalPreview) videoEl.load();
      }
    }

    function startPreview() {
      mediaBox.classList.remove("is-preview-error");
      mediaBox.classList.add("is-hovering");

      ensurePreviewMedia();

      if (project.kind === "gif") {
        if (gifImgEl && gifImgEl.complete && gifImgEl.naturalWidth > 0) {
          mediaBox.classList.add("is-preview-playing");
        }
        return;
      }

      if (videoEl && videoEl.readyState >= 2) {
        mediaBox.classList.add("is-preview-playing");
      }
      if (videoEl) {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }
    }

    function stopPreview() {
      mediaBox.classList.remove("is-hovering", "is-preview-playing", "is-preview-error");
      if (videoEl) {
        videoEl.pause();
      }
    }

    cardEl._previewCtrl = { start: startPreview, stop: stopPreview, preload: ensurePreviewMedia };

    if (isTouchDevice && mobileCardObserver) {
      mobileCardObserver.observe(cardEl);
    } else {
      cardEl.addEventListener("mouseenter", startPreview);
      cardEl.addEventListener("mouseleave", stopPreview);
    }
  }

  function createCardElement(project, index) {
    const link = document.createElement("article");
    link.className = "project-card reveal";
    link.setAttribute("role", "link");
    link.tabIndex = 0;
    link.setAttribute("aria-label", `Open ${project.client}: ${project.projectName}`);

    const targetUrl = `project.html?id=${encodeURIComponent(project.id)}`;
    const isGifClass = project.kind === "gif" ? "is-gif" : "";
    const badgeText = project.kind === "gif" ? "GIF · LOOP" : project.category;
    const priorityAttr = index < 2 ? 'fetchpriority="high"' : "";

    link.innerHTML = `
      <div class="card-header">
        <h3 class="card-title text-h3">
          <span class="card-client">${escapeHtml(project.client)}:</span> ${escapeHtml(project.projectName)}
        </h3>
        <p class="card-desc text-body">${escapeHtml(project.description)}</p>
      </div>
      <div class="card-media ${isGifClass}">
        <span class="preview-arm" aria-hidden="true"></span>
        <img
          class="card-thumb"
          src="${escapeAttr(project.thumbnailUrl)}"
          alt="${escapeAttr(`${project.client} — ${project.projectName}`)}"
          loading="${index < 4 ? "eager" : "lazy"}"
          decoding="async"
          ${priorityAttr}
          referrerpolicy="no-referrer"
        />
        <span class="preview-veil" aria-hidden="true"></span>
        <span class="card-play-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="8,5 20,12 8,19" />
          </svg>
        </span>
        <span class="card-badge">${escapeHtml(badgeText)}</span>
      </div>
    `;

    const imgEl = link.querySelector(".card-thumb");
    const mediaBox = link.querySelector(".card-media");
    if (imgEl) {
      const markLoaded = () => {
        if (mediaBox && imgEl.naturalWidth && imgEl.naturalHeight) {
          mediaBox.style.setProperty("--media-ratio", `${imgEl.naturalWidth} / ${imgEl.naturalHeight}`);
          if (imgEl.naturalWidth / imgEl.naturalHeight < 1.25) {
            mediaBox.classList.add("is-portrait");
          }
        }
        imgEl.classList.add("is-loaded");
      };
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        markLoaded();
      } else {
        imgEl.addEventListener("load", markLoaded);
      }

      let triedFallback = false;
      imgEl.addEventListener("error", () => {
        if (!triedFallback && project.thumbnailFallbackUrl) {
          triedFallback = true;
          setTimeout(() => {
            imgEl.src = project.thumbnailFallbackUrl;
          }, 300);
        } else {
          imgEl.style.opacity = "0";
        }
      });
    }

    attachHoverVideoPreview(link, project);
    bindCardNavigation(link, targetUrl);
    return link;
  }

  function appendNextBatch(batchLimit = LOAD_MORE_STEP, animateSlide = false) {
    const projects = state.filteredProjects;
    if (renderedCount >= projects.length) {
      updateToggleAllBtn();
      return;
    }

    const end = Math.min(renderedCount + batchLimit, projects.length);
    const drawersToOpen = [];

    for (let i = renderedCount; i < end; i += 2) {
      const row = document.createElement("div");
      row.className = "work-row";
      row.dataset.lead = "even";

      const cardA = createCardElement(projects[i], i);
      if (animateSlide) cardA.classList.add("is-visible");
      row.appendChild(cardA);

      if (i + 1 < end) {
        const cardB = createCardElement(projects[i + 1], i + 1);
        if (animateSlide) cardB.classList.add("is-visible");
        row.appendChild(cardB);
      }

      if (animateSlide) {
        const drawer = document.createElement("div");
        drawer.className = "work-row-drawer";
        drawer.appendChild(row);
        gridEl.appendChild(drawer);
        drawersToOpen.push(drawer);
      } else {
        gridEl.appendChild(row);
      }
    }

    renderedCount = end;

    if (drawersToOpen.length > 0) {
      drawersToOpen.forEach((drawer) => {
        const targetH = drawer.scrollHeight;
        drawer.style.maxHeight = "0px";
        // eslint-disable-next-line no-unused-expressions
        drawer.offsetHeight;
        requestAnimationFrame(() => {
          drawer.style.maxHeight = `${targetH}px`;
          drawer.classList.add("is-open");
        });
        const onDone = (ev) => {
          if (ev.propertyName !== "max-height") return;
          drawer.classList.add("is-settled");
          drawer.removeEventListener("transitionend", onDone);
        };
        drawer.addEventListener("transitionend", onDone);
      });
    } else {
      observeReveals(gridEl);
    }

    updateToggleAllBtn();
  }

  function renderWorkGrid() {
    const projects = getVisibleProjects();
    state.filteredProjects = projects;
    renderedCount = 0;
    mobileVisibleCards.clear();
    activeMobileCards.clear();
    gridEl.innerHTML = "";

    // Render initial 6 cards (3 rows) immediately without slide animation
    appendNextBatch(INITIAL_COUNT, false);

    // Preload the first 2 work videos on mobile right away so scrolling down starts playing instantly
    if (isTouchDevice) {
      setTimeout(() => {
        const firstCards = gridEl.querySelectorAll(".project-card");
        for (let i = 0; i < Math.min(2, firstCards.length); i += 1) {
          if (firstCards[i]._previewCtrl && typeof firstCards[i]._previewCtrl.preload === "function") {
            firstCards[i]._previewCtrl.preload();
          }
        }
      }, 250);
    }
  }

  // Desktop: load +1 row when cursor is over #work-grid, near its bottom, and scrolling down
  gridEl.addEventListener(
    "wheel",
    (e) => {
      if (e.deltaY <= 25) return;
      if (renderedCount >= state.filteredProjects.length) return;

      const now = Date.now();
      if (now - lastWheelLoadTs < 650) return;

      const rect = gridEl.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 60 && rect.bottom >= 180) {
        lastWheelLoadTs = now;
        appendNextBatch(LOAD_MORE_STEP, true);
      }
    },
    { passive: true }
  );

  // Mobile: continuously load +2 projects smoothly ONLY when scrolling DOWN through #work-grid
  let suppressMobileAutoLoadUntil = 0;
  let lastMobileScrollY = window.scrollY;

  function maybeLoadMoreOnMobile() {
    const currentScrollY = window.scrollY;
    const isScrollingDown = currentScrollY > lastMobileScrollY + 4;
    lastMobileScrollY = currentScrollY;

    if (!isTouchDevice || !isScrollingDown) return;
    if (lowerSheet && lowerSheet.classList.contains("is-open")) return;
    if (Date.now() < suppressMobileAutoLoadUntil) return;
    if (renderedCount >= state.filteredProjects.length) return;

    const now = Date.now();
    if (now - lastWheelLoadTs < 520) return;

    const rect = gridEl.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom <= window.innerHeight + 480 && rect.bottom > 0) {
      lastWheelLoadTs = now;
      const prevCount = renderedCount;
      appendNextBatch(2, true);

      // Preload the newly added cards so scrolling into them plays immediately
      const allCards = gridEl.querySelectorAll(".project-card");
      for (let i = prevCount; i < Math.min(prevCount + 2, allCards.length); i += 1) {
        if (allCards[i]._previewCtrl && typeof allCards[i]._previewCtrl.preload === "function") {
          allCards[i]._previewCtrl.preload();
        }
      }
    }
  }

  if (isTouchDevice) {
    window.addEventListener("scroll", maybeLoadMoreOnMobile, { passive: true });
  }

  // Mobile Bottom Sheet Overlay: slides UP over Work without moving Work underneath
  function openLowerSheet(targetSelector) {
    if (!lowerSheet || !isMobileSheetMode()) return;
    lowerSheet.classList.remove("is-dragging");
    lowerSheet.style.transform = "";
    lowerSheet.classList.add("is-open");
    document.body.style.overflow = "hidden";
    updateHeaderState();

    if (targetSelector) {
      const target = lowerSheet.querySelector(targetSelector);
      if (target) {
        requestAnimationFrame(() => {
          lowerSheet.scrollTo({ top: Math.max(0, target.offsetTop - 24), behavior: "smooth" });
        });
      }
    } else {
      lowerSheet.scrollTop = 0;
    }
  }

  function closeLowerSheet() {
    if (!lowerSheet) return;
    lowerSheet.classList.remove("is-dragging", "is-open");
    lowerSheet.style.transform = "";
    document.body.style.overflow = "";
    suppressMobileAutoLoadUntil = Date.now() + 800;
    updateHeaderState();
  }

  if (lowerDock) {
    let dockTouchStartY = null;
    let dockDeltaUp = 0;

    lowerDock.addEventListener(
      "touchstart",
      (e) => {
        if (!isMobileSheetMode() || !lowerSheet) return;
        if (e.touches && e.touches.length === 1) {
          dockTouchStartY = e.touches[0].clientY;
          dockDeltaUp = 0;
        }
      },
      { passive: true }
    );

    lowerDock.addEventListener(
      "touchmove",
      (e) => {
        if (!isMobileSheetMode() || !lowerSheet || dockTouchStartY === null) return;
        if (!e.touches || e.touches.length !== 1) return;
        dockDeltaUp = Math.max(0, dockTouchStartY - e.touches[0].clientY);
        if (dockDeltaUp > 4) {
          lowerSheet.classList.add("is-dragging");
          const sheetH = lowerSheet.offsetHeight || window.innerHeight;
          const offset = Math.max(0, sheetH - dockDeltaUp);
          lowerSheet.style.transform = `translateY(${offset}px)`;
        }
      },
      { passive: true }
    );

    const finishDockDrag = () => {
      if (!isMobileSheetMode() || !lowerSheet || dockTouchStartY === null) return;
      const moved = dockDeltaUp;
      dockTouchStartY = null;
      dockDeltaUp = 0;
      if (moved <= 4) return; // Let the click handler handle clean taps
      if (moved >= 32) {
        openLowerSheet();
      } else {
        closeLowerSheet();
      }
    };

    lowerDock.addEventListener("touchend", finishDockDrag, { passive: true });
    lowerDock.addEventListener("touchcancel", finishDockDrag, { passive: true });

    lowerDock.addEventListener("click", (e) => {
      const anchor = e.target.closest("a[href]");
      if (isMobileSheetMode()) {
        if (anchor) {
          const href = anchor.getAttribute("href") || "";
          if (href.startsWith("#")) {
            e.preventDefault();
            openLowerSheet(href);
          }
          // External links like "Email me" open normally
          return;
        }
        // Tapped anywhere else on the bottom dock bar -> open overlay sheet
        openLowerSheet();
        return;
      }

      if (anchor) {
        const href = anchor.getAttribute("href") || "";
        if (href.startsWith("#")) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  }

  // Swipe DOWN from top of #lower-sections-sheet (or its drag handle) to smoothly slide it back down
  if (lowerSheet) {
    let sheetTouchStartY = null;
    let sheetDeltaDown = 0;
    let sheetDragging = false;

    lowerSheet.addEventListener(
      "touchstart",
      (e) => {
        if (!isMobileSheetMode() || !lowerSheet.classList.contains("is-open")) return;
        if (e.touches && e.touches.length === 1) {
          const onHandle = Boolean(lowerSheetHandle && lowerSheetHandle.contains(e.target));
          if (onHandle || lowerSheet.scrollTop <= 2) {
            sheetTouchStartY = e.touches[0].clientY;
            sheetDeltaDown = 0;
            sheetDragging = false;
          }
        }
      },
      { passive: true }
    );

    lowerSheet.addEventListener(
      "touchmove",
      (e) => {
        if (sheetTouchStartY === null || !e.touches || e.touches.length !== 1) return;
        const delta = e.touches[0].clientY - sheetTouchStartY;
        if (delta > 6 && (lowerSheet.scrollTop <= 2 || (lowerSheetHandle && lowerSheetHandle.contains(e.target)))) {
          sheetDragging = true;
          sheetDeltaDown = delta;
          lowerSheet.classList.add("is-dragging");
          lowerSheet.style.transform = `translateY(${delta}px)`;
        } else if (!sheetDragging && delta < -4) {
          // User is scrolling down inside the sheet content; cancel dismiss tracking
          sheetTouchStartY = null;
        }
      },
      { passive: true }
    );

    const finishSheetDrag = () => {
      if (sheetTouchStartY === null) return;
      const shouldClose = sheetDragging && sheetDeltaDown >= 55;
      sheetTouchStartY = null;
      sheetDeltaDown = 0;
      sheetDragging = false;
      if (shouldClose) {
        closeLowerSheet();
      } else {
        lowerSheet.classList.remove("is-dragging");
        lowerSheet.style.transform = "";
      }
    };

    lowerSheet.addEventListener("touchend", finishSheetDrag, { passive: true });
    lowerSheet.addEventListener("touchcancel", finishSheetDrag, { passive: true });

    // Back-to-top link inside footer closes the sheet smoothly on mobile
    lowerSheet.querySelectorAll('a[href="#top"]').forEach((a) => {
      a.addEventListener("click", () => {
        if (isMobileSheetMode()) closeLowerSheet();
      });
    });
  }

  // Mobile menu links open the overlay sheet for Capabilities / About / Contact, or close it for Work
  document.querySelectorAll('#mobile-menu a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href") || "";
      if (!isMobileSheetMode()) return;
      if (href === "#capabilities" || href === "#about" || href === "#contact") {
        e.preventDefault();
        openLowerSheet(href);
      } else {
        closeLowerSheet();
      }
    });
  });

  // Reset sheet state if viewport resizes from mobile to desktop
  window.addEventListener("resize", () => {
    if (!isMobileSheetMode() && lowerSheet && lowerSheet.classList.contains("is-open")) {
      closeLowerSheet();
    }
    updateHeaderState();
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      if (renderedCount >= state.filteredProjects.length) {
        renderWorkGrid();
        const workSec = document.getElementById("work");
        if (workSec) workSec.scrollIntoView({ behavior: "smooth" });
      } else {
        appendNextBatch(state.filteredProjects.length - renderedCount, true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Full-Screen Cinema Lightbox (fallback)
     ------------------------------------------------------------------------ */
  function openLightboxWithList(items, index) {
    state.lightboxItems = items || [];
    openLightbox(index);
  }

  function openLightbox(index) {
    const project = state.lightboxItems[index];
    if (!project) return;

    state.lightboxIndex = index;
    lightboxTitle.textContent = `${project.client}: ${project.projectName}`;
    lightboxDesc.textContent = project.description;
    lightboxCounter.textContent = `${index + 1} / ${state.lightboxItems.length}`;
    lightboxDriveLink.href = project.viewUrl;

    if (project.kind === "gif") {
      lightboxStage.innerHTML = `<img src="${escapeAttr(project.gifUrl)}" alt="${escapeAttr(project.projectName)}" />`;
    } else {
      lightboxStage.innerHTML = `<iframe src="${escapeAttr(project.previewUrl)}" allow="autoplay; fullscreen" allowfullscreen title="${escapeAttr(project.projectName)}"></iframe>`;
    }

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxStage.innerHTML = "";
    document.body.style.overflow = "";
    state.lightboxIndex = -1;
  }

  function stepLightbox(delta) {
    if (state.lightboxIndex === -1 || state.lightboxItems.length === 0) return;
    const len = state.lightboxItems.length;
    const nextIdx = (state.lightboxIndex + delta + len) % len;
    openLightbox(nextIdx);
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* ------------------------------------------------------------------------
     8. Utilities & Boot
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function t(key, vars) {
    return window.SiteI18n ? window.SiteI18n.t(key, vars) : key;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Randomize projects while spreading clients evenly so no single folder clumps together
  function shuffleProjectsBalanced(projects) {
    if (!Array.isArray(projects) || projects.length <= 1) return projects ? projects.slice() : [];

    // Rank projects from newest to oldest using Drive modifiedTime (with timestamp + rank blend)
    const byRecency = projects.slice().sort((a, b) => (b.modifiedMs || 0) - (a.modifiedMs || 0));
    const total = byRecency.length;
    const validTimes = byRecency.map((p) => p.modifiedMs || 0).filter((ms) => ms > 0);
    const maxMs = validTimes.length > 0 ? Math.max(...validTimes) : 0;
    const minMs = validTimes.length > 0 ? Math.min(...validTimes) : 0;
    const spanMs = maxMs - minMs;

    // Efraimidis-Spirakis weighted random order: newer Drive uploads get much higher probability near top
    const weighted = byRecency.map((project, rankIdx) => {
      const rankScore = total > 1 ? 1 - rankIdx / (total - 1) : 1;
      const timeScore =
        spanMs > 0 && project.modifiedMs > 0
          ? (project.modifiedMs - minMs) / spanMs
          : rankScore;
      const recency = 0.55 * timeScore + 0.45 * rankScore;
      const weight = Math.pow(0.12 + 0.88 * recency, 3.2);
      const u = Math.max(1e-9, Math.random());
      const key = Math.pow(u, 1 / weight);
      return { project, key };
    });

    weighted.sort((a, b) => b.key - a.key);
    const pool = weighted.map((entry) => entry.project);

    // Light spacing pass: avoid placing two videos from the exact same client directly back-to-back
    const result = [];
    while (pool.length > 0) {
      const prevClient = result.length > 0 ? result[result.length - 1].client : null;
      let pickIdx = 0;
      if (prevClient) {
        const searchLimit = Math.min(pool.length, 5);
        for (let i = 0; i < searchLimit; i += 1) {
          if (pool[i].client !== prevClient) {
            pickIdx = i;
            break;
          }
        }
      }
      result.push(pool.splice(pickIdx, 1)[0]);
    }

    return result;
  }

  function applyPortfolioData({ projects, reels }) {
    state.allProjects = shuffleProjectsBalanced(projects);
    syncHeroReelsFromDrive(reels);
    const clients = getUniqueClients(projects);
    if (statProjects) statProjects.textContent = String(projects.length);
    if (statClients) statClients.textContent = String(clients.length);

    renderMarquee(clients);
    renderCategoryFilters();
    renderClientFilters();
    renderWorkGrid();
  }

  // Also reshuffle when returning to the homepage via browser Back button (bfcache)
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && state.allProjects.length > 0) {
      state.allProjects = shuffleProjectsBalanced(state.allProjects);
      renderWorkGrid();
    }
  });

  window.addEventListener("site-lang-change", () => {
    if (state.allProjects.length > 0) {
      renderCategoryFilters();
      renderClientFilters();
      updateToggleAllBtn();
    }
  });

  async function init() {
    try {
      const initial = await window.DrivePortfolio.loadPortfolioProjects(config, (updated) => {
        applyPortfolioData(updated);
      });
      applyPortfolioData(initial);
    } catch (err) {
      console.error("Failed to initialize portfolio:", err);
      gridEl.innerHTML = `<p class="text-body text-muted">Unable to load portfolio items. Please check your Google Drive sharing settings.</p>`;
    }
  }

  init();
})();

(function () {
  const config = window.PORTFOLIO_CONFIG || {};

  const state = {
    allProjects: [],
    filteredProjects: [],
    activeClient: "All",
    showAllInAllTab: false,
    lightboxIndex: -1,
    heroPlaying: false
  };

  // DOM refs
  const header = document.getElementById("site-header");
  const heroReel = document.getElementById("hero-reel");
  const heroPlayTrigger = document.getElementById("hero-play-trigger");
  const heroToggleBtn = document.getElementById("hero-toggle-btn");
  const heroToggleIcon = document.getElementById("hero-toggle-icon");
  const heroIframeWrap = document.getElementById("hero-iframe-wrap");
  const marqueeEl = document.getElementById("client-marquee");
  const filtersEl = document.getElementById("client-filters");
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

  /* ------------------------------------------------------------------------
     1. Header Scroll State & Active Nav Highlight
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (!heroReel || !header) return;
    const threshold = Math.max(120, heroReel.offsetHeight - 88);
    if (window.scrollY > threshold) {
      header.classList.add("nav-solid");
    } else {
      header.classList.remove("nav-solid");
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
     3. Hero Showreel Inline Playback
     ------------------------------------------------------------------------ */
  function setHeroPlaying(playing) {
    state.heroPlaying = playing;
    const fileId = config.heroReel && config.heroReel.fileId;
    if (!fileId) return;

    if (playing) {
      heroIframeWrap.innerHTML = `<iframe src="https://drive.google.com/file/d/${fileId}/preview" allow="autoplay; fullscreen" allowfullscreen title="Showreel video"></iframe>`;
      heroIframeWrap.classList.add("is-playing");
      heroPlayTrigger.style.display = "none";
      heroToggleIcon.innerHTML = '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';
    } else {
      heroIframeWrap.innerHTML = "";
      heroIframeWrap.classList.remove("is-playing");
      heroPlayTrigger.style.display = "flex";
      heroToggleIcon.innerHTML = '<polygon points="7,5 20,12 7,19"/>';
    }
  }

  heroPlayTrigger.addEventListener("click", () => setHeroPlaying(true));
  heroToggleBtn.addEventListener("click", () => setHeroPlaying(!state.heroPlaying));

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
     5. Marquee & Filter Rendering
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

  function renderMarquee(clients) {
    const baseItems = clients.length > 0 ? clients : ["Game VFX", "Motion Design", "Game Animation"];
    const repeated = [];
    while (repeated.length < 10) {
      repeated.push(...baseItems);
    }

    const groupHtml = repeated
      .map((name) => `<span class="marquee-item">${escapeHtml(name)}</span>`)
      .join("");

    marqueeEl.innerHTML = `
      <div class="marquee-group">${groupHtml}</div>
      <div class="marquee-group" aria-hidden="true">${groupHtml}</div>
    `;
  }

  function renderFilters(clients) {
    const tabs = ["All", ...clients];
    filtersEl.innerHTML = tabs
      .map((client) => {
        const active = client === state.activeClient ? "is-active" : "";
        return `<button type="button" class="filter-btn ${active}" role="tab" aria-selected="${client === state.activeClient}" data-client="${escapeAttr(client)}">${escapeHtml(client)}</button>`;
      })
      .join("");

    filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeClient = btn.dataset.client;
        renderFilters(clients);
        renderWorkGrid();
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Alternating Editorial Grid (ravie.co rhythm: wide -> even -> narrow)
     ------------------------------------------------------------------------ */
  const ROW_LEADS = ["wide", "even", "narrow"];

  function getVisibleProjects() {
    if (state.activeClient !== "All") {
      return state.allProjects.filter((p) => p.client === state.activeClient);
    }
    if (state.showAllInAllTab) {
      return state.allProjects;
    }
    const featured = state.allProjects.filter((p) => p.featured);
    return featured.length > 0 ? featured : state.allProjects.slice(0, 8);
  }

  function createCardElement(project, index) {
    const article = document.createElement("article");
    article.className = "project-card reveal";
    article.tabIndex = 0;
    article.setAttribute("role", "button");
    article.setAttribute("aria-label", `Open ${project.client}: ${project.projectName}`);

    const mediaSrc = project.kind === "gif" ? project.gifUrl : project.thumbnailUrl;
    const isGifClass = project.kind === "gif" ? "is-gif" : "";
    const badgeText = project.kind === "gif" ? "GIF · LOOP" : "VIDEO";

    article.innerHTML = `
      <div class="card-header">
        <h3 class="card-title text-h3">
          <span class="card-client">${escapeHtml(project.client)}:</span> ${escapeHtml(project.projectName)}
        </h3>
        <p class="card-desc text-body">${escapeHtml(project.description)}</p>
      </div>
      <div class="card-media ${isGifClass}">
        <span class="preview-arm" aria-hidden="true"></span>
        <img
          src="${escapeAttr(mediaSrc)}"
          alt="${escapeAttr(`${project.client} — ${project.projectName}`)}"
          loading="lazy"
          onerror="this.onerror=null;this.src='${escapeAttr(project.thumbnailUrl)}';"
        />
        <span class="preview-veil" aria-hidden="true"></span>
        <span class="card-play-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="8,5 20,12 8,19" />
          </svg>
        </span>
        <span class="card-badge">${badgeText}</span>
      </div>
    `;

    const openHandler = () => openLightbox(index);
    article.addEventListener("click", openHandler);
    article.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHandler();
      }
    });

    return article;
  }

  function renderWorkGrid() {
    const projects = getVisibleProjects();
    state.filteredProjects = projects;
    gridEl.innerHTML = "";

    let rowIndex = 0;
    for (let i = 0; i < projects.length; i += 2) {
      const row = document.createElement("div");
      row.className = "work-row";

      const isSolo = i + 1 >= projects.length;
      row.dataset.lead = isSolo ? "solo" : ROW_LEADS[rowIndex % ROW_LEADS.length];

      row.appendChild(createCardElement(projects[i], i));
      if (!isSolo) {
        row.appendChild(createCardElement(projects[i + 1], i + 1));
      }

      gridEl.appendChild(row);
      rowIndex += 1;
    }

    // Show/hide "View all works" button when on All tab
    if (state.activeClient === "All" && state.allProjects.length > 8) {
      toggleAllBtn.hidden = false;
      toggleAllBtn.textContent = state.showAllInAllTab
        ? "Show selected works"
        : `View all works (${state.allProjects.length})`;
    } else {
      toggleAllBtn.hidden = true;
    }

    observeReveals(gridEl);
  }

  toggleAllBtn.addEventListener("click", () => {
    state.showAllInAllTab = !state.showAllInAllTab;
    renderWorkGrid();
  });

  /* ------------------------------------------------------------------------
     7. Full-Screen Cinema Lightbox
     ------------------------------------------------------------------------ */
  function openLightbox(index) {
    const project = state.filteredProjects[index];
    if (!project) return;

    state.lightboxIndex = index;
    lightboxTitle.textContent = `${project.client}: ${project.projectName}`;
    lightboxDesc.textContent = project.description;
    lightboxCounter.textContent = `${index + 1} / ${state.filteredProjects.length}`;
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
    if (state.lightboxIndex === -1 || state.filteredProjects.length === 0) return;
    const len = state.filteredProjects.length;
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

  async function init() {
    try {
      const { projects, source } = await window.DrivePortfolio.loadPortfolioProjects(config);
      state.allProjects = projects;

      const clients = getUniqueClients(projects);
      if (statProjects) statProjects.textContent = String(projects.length);
      if (statClients) statClients.textContent = String(clients.length);
      if (syncStatus) {
        syncStatus.textContent =
          source === "live-drive"
            ? "Live-synced with Google Drive"
            : "Synced with Google Drive Portfolio";
      }

      renderMarquee(clients);
      renderFilters(clients);
      renderWorkGrid();
    } catch (err) {
      console.error("Failed to initialize portfolio:", err);
      gridEl.innerHTML = `<p class="text-body text-muted">Unable to load portfolio items. Please check your Google Drive sharing settings.</p>`;
    }
  }

  init();
})();

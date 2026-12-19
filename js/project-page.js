(function () {
  const config = window.PORTFOLIO_CONFIG || {};
  document.getElementById("current-year").textContent = new Date().getFullYear();

  // Mobile Menu
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      const open = !mobileMenu.classList.contains("is-open");
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", String(!open));
      mobileToggle.setAttribute("aria-expanded", String(open));
      mobileToggle.textContent = open ? "Close" : "Menu";
    });
  }

  // Reveal observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
  );

  function observeReveals(root = document) {
    root.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
  }
  observeReveals();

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

  const isTouchDevice = Boolean(
    (window.matchMedia && window.matchMedia("(hover: none)").matches) ||
      window.__IS_MOBILE_CLIENT__
  );

  const mobileVisibleCards = new Map();
  let activeMobileCards = new Set();

  function preloadAdjacentMobileCards(activeCard) {
    if (!isTouchDevice || !activeCard) return;
    const allCards = Array.from(document.querySelectorAll(".case-gallery-tile, .project-card"));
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
  }

  function attachHoverPreview(cardEl, project) {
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

        videoEl.addEventListener("playing", () => {
          if (mediaBox.classList.contains("is-hovering")) {
            mediaBox.classList.add("is-preview-playing");
          }
        });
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
        const p = videoEl.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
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

  function navigateToUrl(url, openNewTab) {
    if (!url) return;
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

  function buildMoreWorkCard(project) {
    const link = document.createElement("article");
    link.className = "project-card reveal";
    link.setAttribute("role", "link");
    link.tabIndex = 0;
    link.setAttribute("aria-label", `View ${project.client}: ${project.projectName}`);

    const targetUrl = `project.html?id=${encodeURIComponent(project.id)}`;
    const isGifClass = project.kind === "gif" ? "is-gif" : "";
    const badgeText = project.kind === "gif" ? "GIF · LOOP" : project.category;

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
          loading="lazy"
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

    const thumb = link.querySelector(".card-thumb");
    const mediaBox = link.querySelector(".card-media");
    if (thumb) {
      const markLoaded = () => {
        if (mediaBox && thumb.naturalWidth && thumb.naturalHeight) {
          mediaBox.style.setProperty("--media-ratio", `${thumb.naturalWidth} / ${thumb.naturalHeight}`);
          if (thumb.naturalWidth / thumb.naturalHeight < 1.25) {
            mediaBox.classList.add("is-portrait");
          }
        }
        thumb.classList.add("is-loaded");
      };
      if (thumb.complete && thumb.naturalWidth > 0) markLoaded();
      else thumb.addEventListener("load", markLoaded);

      let triedFallback = false;
      thumb.addEventListener("error", () => {
        if (!triedFallback && project.thumbnailFallbackUrl) {
          triedFallback = true;
          thumb.src = project.thumbnailFallbackUrl;
        } else {
          thumb.style.opacity = "0";
        }
      });
    }

    attachHoverPreview(link, project);
    bindCardNavigation(link, targetUrl);
    return link;
  }

  function renderProject(project, allProjects) {
    const fullTitle = `${project.client}: ${project.projectName}`;
    document.title = `${fullTitle} — TUAN MA`;

    document.getElementById("case-eyebrow").textContent = `${project.client} · ${project.category}`;
    document.getElementById("case-title").textContent = fullTitle;
    document.getElementById("case-summary").textContent = project.description;

    // Optional external Gumroad / tool link right under summary
    const existingAction = document.getElementById("case-external-action");
    if (existingAction) existingAction.remove();
    const toolUrl =
      project.externalUrl || (project.category === "Tools" ? config.gumroadUrl : "");
    if (toolUrl) {
      const actionWrap = document.createElement("div");
      actionWrap.id = "case-external-action";
      actionWrap.style.marginTop = "24px";
      actionWrap.innerHTML = `<a href="${escapeAttr(toolUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Get this tool on Gumroad ↗</a>`;
      document.getElementById("case-summary").insertAdjacentElement("afterend", actionWrap);
    }

    // Main Media Stage: auto-fit vertical/square videos to exact aspect ratio (no black pillarboxes)
    const stage = document.getElementById("case-media-stage");
    stage.classList.remove("is-fitted");
    stage.style.aspectRatio = "";

    function applyFittedRatio(w, h) {
      if (!w || !h) return;
      const ratio = w / h;
      if (ratio < 1.25) {
        stage.style.aspectRatio = `${w} / ${h}`;
        stage.classList.add("is-fitted");
      }
    }

    if (project.kind === "gif") {
      stage.innerHTML = `
        <img
          class="case-stage-gif"
          src="${escapeAttr(project.gifUrl)}"
          alt="${escapeAttr(fullTitle)}"
          referrerpolicy="no-referrer"
        />
      `;
      const gifEl = stage.querySelector(".case-stage-gif");
      if (gifEl) {
        const checkGif = () => applyFittedRatio(gifEl.naturalWidth, gifEl.naturalHeight);
        if (gifEl.complete && gifEl.naturalWidth > 0) checkGif();
        else gifEl.addEventListener("load", checkGif);
      }
    } else {
      stage.innerHTML = `
        <iframe
          class="case-stage-iframe"
          src="${escapeAttr(project.previewUrl)}"
          allow="autoplay; fullscreen"
          allowfullscreen
          title="${escapeAttr(fullTitle)}"
        ></iframe>
      `;

      // Probe true video aspect ratio from local hover preview (fast) or thumbnail
      if (project.hoverPreviewUrl && project.hoverPreviewUrl.startsWith("assets/")) {
        const probeVid = document.createElement("video");
        probeVid.preload = "metadata";
        probeVid.muted = true;
        probeVid.addEventListener("loadedmetadata", () => {
          applyFittedRatio(probeVid.videoWidth, probeVid.videoHeight);
          probeVid.src = "";
        });
        probeVid.src = project.hoverPreviewUrl;
      } else {
        const probeImg = new Image();
        probeImg.referrerPolicy = "no-referrer";
        probeImg.onload = () => applyFittedRatio(probeImg.naturalWidth, probeImg.naturalHeight);
        probeImg.src = project.thumbnailUrl;
      }
    }

    // Related Client Gallery (3-column grid of other assets from the same client)
    const sameClient = allProjects.filter((p) => p.client === project.client && p.id !== project.id);
    const gallerySection = document.getElementById("case-gallery-section");
    const galleryGrid = document.getElementById("case-gallery-grid");
    const ctaSecond = document.getElementById("case-cta-second");

    if (sameClient.length > 0) {
      document.getElementById("case-gallery-label").textContent = `More from ${project.client}`;
      gallerySection.hidden = false;
      ctaSecond.hidden = false;

      galleryGrid.innerHTML = "";
      sameClient.slice(0, 6).forEach((item) => {
        const tile = document.createElement("div");
        tile.className = "case-gallery-tile";
        tile.setAttribute("role", "link");
        tile.tabIndex = 0;
        tile.setAttribute("aria-label", `Open ${item.projectName}`);

        const targetUrl = `project.html?id=${encodeURIComponent(item.id)}`;

        tile.innerHTML = `
          <div class="card-media ${item.kind === "gif" ? "is-gif" : ""}">
            <span class="preview-arm" aria-hidden="true"></span>
            <img
              class="card-thumb"
              src="${escapeAttr(item.thumbnailUrl)}"
              alt="${escapeAttr(item.projectName)}"
              loading="lazy"
              referrerpolicy="no-referrer"
            />
            <span class="preview-veil" aria-hidden="true"></span>
            <span class="card-badge">${escapeHtml(item.projectName)}</span>
          </div>
        `;

        const thumb = tile.querySelector(".card-thumb");
        const tileMediaBox = tile.querySelector(".card-media");
        if (thumb) {
          const markLoaded = () => {
            if (tileMediaBox && thumb.naturalWidth && thumb.naturalHeight) {
              tileMediaBox.style.setProperty("--media-ratio", `${thumb.naturalWidth} / ${thumb.naturalHeight}`);
              if (thumb.naturalWidth / thumb.naturalHeight < 1.25) {
                tileMediaBox.classList.add("is-portrait");
              }
            }
            thumb.classList.add("is-loaded");
          };
          if (thumb.complete && thumb.naturalWidth > 0) markLoaded();
          else thumb.addEventListener("load", markLoaded);

          let tried = false;
          thumb.addEventListener("error", () => {
            if (!tried && item.thumbnailFallbackUrl) {
              tried = true;
              thumb.src = item.thumbnailFallbackUrl;
            } else {
              thumb.style.opacity = "0";
            }
          });
        }

        attachHoverPreview(tile, item);
        bindCardNavigation(tile, targetUrl);
        galleryGrid.appendChild(tile);
      });
    }

    // Credits (ravie.co/spotify full-width key-value list)
    const tr = (k, vars) => (window.SiteI18n ? window.SiteI18n.t(k, vars) : k);

    function renderLocalizedProjectMeta() {
      const actionBtn = document.querySelector("#case-external-action a");
      if (actionBtn) actionBtn.textContent = tr("project.getTool");

      const galleryLabel = document.getElementById("case-gallery-label");
      if (galleryLabel && sameClient.length > 0) {
        galleryLabel.textContent = tr("project.moreFrom", { client: project.client });
      }

      const roleText =
        project.category === "Tools"
          ? "After Effects Scripting & Workflow Tool Development"
          : project.category === "Motion"
            ? "Motion Design, Game VFX & Compositing"
            : "2D / 3D Game Animation & FX";

      const credits = [
        { label: tr("project.credit.client"), value: project.client },
        { label: tr("project.credit.project"), value: project.projectName },
        { label: tr("project.credit.discipline"), value: project.category },
        { label: tr("project.credit.role"), value: roleText },
        { label: tr("project.credit.artist"), value: "Tuan MA" },
        { label: tr("project.credit.format"), value: project.kind === "gif" ? tr("project.formatGif") : tr("project.formatMp4") }
      ];

      if (toolUrl) {
        credits.push({
          label: tr("project.credit.gumroad"),
          html: `<a href="${escapeAttr(toolUrl)}" target="_blank" rel="noopener noreferrer" class="link-underline">${escapeHtml(tr("project.viewGumroad"))}</a>`
        });
      }

      const creditsList = document.getElementById("credits-list");
      creditsList.innerHTML = credits
        .map(
          (row) => `
          <div class="credit-row text-body-s">
            <dt class="text-muted">${escapeHtml(row.label)}</dt>
            <dd>${row.html ? row.html : escapeHtml(row.value)}</dd>
          </div>
        `
        )
        .join("");
    }

    renderLocalizedProjectMeta();
    window.addEventListener("site-lang-change", renderLocalizedProjectMeta);

    // More Work (2-column equal split matching ravie.co/spotify)
    const moreGrid = document.getElementById("more-work-grid");
    const others = allProjects.filter((p) => p.id !== project.id && p.client !== project.client);
    const featuredOthers = others.filter((p) => p.featured);
    const pool = featuredOthers.length >= 2 ? featuredOthers : others;
    const picks = pool.slice(0, 2);

    const row = document.createElement("div");
    row.className = "work-row";
    row.dataset.lead = "even";
    picks.forEach((item) => row.appendChild(buildMoreWorkCard(item)));
    moreGrid.innerHTML = "";
    moreGrid.appendChild(row);

    observeReveals(document);
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id");

    try {
      const { projects, reels } = await window.DrivePortfolio.loadPortfolioProjects(config);
      const combined = [...reels, ...projects];

      // Also include configured hero reels in lookup
      const heroMap = (config.heroReels || []).map((r) => ({
        id: r.fileId,
        client: r.category,
        category: r.category,
        projectName: r.title,
        description: r.subtitle,
        kind: "video",
        previewUrl: `https://drive.google.com/file/d/${r.fileId}/preview`,
        viewUrl: `https://drive.google.com/file/d/${r.fileId}/view`,
        hoverPreviewUrl: r.localSrc,
        thumbnailUrl: `https://lh3.googleusercontent.com/d/${r.fileId}=w1000`,
        thumbnailFallbackUrl: `https://drive.google.com/thumbnail?id=${r.fileId}&sz=w1000`
      }));

      const allSearchable = [...heroMap, ...combined];
      const found =
        (targetId && allSearchable.find((p) => p.id === targetId)) ||
        projects.find((p) => p.featured) ||
        projects[0];

      if (!found) {
        document.getElementById("case-title").textContent = "Project not found";
        return;
      }

      renderProject(found, projects);
    } catch (err) {
      console.error("Failed to load project page:", err);
      document.getElementById("case-title").textContent = "Unable to load project";
    }
  }

  init();
})();

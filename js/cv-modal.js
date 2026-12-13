/**
 * My CV PDF Viewer Modal with EN / VI Toggle Switch
 * Defaults to the English (_EN) CV PDF from Google Drive folder "CV".
 */
(function () {
  const config = window.PORTFOLIO_CONFIG || {};
  const cvConfig = Object.assign({}, config.cv || {});

  // Restore latest live-synced CV/EN and CV/VIE PDFs from localStorage if available
  try {
    const cachedCv = JSON.parse(localStorage.getItem("tuanma_cv_live_v1") || "null");
    if (cachedCv) {
      if (cachedCv.en) cvConfig.en = cachedCv.en;
      if (cachedCv.vi) cvConfig.vi = cachedCv.vi;
    }
  } catch (_) {}

  if (!cvConfig.en && !cvConfig.vi) return;

  window.addEventListener("portfolio-cv-updated", (e) => {
    const next = e && e.detail;
    if (!next) return;
    if (next.en) cvConfig.en = next.en;
    if (next.vi) cvConfig.vi = next.vi;
    if (modalEl && modalEl.classList.contains("is-open")) {
      setLanguage(currentLang);
    }
  });

  let currentLang = "en";
  let modalEl = null;
  let iframeEl = null;
  let subtitleEl = null;
  let downloadLinkEl = null;
  let switchBtnEl = null;
  let labelEnEl = null;
  let labelViEl = null;

  function buildModal() {
    if (modalEl) return;

    modalEl = document.createElement("div");
    modalEl.className = "cv-modal";
    modalEl.id = "cv-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.setAttribute("aria-labelledby", "cv-modal-title");

    modalEl.innerHTML = `
      <div class="cv-modal-shell">
        <div class="cv-modal-topbar">
          <div class="cv-modal-heading">
            <h2 class="text-h3" id="cv-modal-title">My CV</h2>
            <p class="text-caption text-muted" id="cv-modal-subtitle"></p>
          </div>

          <div class="cv-modal-actions">
            <div class="cv-lang-switch" aria-label="Switch CV language">
              <button type="button" class="cv-lang-label is-active" data-lang="en">EN</button>
              <button
                type="button"
                class="cv-toggle-track"
                id="cv-lang-toggle"
                role="switch"
                aria-checked="false"
                aria-label="Toggle between English and Vietnamese CV"
              >
                <span class="cv-toggle-thumb" aria-hidden="true"></span>
              </button>
              <button type="button" class="cv-lang-label" data-lang="vi">VI</button>
            </div>

            <a
              id="cv-download-link"
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              class="cv-download-btn text-caption"
            >
              Download PDF ↗
            </a>

            <button type="button" class="lightbox-btn" id="cv-modal-close" aria-label="Close CV">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div class="cv-modal-stage">
          <iframe
            id="cv-pdf-iframe"
            class="cv-pdf-iframe"
            title="Tuan MA CV PDF"
            allow="autoplay"
          ></iframe>
        </div>
      </div>
    `;

    document.body.appendChild(modalEl);

    iframeEl = modalEl.querySelector("#cv-pdf-iframe");
    subtitleEl = modalEl.querySelector("#cv-modal-subtitle");
    downloadLinkEl = modalEl.querySelector("#cv-download-link");
    switchBtnEl = modalEl.querySelector("#cv-lang-toggle");
    labelEnEl = modalEl.querySelector('.cv-lang-label[data-lang="en"]');
    labelViEl = modalEl.querySelector('.cv-lang-label[data-lang="vi"]');

    switchBtnEl.addEventListener("click", () => {
      setLanguage(currentLang === "en" ? "vi" : "en");
    });

    labelEnEl.addEventListener("click", () => setLanguage("en"));
    labelViEl.addEventListener("click", () => setLanguage("vi"));

    modalEl.querySelector("#cv-modal-close").addEventListener("click", closeModal);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  function setLanguage(lang) {
    const entry = cvConfig[lang] || cvConfig.en || cvConfig.vi;
    if (!entry) return;

    currentLang = lang;
    const isVi = lang === "vi";

    if (switchBtnEl) {
      switchBtnEl.setAttribute("aria-checked", String(isVi));
      switchBtnEl.classList.toggle("is-vi", isVi);
    }
    if (labelEnEl) labelEnEl.classList.toggle("is-active", !isVi);
    if (labelViEl) labelViEl.classList.toggle("is-active", isVi);
    if (subtitleEl) subtitleEl.textContent = `${entry.label} · ${entry.name}`;
    if (downloadLinkEl) {
      downloadLinkEl.href = `https://drive.google.com/file/d/${entry.id}/view`;
    }
    if (iframeEl) {
      const targetSrc = `https://drive.google.com/file/d/${entry.id}/preview`;
      if (iframeEl.src !== targetSrc) {
        iframeEl.src = targetSrc;
      }
    }
  }

  function openModal() {
    buildModal();
    const preferredLang = window.SiteI18n ? window.SiteI18n.getLang() : "en";
    setLanguage(preferredLang);
    if (window.SiteI18n && downloadLinkEl) {
      downloadLinkEl.textContent = window.SiteI18n.t("cv.download");
    }
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function bindTriggers() {
    document.querySelectorAll("#open-cv-btn, [data-open-cv]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindTriggers);
  } else {
    bindTriggers();
  }
})();

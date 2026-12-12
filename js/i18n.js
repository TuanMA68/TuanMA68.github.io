/**
 * Global EN / VI Internationalization Controller
 * Persists language in localStorage, updates all [data-i18n] elements,
 * syncs the header EN/VI toggle switch, and dispatches "site-lang-change".
 */
(function (global) {
  const STORAGE_KEY = "tuanma_site_lang";

  const DICT = {
    en: {
      "nav.work": "Work",
      "nav.capabilities": "Capabilities",
      "nav.about": "About",
      "nav.contact": "Contact",
      "nav.menu": "Menu",
      "nav.close": "Close",
      "brand.cv": "My CV",

      "hero.kicker.0": "01 / Animation",
      "hero.title.0": "Animation Reel",
      "hero.kicker.1": "02 / Motion & VFX",
      "hero.title.1": "Motion & VFX Reel",
      "hero.kicker.2": "03 / Tools",
      "hero.title.2": "AE Tools Reel",
      "hero.watch": "Click to watch full screen with sound ↗",
      "hero.headline": "VFX, motion design, and game animation built to make every frame impossible to miss.",
      "hero.prompt": "Have a game or motion project in mind?",
      "hero.cta": "Get in touch",

      "work.heading": "Selected work",
      "work.all": "All",
      "work.viewAll": "View all works ({n})",
      "work.showFewer": "Show fewer works",
      "work.gumroadLink": "After Effects Scripts on Gumroad ↗",
      "work.driveLink": "Open Google Drive Archive ↗",

      "cap.kicker": "Capabilities",
      "cap.heading": "Motion systems, real-time effects, and custom After Effects tools engineered for production.",
      "cap.vfx.title": "Game VFX",
      "cap.vfx.desc": "High-impact visual effects that communicate gameplay clarity, weight, and spectacle at locked framerates.",
      "cap.vfx.1": "Combat & Skill Effects",
      "cap.vfx.2": "2D Frame-by-Frame FX",
      "cap.vfx.3": "Particle Systems & Shaders",
      "cap.vfx.4": "UI & Reward Celebration FX",

      "cap.motion.title": "Motion & AE Tools",
      "cap.motion.desc": "Scroll-stopping game trailers, social campaigns, and custom After Effects scripts built to accelerate production pipelines.",
      "cap.motion.1": "Game Marketing Trailers",
      "cap.motion.2": "9:16 Social & Playable Ads",
      "cap.motion.3": "Custom After Effects Scripts",
      "cap.motion.4": "Browse AE Tools on Gumroad ↗",

      "cap.anim.title": "Game Animation",
      "cap.anim.desc": "Expressive character and creature motion built with clean silhouettes, snappy timing, and production-ready rigs.",
      "cap.anim.1": "Idle, Attack & Combo Cycles",
      "cap.anim.2": "2D Rigging & Spine Animation",
      "cap.anim.3": "Mascot & Creature Loops",
      "cap.anim.4": "In-Engine Integration Support",

      "about.kicker": "About",
      "about.heading": "Independent VFX Designer, Motion Designer, and Game Animator partnering with studios and game teams.",
      "about.p1": "I specialize in bringing game worlds to life — from punchy combat VFX and looping character animations to high-converting social media trailers and animated key art.",
      "about.p2": "Every project in this portfolio is streamed directly from my Google Drive production archive, organized by client folder and project brief so new reels and loops stay up to date.",
      "about.stat1": "Published Assets",
      "about.stat2": "Client Folders",
      "about.stat3": "Core Focus",

      "contact.heading": "Have a game or motion project in mind? I'd love to learn more. Need VFX or animation that stands out on social and in-game? Let's talk.",
      "contact.cta": "Chat With Me",

      "footer.direct": "Direct Contact",
      "footer.location": "Vietnam<br />Worldwide Remote",
      "footer.availability": "Available for studio contracts & freelance",
      "footer.builtFor": "Built for",
      "footer.built1": "Game Studios",
      "footer.built2": "Marketing Teams",
      "footer.built3": "Indie Developers",
      "footer.built4": "Creative Agencies",
      "footer.start": "Start a project",
      "footer.gumroad": "Gumroad (AE Scripts)",
      "footer.top": "Back to top ↑",
      "footer.allWork": "All work →",
      "footer.rights": "TUAN MA. All rights reserved.",
      "footer.syncedLive": "Live-synced with Google Drive",
      "footer.syncedStatic": "Synced with Google Drive (Animation, Motion & Tools)",

      "project.inquiryPrompt": "Have a project in mind?",
      "project.inquiryCta": "Start a conversation →",
      "project.getTool": "Get this tool on Gumroad ↗",
      "project.moreFrom": "More from {client}",
      "project.credits": "Credits",
      "project.moreWork": "More work",
      "project.credit.client": "Client",
      "project.credit.project": "Project",
      "project.credit.discipline": "Discipline",
      "project.credit.role": "Role",
      "project.credit.artist": "Artist",
      "project.credit.format": "Format",
      "project.credit.gumroad": "Gumroad",
      "project.credit.source": "Source",
      "project.viewGumroad": "View on Gumroad ↗",
      "project.openDrive": "Open original in Google Drive ↗",
      "project.formatGif": "Animated GIF Loop",
      "project.formatMp4": "MP4 Video",
      "cv.title": "My CV",
      "cv.download": "Download PDF ↗"
    },

    vi: {
      "nav.work": "Dự án",
      "nav.capabilities": "Kỹ năng",
      "nav.about": "Giới thiệu",
      "nav.contact": "Liên hệ",
      "nav.menu": "Menu",
      "nav.close": "Đóng",
      "brand.cv": "My CV",

      "hero.kicker.0": "01 / Animation",
      "hero.title.0": "Animation Reel",
      "hero.kicker.1": "02 / Motion & VFX",
      "hero.title.1": "Motion & VFX Reel",
      "hero.kicker.2": "03 / Tools",
      "hero.title.2": "AE Tools Reel",
      "hero.watch": "Nhấn để xem toàn màn hình có âm thanh ↗",
      "hero.headline": "VFX, Motion Design và hoạt hình game — nơi mọi khung hình đều tạo dấu ấn khó quên.",
      "hero.prompt": "Bạn đang có dự án game hay motion?",
      "hero.cta": "Liên hệ ngay",

      "work.heading": "Dự án tiêu biểu",
      "work.all": "Tất cả",
      "work.viewAll": "Xem tất cả dự án ({n})",
      "work.showFewer": "Thu gọn bớt",
      "work.gumroadLink": "Script After Effects trên Gumroad ↗",
      "work.driveLink": "Mở kho lưu trữ Google Drive ↗",

      "cap.kicker": "Kỹ năng",
      "cap.heading": "Hiệu ứng game thời gian thực, đồ họa chuyển động và công cụ After Effects tối ưu cho sản xuất.",
      "cap.vfx.title": "Game VFX",
      "cap.vfx.desc": "Hiệu ứng hình ảnh sắc nét, giàu lực tác động giúp truyền tải rõ nhịp chiến đấu và điểm nhấn gameplay ở khung hình ổn định.",
      "cap.vfx.1": "Hiệu ứng chiến đấu & kỹ năng",
      "cap.vfx.2": "VFX 2D vẽ tay Frame-by-Frame",
      "cap.vfx.3": "Hệ thống hạt & Shader",
      "cap.vfx.4": "Hiệu ứng UI & phần thưởng",

      "cap.motion.title": "Motion & Công cụ AE",
      "cap.motion.desc": "Trailer quảng bá game, chiến dịch mạng xã hội thu hút và các script After Effects tự phát triển giúp tăng tốc quy trình làm việc.",
      "cap.motion.1": "Trailer Marketing Game",
      "cap.motion.2": "Video dọc 9:16 & Quảng cáo Social",
      "cap.motion.3": "Script After Effects chuyên dụng",
      "cap.motion.4": "Xem các Tool AE trên Gumroad ↗",

      "cap.anim.title": "Hoạt hình Game",
      "cap.anim.desc": "Chuyển động nhân vật và sinh vật sống động với đường nét rõ ràng, nhịp điệu dứt khoát và rig tối ưu cho game.",
      "cap.anim.1": "Chu kỳ Idle, Attack & Combo",
      "cap.anim.2": "Rigging 2D & Spine Animation",
      "cap.anim.3": "Hoạt ảnh Mascot & Sinh vật",
      "cap.anim.4": "Hỗ trợ tích hợp vào Game Engine",

      "about.kicker": "Giới thiệu",
      "about.heading": "VFX Designer, Motion Designer và Game Animator độc lập đồng hành cùng các studio và đội ngũ phát triển game.",
      "about.p1": "Tôi chuyên thổi hồn vào thế giới game — từ hiệu ứng chiến đấu bùng nổ, chuyển động nhân vật mượt mà cho tới trailer marketing mạng xã hội và key art động.",
      "about.p2": "Toàn bộ dự án trên website được đồng bộ trực tiếp từ kho Google Drive cá nhân, phân loại theo từng khách hàng để luôn cập nhật những sản phẩm mới nhất.",
      "about.stat1": "Tác phẩm",
      "about.stat2": "Khách hàng / Dự án",
      "about.stat3": "Chuyên môn chính",

      "contact.heading": "Bạn đang có dự án game hoặc motion muốn triển khai? Cần VFX hay hoạt hình nổi bật cho chiến dịch sắp tới? Hãy cùng trao đổi nhé.",
      "contact.cta": "Trao đổi ngay",

      "footer.direct": "Liên hệ trực tiếp",
      "footer.location": "Việt Nam<br />Làm việc từ xa toàn cầu",
      "footer.availability": "Sẵn sàng hợp tác cùng studio & freelance",
      "footer.builtFor": "Đồng hành cùng",
      "footer.built1": "Studio Game",
      "footer.built2": "Đội ngũ Marketing",
      "footer.built3": "Nhà phát triển Indie",
      "footer.built4": "Agency Sáng tạo",
      "footer.start": "Bắt đầu dự án",
      "footer.gumroad": "Gumroad (Script AE)",
      "footer.top": "Lên đầu trang ↑",
      "footer.allWork": "Tất cả dự án →",
      "footer.rights": "TUAN MA. Bảo lưu mọi quyền.",
      "footer.syncedLive": "Đồng bộ trực tiếp với Google Drive",
      "footer.syncedStatic": "Đồng bộ với Google Drive (Animation, Motion & Tools)",

      "project.inquiryPrompt": "Bạn đang có dự án mới?",
      "project.inquiryCta": "Bắt đầu trao đổi →",
      "project.getTool": "Tải công cụ này trên Gumroad ↗",
      "project.moreFrom": "Xem thêm từ {client}",
      "project.credits": "Thông tin dự án",
      "project.moreWork": "Dự án khác",
      "project.credit.client": "Khách hàng",
      "project.credit.project": "Dự án",
      "project.credit.discipline": "Danh mục",
      "project.credit.role": "Vai trò",
      "project.credit.artist": "Thực hiện",
      "project.credit.format": "Định dạng",
      "project.credit.gumroad": "Gumroad",
      "project.credit.source": "Nguồn gốc",
      "project.viewGumroad": "Xem trên Gumroad ↗",
      "project.openDrive": "Mở bản gốc trên Google Drive ↗",
      "project.formatGif": "Hoạt ảnh GIF lặp",
      "project.formatMp4": "Video MP4",
      "cv.title": "My CV",
      "cv.download": "Tải PDF ↗"
    }
  };

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "vi" || saved === "en") return saved;
    } catch (_) {}
    return "en";
  }

  let currentLang = getSavedLang();

  function t(key, vars) {
    const table = DICT[currentLang] || DICT.en;
    let str = table[key] !== undefined ? table[key] : DICT.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(`{${k}}`, vars[k]);
      });
    }
    return str;
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (!key) return;
      el.innerHTML = t(key);
    });

    // Update all header language switch UI instances
    const isVi = currentLang === "vi";
    document.querySelectorAll("[data-site-lang-toggle]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(isVi));
      btn.classList.toggle("is-vi", isVi);
    });
    document.querySelectorAll("[data-site-lang-label]").forEach((lbl) => {
      lbl.classList.toggle("is-active", lbl.getAttribute("data-site-lang-label") === currentLang);
    });
  }

  function setLang(lang) {
    if (lang !== "en" && lang !== "vi") return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    applyDomTranslations();
    window.dispatchEvent(new CustomEvent("site-lang-change", { detail: { lang } }));
  }

  function bindHeaderSwitch() {
    document.querySelectorAll("[data-site-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLang(currentLang === "en" ? "vi" : "en");
      });
    });

    document.querySelectorAll("[data-site-lang-label]").forEach((lbl) => {
      lbl.addEventListener("click", () => {
        setLang(lbl.getAttribute("data-site-lang-label"));
      });
    });

    applyDomTranslations();
  }

  global.SiteI18n = {
    getLang: () => currentLang,
    setLang,
    t,
    applyDomTranslations
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindHeaderSwitch);
  } else {
    bindHeaderSwitch();
  }
})(window);

/**
 * Portfolio Configuration
 *
 * DRIVE STRUCTURE:
 *   Root Portfolio/
 *   ├── Animation/
 *   │   ├── <any 1 video>            -> Auto-detected as Animation Hero Reel (Panel 01)
 *   │   └── <Client\Description>/
 *   ├── Motion/
 *   │   ├── <any 1 video>            -> Auto-detected as Motion Hero Reel (Panel 02)
 *   │   └── <Client\Description>/
 *   └── Tools/
 *       ├── <any 1 video>            -> Auto-detected as Tools Hero Reel (Panel 03)
 *       └── <Tool\Description>/
 */
window.PORTFOLIO_CONFIG = {
  brandName: "TUAN MA",
  roleLine: "VFX Designer · Motion Designer · Game Animator",
  email: "matuan2098@gmail.com",
  githubUrl: "https://github.com/TuanMA68",
  linkedinUrl: "https://www.linkedin.com/in/tuan-ma-587173173/",
  instagramUrl: "https://www.instagram.com/tuanma8386/",
  gumroadUrl: "https://matuavie.gumroad.com/",
  location: "Vietnam",

  // Root Google Drive folder containing Animation/, Motion/, and Tools/
  driveFolderId: "1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA",
  driveFolderUrl: "https://drive.google.com/drive/folders/1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA",

  // Live Google Apps Script Web App URL (auto-syncs any Drive folder/reel changes)
  driveAppsScriptUrl: "https://script.google.com/macros/s/AKfycbyuDY-CymAcdJTY-p_TvGwoBYNRENIjZzeLwUynxKPGGXk5zHZFBZCOQP_FOXPPbaxFiA/exec",

  // Optional: Google Drive API v3 key
  driveApiKey: "",

  // CV PDFs inside Google Drive folder "CV" (default: English _EN)
  cv: {
    folderId: "1w8lGZnXt5EPYpTVEWzZBByXM8g47FQ2v",
    en: {
      id: "1A3aBus9wYK64k6uUcy-MbNa2mg_Ij98y",
      name: "CV_MaAnhTuan_EN.pdf",
      label: "English"
    },
    vi: {
      id: "1FqkNoFNkScGq_NgOYZgkiPtpvyoS3LsQ",
      name: "CV_MaAnhTuan_VN.pdf",
      label: "Tiếng Việt"
    }
  },

  // Default 3 Hero Reels (auto-overridden whenever you replace the direct video
  // inside Animation/, Motion/, or Tools/ on Google Drive)
  heroReels: [
    {
      key: "animation",
      indexLabel: "01",
      title: "Animation Reel",
      subtitle: "2D · 3D · Character & Game Animation",
      category: "Animation",
      fileId: "1Y7p-sIys4At6nuu3dwDN111rSZOni2eJ",
      localSrc: "assets/reels/1Y7p-sIys4At6nuu3dwDN111rSZOni2eJ.mp4"
    },
    {
      key: "motion",
      indexLabel: "02",
      title: "Motion & VFX Reel",
      subtitle: "Game Trailers · Key Art · Visual Effects",
      category: "Motion",
      fileId: "1UbHHPtYDWLK1-1NOBzA8lUb65yJofm-4",
      localSrc: "assets/reels/1UbHHPtYDWLK1-1NOBzA8lUb65yJofm-4.mp4"
    },
    {
      key: "tools",
      indexLabel: "03",
      title: "AE Tools Reel",
      subtitle: "After Effects Scripts & Pipeline Tools",
      category: "Tools",
      fileId: "1X6JWsRlZ1AP3lCKtbE94eNf8DV8PCqvt",
      localSrc: "assets/reels/1X6JWsRlZ1AP3lCKtbE94eNf8DV8PCqvt.mp4"
    }
  ]
};

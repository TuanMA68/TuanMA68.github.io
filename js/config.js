/**
 * Portfolio Configuration
 *
 * DRIVE STRUCTURE:
 *   Root Portfolio/
 *   ├── Animation/
 *   │   ├── Reel\animation.mp4       -> Autoplays in Hero (Left)
 *   │   └── <Client Folder>/
 *   │       └── <Project Name>\<Project Description>.mp4
 *   └── Motion_VFX/
 *       ├── Reel\motion.mp4          -> Autoplays in Hero (Right)
 *       └── <Client Folder>/
 *           └── <Project Name>\<Project Description>.mp4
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

  // Root Google Drive folder containing Animation/ and Motion/
  driveFolderId: "1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA",
  driveFolderUrl: "https://drive.google.com/drive/folders/1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA",

  // Cách 1 (Khuyên dùng): Dán link Google Apps Script Web App vào đây để web
  // tự động cập nhật ngay mỗi khi bạn thêm/sửa folder trên Google Drive
  driveAppsScriptUrl: "https://script.google.com/macros/s/AKfycbyuDY-CymAcdJTY-p_TvGwoBYNRENIjZzeLwUynxKPGGXk5zHZFBZCOQP_FOXPPbaxFiA/exec",

  // Cách 2 (Tùy chọn): Google Drive API v3 key
  driveApiKey: "",

  // Dual autoplaying Hero Reels (web-optimized local MP4s for instant browser autoplay,
  // linked to full-res Google Drive originals when clicked)
  heroReels: [
    {
      key: "animation",
      indexLabel: "01",
      title: "Animation Reel",
      subtitle: "2D · 3D · Character & Game Animation",
      category: "Animation",
      fileId: "1Y7p-sIys4At6nuu3dwDN111rSZOni2eJ",
      localSrc: "assets/reels/animation-reel.mp4"
    },
    {
      key: "motion",
      indexLabel: "02",
      title: "Motion & VFX Reel",
      subtitle: "Game Trailers · Key Art · Visual Effects",
      category: "Motion & VFX",
      fileId: "1vZhruQvUV67Q-n-ewTtCrBf_FryWOZBm",
      localSrc: "assets/reels/motion-reel.mp4"
    }
  ]
};

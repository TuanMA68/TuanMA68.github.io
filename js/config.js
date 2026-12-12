/**
 * Portfolio Configuration
 *
 * NAMING CONVENTION FOR GOOGLE DRIVE:
 *   Folder Name  -> Client Name (e.g. "Wolfoo_game", "Techcombank_Animation")
 *   File Name    -> "Project Name\Project Description.mp4"
 *                   (Both "\" and "/" are supported as separators.)
 *
 * LIVE SYNC (OPTIONAL):
 *   If you add a Google Cloud Drive API v3 key below (restricted to your
 *   GitHub Pages domain), the website will fetch newly uploaded folders and
 *   videos live from Google Drive. Otherwise, it uses data/projects.json.
 */
window.PORTFOLIO_CONFIG = {
  brandName: "TUAN MA",
  roleLine: "VFX Designer · Motion Designer · Game Animator",
  email: "matuan2098@gmail.com",
  githubUrl: "https://github.com/TuanMA68",
  location: "Vietnam",

  // Google Drive Portfolio root folder
  driveFolderId: "1C_W38FLM1mhPtvthJ7Z8APwktRCrh8Fs",
  driveFolderUrl: "https://drive.google.com/drive/folders/1C_W38FLM1mhPtvthJ7Z8APwktRCrh8Fs",

  // Optional: Add a Google Drive API v3 key to auto-sync live from Drive
  driveApiKey: "",

  // Featured hero showreel video (Drive file ID)
  heroReel: {
    fileId: "1zVLV3Ayo1f0Ya-HKBavZoOsUIDg-nBNU",
    title: "Showreel — VFX & Game Motion",
    client: "WallPaper",
    mimeType: "video/mp4"
  }
};

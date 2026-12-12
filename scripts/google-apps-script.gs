/**
 * Google Apps Script — Live Portfolio Sync for tuanma68.github.io
 *
 * HƯỚNG DẪN CÀI ĐẶT (1 phút, miễn phí 100%):
 * 1. Mở https://script.google.com/ -> bấm "New project"
 * 2. Xóa code mặc định, dán toàn bộ đoạn code này vào và bấm Save (Ctrl+S)
 * 3. Bấm "Deploy" (góc trên bên phải) -> "New deployment"
 * 4. Chọn Type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 5. Bấm "Deploy" -> cấp quyền truy cập Google Drive -> copy "Web app URL"
 * 6. Dán URL đó vào `driveAppsScriptUrl` trong file `js/config.js` (hoặc gửi lại để mình gắn giúp!)
 */

const ROOT_FOLDER_ID = "1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA";
const PLAYABLE_EXT = /\.(mp4|webm|mov|m4v|gif)$/i;

function doGet(e) {
  const cache = CacheService.getScriptCache();
  const bypass = e && e.parameter && e.parameter.refresh === "1";

  if (!bypass) {
    const cached = cache.get("portfolio_v1");
    if (cached) {
      return ContentService.createTextOutput(cached)
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const files = [];
  walkFolder(root, [], files);

  const payload = JSON.stringify({
    folderId: ROOT_FOLDER_ID,
    syncedAt: new Date().toISOString(),
    files: files
  });

  // Cache 60 seconds for fast page loads while staying near-realtime
  try {
    cache.put("portfolio_v1", payload, 60);
  } catch (err) {
    // Ignore if payload exceeds 100KB cache limit
  }

  return ContentService.createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function walkFolder(folder, path, results) {
  const fileIter = folder.getFiles();
  while (fileIter.hasNext()) {
    const file = fileIter.next();
    const name = file.getName();
    const mime = file.getMimeType() || "";
    if (mime.indexOf("video/") === 0 || mime === "image/gif" || PLAYABLE_EXT.test(name)) {
      results.push({
        id: file.getId(),
        name: name,
        mimeType: mime,
        path: path
      });
    }
  }

  const subIter = folder.getFolders();
  while (subIter.hasNext()) {
    const sub = subIter.next();
    walkFolder(sub, path.concat([sub.getName()]), results);
  }
}

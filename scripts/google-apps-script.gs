/**
 * Google Apps Script — Live Portfolio & CV Sync for tuanma68.github.io
 *
 * Tự động quét:
 *  - Video/GIF trong Animation/, Motion/, Tools/
 *  - File PDF trong CV/EN/ và CV/VIE/ (kèm modifiedTime để luôn lấy bản mới nhất)
 *
 * CẬP NHẬT TRONG APPS SCRIPT:
 * 1. Mở lại dự án tại https://script.google.com/ -> dán đè toàn bộ code này -> bấm Save (Ctrl+S)
 * 2. Bấm "Deploy" -> "Manage deployments" -> biểu tượng bút chì (Edit)
 * 3. Ở mục "Version" chọn "New version" -> bấm "Deploy" (giữ nguyên link cũ!)
 */

const ROOT_FOLDER_ID = "1If3FrrYsSSnuJA1UZ4C0iJ1W3CzapoIA";
const ALLOWED_EXT = /\.(mp4|webm|mov|m4v|gif|pdf)$/i;

function doGet(e) {
  const cache = CacheService.getScriptCache();
  const bypass = e && e.parameter && e.parameter.refresh === "1";

  if (!bypass) {
    const cached = cache.get("portfolio_v2");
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

  try {
    cache.put("portfolio_v2", payload, 60);
  } catch (err) {}

  return ContentService.createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function walkFolder(folder, path, results) {
  const fileIter = folder.getFiles();
  while (fileIter.hasNext()) {
    const file = fileIter.next();
    const name = file.getName();
    const mime = file.getMimeType() || "";
    const isMedia = mime.indexOf("video/") === 0 || mime === "image/gif";
    const isPdf = mime === "application/pdf";

    if (isMedia || isPdf || ALLOWED_EXT.test(name)) {
      results.push({
        id: file.getId(),
        name: name,
        mimeType: mime,
        modifiedTime: file.getLastUpdated().toISOString(),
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

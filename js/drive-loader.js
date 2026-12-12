/**
 * Google Drive Portfolio Loader & Naming Convention Parser
 *
 * Convention:
 *   - Top-level folder name inside Portfolio/  => Client Name
 *   - File name: "<Project Name>\<Project Description>.<ext>"
 *     (Also supports "/" as a fallback separator.)
 *
 * Example:
 *   Folder: "Build Studio"
 *   File:   "Build Hone Outsmart\one of pj i make for game to marketing in socia media.mp4"
 *   Parsed:
 *     client      = "Build Studio"
 *     projectName = "Build Hone Outsmart"
 *     description = "one of pj i make for game to marketing in socia media"
 */
(function (global) {
  const PLAYABLE_MIME_PREFIXES = ["video/", "image/gif"];
  const PLAYABLE_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".gif"];

  function isPlayableMedia(file) {
    const mime = (file.mimeType || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    if (PLAYABLE_MIME_PREFIXES.some((p) => mime.startsWith(p))) return true;
    return PLAYABLE_EXTENSIONS.some((ext) => name.endsWith(ext));
  }

  function cleanLabel(str) {
    return (str || "")
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripExtension(filename) {
    return (filename || "").replace(/\.[^/.]+$/, "");
  }

  function getMediaKind(file) {
    const mime = (file.mimeType || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    if (mime === "image/gif" || name.endsWith(".gif")) return "gif";
    return "video";
  }

  /**
   * Parses a Drive file entry into a structured portfolio project object
   * following the user's folder/filename convention.
   */
  function parseDriveFile(file) {
    const path = Array.isArray(file.path) && file.path.length > 0 ? file.path : ["Selected"];
    const clientRaw = path[0];
    const client = cleanLabel(clientRaw);
    const subFolders = path.slice(1).filter((seg) => !/^.*gif$/i.test(seg.trim()));

    const baseName = stripExtension(file.name || "");
    const kind = getMediaKind(file);

    let projectName = "";
    let description = "";
    let usedConvention = false;

    // Primary convention: "\" separator (and "/" fallback)
    const backslashIdx = baseName.indexOf("\\");
    const slashIdx = baseName.indexOf("/");
    const sepIdx = backslashIdx !== -1 ? backslashIdx : slashIdx;

    if (sepIdx !== -1) {
      projectName = baseName.slice(0, sepIdx).trim();
      description = baseName.slice(sepIdx + 1).trim();
      usedConvention = true;
    } else {
      // Graceful fallback for existing files not yet renamed with "\"
      const cleanedBase = cleanLabel(baseName);
      if (subFolders.length > 0) {
        const subLabel = cleanLabel(subFolders.join(" — "))
          .replace(/^(\d+)\.(\S)/, "$1. $2")
          .replace(/\bGragon\b/i, "Dragon");
        projectName = `${subLabel} · ${cleanedBase}`;
        description =
          kind === "gif"
            ? `Character animation & VFX loop crafted for ${client}.`
            : `Game motion & visual effects production for ${client}.`;
      } else {
        const isNumericId = /^\d{6,}$/.test(cleanedBase);
        projectName = isNumericId
          ? `${client} Reel`
          : cleanedBase.replace(/^Atack$/i, "Attack");
        description =
          kind === "gif"
            ? `Real-time character VFX & animation loop for ${client}.`
            : `Game VFX, motion graphics & marketing animation for ${client}.`;
      }
    }

    const id = file.id;
    return {
      id,
      clientRaw,
      client,
      projectName,
      description,
      usedConvention,
      kind,
      fileName: file.name,
      featured: Boolean(file.featured),
      // Google Drive direct embed & thumbnail endpoints (requires "Anyone with the link")
      previewUrl: `https://drive.google.com/file/d/${id}/preview`,
      viewUrl: `https://drive.google.com/file/d/${id}/view`,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w1200`,
      gifUrl: `https://lh3.googleusercontent.com/d/${id}`
    };
  }

  /**
   * Recursively fetches playable files from a public Google Drive folder
   * when an API key is configured.
   */
  async function fetchLiveFromDrive(folderId, apiKey, currentPath = []) {
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent("files(id,name,mimeType)");
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=100&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Drive API error: ${res.status}`);
    }
    const data = await res.json();
    const items = data.files || [];
    const results = [];

    for (const item of items) {
      if (item.mimeType === "application/vnd.google-apps.folder") {
        const nested = await fetchLiveFromDrive(item.id, apiKey, [...currentPath, item.name]);
        results.push(...nested);
      } else if (isPlayableMedia(item)) {
        results.push({
          id: item.id,
          name: item.name,
          mimeType: item.mimeType,
          path: currentPath,
          featured: currentPath.length <= 1
        });
      }
    }
    return results;
  }

  /**
   * Loads portfolio items: tries live Drive API if key is set,
   * otherwise loads pre-synced data/projects.json.
   */
  async function loadPortfolioProjects(config) {
    let rawFiles = [];
    let source = "manifest";

    if (config && config.driveApiKey && config.driveFolderId) {
      try {
        rawFiles = await fetchLiveFromDrive(config.driveFolderId, config.driveApiKey);
        source = "live-drive";
      } catch (err) {
        console.warn("[DriveLoader] Live Drive sync failed, falling back to data/projects.json:", err);
      }
    }

    if (rawFiles.length === 0) {
      const res = await fetch("data/projects.json");
      if (!res.ok) throw new Error("Failed to load data/projects.json");
      const json = await res.json();
      rawFiles = (json.files || []).filter(isPlayableMedia);
      source = "manifest";
    }

    const projects = rawFiles.map(parseDriveFile);

    // Deduplicate identical fallback titles (e.g. multiple numeric MP4 files in one folder)
    const titleCounts = new Map();
    projects.forEach((p) => {
      const key = `${p.client}::${p.projectName}`;
      titleCounts.set(key, (titleCounts.get(key) || 0) + 1);
    });
    const seenIndex = new Map();
    projects.forEach((p) => {
      const key = `${p.client}::${p.projectName}`;
      if (!p.usedConvention && titleCounts.get(key) > 1) {
        const idx = (seenIndex.get(key) || 0) + 1;
        seenIndex.set(key, idx);
        p.projectName = `${p.projectName} ${String(idx).padStart(2, "0")}`;
      }
    });

    return { projects, source };
  }

  global.DrivePortfolio = {
    parseDriveFile,
    loadPortfolioProjects
  };
})(window);

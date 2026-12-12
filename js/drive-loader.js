/**
 * Google Drive Portfolio Loader & Naming Convention Parser
 *
 * Folder Structure:
 *   - Top-level folder: "Animation" or "Motion_VFX" => Category
 *   - Reel videos: "Reel\animation.mp4", "Reel\motion.mp4" => Hero Reels
 *   - Nested client folder => Client Name (skipping structural wrappers like
 *     "2d_Animation", "Portfolio", "Game_Motion")
 *   - File name: "<Project Name>\<Project Description>.<ext>"
 *     (Supports both "\" and "/" as separators.)
 */
(function (global) {
  const PLAYABLE_MIME_PREFIXES = ["video/", "image/gif"];
  const PLAYABLE_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".gif"];
  const WRAPPER_FOLDERS = new Set([
    "2d_animation",
    "portfolio",
    "game_motion"
  ]);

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

  function formatCategory(raw) {
    const norm = (raw || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (norm.includes("motion") || norm.includes("vfx")) return "Motion & VFX";
    if (norm.includes("animation")) return "Animation";
    return cleanLabel(raw || "Selected");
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

  function isReelFilename(baseName) {
    return /^reel\s*[\\/]/i.test((baseName || "").trim());
  }

  function parseDriveFile(file) {
    const path = Array.isArray(file.path) && file.path.length > 0 ? file.path : ["Selected"];
    const categoryRaw = path[0];
    const category = formatCategory(categoryRaw);

    const baseName = stripExtension(file.name || "");
    const kind = getMediaKind(file);
    const isReel = isReelFilename(baseName);

    // Extract client folder & optional subfolders inside the category
    const innerPath = path.slice(1).filter((seg) => !WRAPPER_FOLDERS.has(seg.toLowerCase().trim()));
    const clientRaw = innerPath.length > 0 ? innerPath[0] : categoryRaw;
    const client = cleanLabel(clientRaw)
      .replace(/^3D animation$/i, "3D Animation")
      .replace(/^Wolfoo game$/i, "Wolfoo Game")
      .replace(/^Card game$/i, "Card Game");

    const subFolders = innerPath
      .slice(1)
      .filter((seg) => !/^.*gif$/i.test(seg.trim()));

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
      const cleanedBase = cleanLabel(baseName)
        .replace(/^\d{6}\s+/, "")
        .replace(/^Atack$/i, "Attack");

      if (subFolders.length > 0) {
        const subLabel = cleanLabel(subFolders.join(" — "))
          .replace(/^(\d+)\.(\S)/, "$1. $2")
          .replace(/\bGragon\b/i, "Dragon");
        projectName = `${subLabel} · ${cleanedBase}`;
        description =
          kind === "gif"
            ? `Character animation & VFX loop crafted for ${client}.`
            : `${category} production for ${client}.`;
      } else {
        const isNumericId = /^\d{6,}$/.test(cleanedBase);
        projectName = isNumericId ? `${client} Reel` : cleanedBase;
        description =
          category === "Motion & VFX"
            ? `Game motion graphics & visual effects produced for ${client}.`
            : kind === "gif"
              ? `Real-time character animation & FX loop for ${client}.`
              : `Game & character animation showcase for ${client}.`;
      }
    }

  const LOCAL_PREVIEW_IDS = new Set([
    "1AzXgeTszfkNBnTHL9E9-g80zCdpFh1N8",
    "1EVbzHWg83ktvcsO9siBOV2W53mvWRyM2",
    "1FyTURkQMFp0Smyon6h7SyJOfFWIdFHR6",
    "1HClU_bpakZIqpG7FgET1aMBt80nxn803",
    "1ieC2DTH9fR5mKSLxY3YE1Hb9_ij-B8Ul",
    "1Ifn_naZ33vPBLIDixEn0OToMwNyljzbX",
    "1NYveYz-qug6qza9dsPqbTYoAvs-IbnZS",
    "1oMTCa88han32TRZOe8E7KMywx5-dHcwU",
    "1p78GHUSIREjYPikWZD7rS4ff2amBXToB",
    "1zVLV3Ayo1f0Ya-HKBavZoOsUIDg-nBNU"
  ]);

  function getHoverPreviewUrl(id, kind) {
    if (kind === "gif") return `https://lh3.googleusercontent.com/d/${id}`;
    if (LOCAL_PREVIEW_IDS.has(id)) return `assets/previews/${id}.mp4`;
    return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
  }

    const id = file.id;
    return {
      id,
      categoryRaw,
      category,
      clientRaw,
      client,
      projectName,
      description,
      usedConvention,
      isReel,
      kind,
      fileName: file.name,
      featured: Boolean(file.featured),
      previewUrl: `https://drive.google.com/file/d/${id}/preview`,
      viewUrl: `https://drive.google.com/file/d/${id}/view`,
      directVideoUrl: `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
      hoverPreviewUrl: getHoverPreviewUrl(id, kind),
      thumbnailUrl: `https://lh3.googleusercontent.com/d/${id}=w1000`,
      thumbnailFallbackUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w1000`,
      gifUrl: `https://lh3.googleusercontent.com/d/${id}`
    };
  }

  async function fetchLiveFromDrive(folderId, apiKey, currentPath = []) {
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent("files(id,name,mimeType)");
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=100&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Drive API error: ${res.status}`);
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
          featured: currentPath.length <= 2
        });
      }
    }
    return results;
  }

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

    const parsed = rawFiles.map(parseDriveFile);
    const reels = parsed.filter((p) => p.isReel);
    const projects = parsed.filter((p) => !p.isReel);

    // Deduplicate identical fallback titles per client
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

    return { projects, reels, source };
  }

  global.DrivePortfolio = {
    parseDriveFile,
    loadPortfolioProjects
  };
})(window);

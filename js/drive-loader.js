/**
 * Google Drive Portfolio Loader & Naming Convention Parser
 *
 * Supported Conventions:
 *   1. Top-level folder: "Animation" or "Motion" => Category
 *   2. Reel videos: "Reel\animation.mp4", "Reel\motion.mp4" => Hero Reels
 *   3. Client folder: "<Client Name>" or "<Client Name>\<Client Description>"
 *      (e.g. "Kakao\ make game Motion for Korean customer")
 *   4. File name: "<Project Name>\<Project Description>.<ext>"
 *      (Supports both "\" and "/" as separators.)
 */
(function (global) {
  const PLAYABLE_MIME_PREFIXES = ["video/", "image/gif"];
  const PLAYABLE_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".gif"];
  const WRAPPER_FOLDERS = new Set([
    "2d_animation",
    "portfolio",
    "game_motion"
  ]);

  const LOCAL_PREVIEW_IDS = new Set([
    "1-xKDoKlPw0kRysDXIYRx8Ebt6CgV3mKt",
    "10I8uWGsU_pAFQvuBHGHVKEMM9YQcYgL-",
    "11O-Hr415OLJneq-RS7eAPJ6Y4mf3O_5Y",
    "13Rw_rJZKPuAxlG0Jrl6cqU7e6w4ZLoc3",
    "13d9sN6S3egzaBfplrL_Sya20WWa4s9fr",
    "18OP8BHO1FCapl4BCx0IVwLYSii8dQfWr",
    "18xI3qMTBYbjZ8SUZw3EqxXhSRiOsO2fF",
    "1Ah6k7Nm9g-wCUnOCJVZoSZqa8Qy4vzz6",
    "1AzXgeTszfkNBnTHL9E9-g80zCdpFh1N8",
    "1BdML3DjQGHThcixPVPwGrXy8mCF2Jt40",
    "1BqzaKRN1-CqKd7gVy4GTJeVjGTcaezxq",
    "1C2oT-HYg_4YRjUuvrgA7kl5KmIaTVL5l",
    "1CX9Si8pQDA-szmBIT4FnMEDMhaXAVN_d",
    "1ChNehDYBcZ39PX8e4U6hK3x-8xM6_mz5",
    "1DVCtYXxAL9SbqcOluEat_uLbC1KRTgDE",
    "1EVbzHWg83ktvcsO9siBOV2W53mvWRyM2",
    "1FyTURkQMFp0Smyon6h7SyJOfFWIdFHR6",
    "1HClU_bpakZIqpG7FgET1aMBt80nxn803",
    "1I6ixaehHb1Bd5cVgx3DiD8im2kCNIEt3",
    "1Ifn_naZ33vPBLIDixEn0OToMwNyljzbX",
    "1J8jUBpoLLKlTC5X4rs57J4FZwkHqfQhY",
    "1KNyGSK38r5OuQpxidP0GkAWYhteD0HXX",
    "1MI6U3PQllRiWHpcFpYzFrZiWA3uUipIp",
    "1NYveYz-qug6qza9dsPqbTYoAvs-IbnZS",
    "1Nc0l6yXWPELZtltiDKl2i6K3Ed7Ekm7o",
    "1Q5qixUOuYpXms5Wodrki0hFWBvDVn-Bp",
    "1RFhTHfWCnXX2D0nh2s27uWHH1tbt3WQ2",
    "1SqAhNdSQLJmD92NcLTKrRxm3obiNHY3k",
    "1Sts9lIdastZjyDEhtKASh9v-evt1pZSc",
    "1Tc9ym1QgcPsE3PLMtsALAyhezAomO2rI",
    "1YzD-TX8dDK6pUjQqVScsbTtx4Apcz7mS",
    "1_B4_b8o6atm_iaCF18ZrWgh1mCb9Z1rV",
    "1_X94dyef3j1zJiloQnC3Lq-CFYliWMdD",
    "1dF86-qfHh7siVBbnR2YvvJPNJ9dmgsum",
    "1d_wX8_ohinX3P9KL0QZ-XgJsZ6N2E0Al",
    "1dpxqPpgHQoJxtHhxYJS9TtJgiqFnOXWr",
    "1e3SMeJaFSh7xBzHVbXDopNHO9EJGLuXR",
    "1fQEV378q9UvScjtuPMF2hIWuKZstWp_x",
    "1gc7djWz_OkNBxjwxyBtgLT6tbrZhuSUF",
    "1grkzzOcjh_4YW6uXvmVFwcL3jy79tdlR",
    "1hnlOgpiEo6wG-r3Vgv2kQEo57hOuRPYh",
    "1ieC2DTH9fR5mKSLxY3YE1Hb9_ij-B8Ul",
    "1ip0nIwPQC4Thu43E2xXmhlGUphcDuW3-",
    "1oMTCa88han32TRZOe8E7KMywx5-dHcwU",
    "1oY959VguMhw8c3i5NF5_c0RQkCW1kWuJ",
    "1obQCPapUHX8e6a-Smvz9EocISETTEKu7",
    "1p78GHUSIREjYPikWZD7rS4ff2amBXToB",
    "1pClqXfUDECwSq3ar-gednO7ltoaHRMhI",
    "1pI148lqWguo7CfdeS80DfNhQ_D-5iS8x",
    "1pIsN_ZQjhxKynhA5lPe8BF-ALZLKETbt",
    "1qHypg2NQhxtuzCDSTJNa36CwmGcBRRVZ",
    "1rE0ux_Kf4CrXV609m2PFZr6otd3KcvX8",
    "1tztMdq-eyKHDRQoWQRbpdnJ0QARkp3Z0",
    "1uLN6SQsBmqJd1gXfTx1h7NLUspefRKmK",
    "1v9_vIue4xf3N_UreuSDEWT0NnkHDVK1K",
    "1vjlnOEBgMia23Zackz3FZJm05fKbDwFK",
    "1w2DwVUGVCpi911GaowKAGmjSdP9ZGeHq",
    "1x0FWuEvUDgrZZj7Q9TgK4pM41IIqj6bM",
    "1yor1rgdug9vTnxp1uFb52cBJ5rvX5whg",
    "1zD972kAz9OQ9bbFZ9Qoy0t-jRcMDPpYm",
    "1zVLV3Ayo1f0Ya-HKBavZoOsUIDg-nBNU",
    "1A97h5kdYLsbQ7wvPeEpNHJZ1y0euZTzq",
    "1CkCsYRO98IMMAFvnzUbHCD7A27zfbBEJ",
    "1G3u75NV0XNe7VvIlZ0s8MlBaawcemmSN",
    "1umd4QLN0kAyj_9rfkkhrc0Juvx5YLwZi"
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

  function splitConvention(str) {
    const raw = String(str || "");
    const backslashIdx = raw.indexOf("\\");
    if (backslashIdx !== -1) {
      return {
        name: raw.slice(0, backslashIdx).trim(),
        desc: raw.slice(backslashIdx + 1).trim(),
        hasSeparator: true
      };
    }
    // Only split on "/" if it is not part of a URL (https://...)
    const withoutUrls = raw.replace(/https?:\/\/\S+/gi, "");
    if (withoutUrls.includes("/")) {
      const slashIdx = raw.indexOf("/");
      return {
        name: raw.slice(0, slashIdx).trim(),
        desc: raw.slice(slashIdx + 1).trim(),
        hasSeparator: true
      };
    }
    return { name: raw.trim(), desc: "", hasSeparator: false };
  }

  function extractExternalUrl(text) {
    const m = String(text || "").match(/https?:\/\/[^\s]+/i);
    return m ? m[0] : "";
  }

  function formatCategory(raw) {
    const norm = (raw || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (norm.includes("tool") || norm.includes("script")) return "Tools";
    if (norm.includes("motion") || norm.includes("vfx")) return "Motion";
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

  function cleanSubFolder(seg) {
    const stripped = String(seg || "")
      .replace(/[_\s]*gif$/i, "")
      .replace(/_/g, " ")
      .trim();
    if (!stripped) return "";
    const fixed = stripped
      .replace(/^(\d+)\.(\S)/, "$1. $2")
      .replace(/\bGragon\b/i, "Dragon")
      .replace(/\bmokey\b/i, "Monkey");
    return fixed.charAt(0).toUpperCase() + fixed.slice(1);
  }

  const LOCAL_REEL_IDS = new Set([
    "1Y7p-sIys4At6nuu3dwDN111rSZOni2eJ",
    "1UbHHPtYDWLK1-1NOBzA8lUb65yJofm-4",
    "1X6JWsRlZ1AP3lCKtbE94eNf8DV8PCqvt"
  ]);

  function isMobileClient() {
    if (typeof global.__IS_MOBILE_CLIENT__ === "boolean") return global.__IS_MOBILE_CLIENT__;
    try {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const saveData = Boolean(conn && (conn.saveData || /(^2g|^slow-2g|^3g)$/i.test(conn.effectiveType || "")));
      return (
        saveData ||
        (global.matchMedia && global.matchMedia("(max-width: 768px)").matches) ||
        (global.matchMedia && global.matchMedia("(pointer: coarse)").matches) ||
        /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "")
      );
    } catch (_) {
      return false;
    }
  }

  function getHoverPreviewUrl(id, kind) {
    if (kind === "gif") return `https://lh3.googleusercontent.com/d/${id}`;
    if (LOCAL_PREVIEW_IDS.has(id)) {
      return isMobileClient() ? `assets/previews/mobile/${id}.mp4` : `assets/previews/${id}.mp4`;
    }
    return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
  }

  function getReelVideoUrl(id) {
    if (LOCAL_REEL_IDS.has(id)) {
      return isMobileClient() ? `assets/reels/mobile/${id}.mp4` : `assets/reels/${id}.mp4`;
    }
    return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
  }

  function parseDriveFile(file) {
    const path = Array.isArray(file.path) && file.path.length > 0 ? file.path : ["Selected"];
    const categoryRaw = path[0];
    const category = formatCategory(categoryRaw);

    const baseName = stripExtension(file.name || "");
    const kind = getMediaKind(file);
    // Rule: Any video placed directly inside a top-level folder (Animation/, Motion/, Tools/)
    // is automatically treated as that folder's Hero Reel!
    const isTopLevelDirectVideo = path.length === 1 && kind === "video";
    const isReel = isTopLevelDirectVideo || isReelFilename(baseName);

    // Extract client folder & optional folder-level description ("Client\Description")
    const innerPath = path.slice(1).filter((seg) => !WRAPPER_FOLDERS.has(seg.toLowerCase().trim()));
    const clientSegment = innerPath.length > 0 ? innerPath[0] : categoryRaw;
    const parsedFolder = splitConvention(clientSegment);

    const clientRaw = parsedFolder.name;
    const folderDescription = parsedFolder.desc;
    const client = cleanLabel(clientRaw)
      .replace(/^3D animation$/i, "3D Animation")
      .replace(/^UI animation$/i, "UI Animation")
      .replace(/^Wolfoo game$/i, "Wolfoo Game")
      .replace(/^Card game$/i, "Card Game")
      .replace(/^Tools$/i, "AE Tools");

    const subFolders = innerPath
      .slice(1)
      .map(cleanSubFolder)
      .filter(Boolean);

    const parsedFile = splitConvention(baseName);
    let projectName = "";
    let description = "";
    let usedConvention = false;

    if (parsedFile.hasSeparator) {
      projectName = parsedFile.name;
      description = parsedFile.desc || folderDescription;
      usedConvention = true;
    } else {
      const cleanedBase = cleanLabel(baseName)
        .replace(/^\d{6}\s+/, "")
        .replace(/^Atack$/i, "Attack");

      if (subFolders.length > 0) {
        projectName = `${subFolders.join(" — ")} · ${cleanedBase}`;
      } else {
        const isNumericId = /^-?\d{6,}$/.test(cleanedBase);
        projectName = isNumericId ? `${client} Reel` : cleanedBase;
      }

      if (folderDescription) {
        description = folderDescription;
      } else {
        description =
          category === "Tools"
            ? `After Effects script & workflow tool developed by Tuan MA.`
            : category === "Motion"
              ? `Game motion graphics & visual effects produced for ${client}.`
              : kind === "gif"
                ? `Real-time character animation & FX loop for ${client}.`
                : `Game & character animation showcase for ${client}.`;
      }
    }

    const externalUrl = extractExternalUrl(description) || extractExternalUrl(folderDescription);
    if (externalUrl && description.trim() === externalUrl) {
      description =
        category === "Tools"
          ? "After Effects script & workflow tool — available on Gumroad."
          : `Project showcase — ${externalUrl}`;
    }

    const id = file.id;
    const thumbSize = isMobileClient() ? "w640" : "w1600";
    const modifiedTime = file.modifiedTime || file.createdTime || "";
    const modifiedMs = modifiedTime ? Date.parse(modifiedTime) || 0 : 0;
    return {
      id,
      categoryRaw,
      category,
      clientRaw,
      client,
      projectName,
      description,
      externalUrl,
      usedConvention,
      isReel,
      kind,
      fileName: file.name,
      modifiedTime,
      modifiedMs,
      featured: Boolean(file.featured),
      previewUrl: `https://drive.google.com/file/d/${id}/preview`,
      viewUrl: `https://drive.google.com/file/d/${id}/view`,
      directVideoUrl: `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
      reelVideoUrl: getReelVideoUrl(id),
      hoverPreviewUrl: getHoverPreviewUrl(id, kind),
      thumbnailUrl: `https://lh3.googleusercontent.com/d/${id}=${thumbSize}`,
      thumbnailFallbackUrl: `https://drive.google.com/thumbnail?id=${id}&sz=${thumbSize}`,
      gifUrl: `https://lh3.googleusercontent.com/d/${id}`
    };
  }

  async function fetchLiveFromDrive(folderId, apiKey, currentPath = []) {
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent("files(id,name,mimeType,modifiedTime)");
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

  function isCvPdf(file) {
    const path = Array.isArray(file.path) ? file.path : [];
    if (path.length === 0 || String(path[0] || "").trim().toLowerCase() !== "cv") {
      return false;
    }
    const mime = (file.mimeType || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    return mime === "application/pdf" || name.endsWith(".pdf");
  }

  function extractCvFromFiles(allFiles) {
    const pdfs = (allFiles || []).filter(isCvPdf);
    if (pdfs.length === 0) return null;

    // Sort newest first if modifiedTime is present
    pdfs.sort((a, b) => {
      const ta = a.modifiedTime ? Date.parse(a.modifiedTime) : 0;
      const tb = b.modifiedTime ? Date.parse(b.modifiedTime) : 0;
      return tb - ta;
    });

    const cv = {};
    pdfs.forEach((f) => {
      const sub = String((f.path && f.path[1]) || "").trim().toLowerCase();
      const nameLow = String(f.name || "").toLowerCase();

      const isEn = sub === "en" || sub === "eng" || sub === "english" || (!sub && /_en\.pdf$/i.test(nameLow));
      const isVi = sub === "vie" || sub === "vi" || sub === "vn" || sub === "vietnamese" || (!sub && /_(vn|vi|vie)\.pdf$/i.test(nameLow));

      if (isEn && !cv.en) {
        cv.en = { id: f.id, name: f.name, label: "English" };
      } else if (isVi && !cv.vi) {
        cv.vi = { id: f.id, name: f.name, label: "Tiếng Việt" };
      }
    });

    return cv.en || cv.vi ? cv : null;
  }

  function notifyCvUpdate(allFiles) {
    const cv = extractCvFromFiles(allFiles);
    if (!cv) return;
    try {
      localStorage.setItem("tuanma_cv_live_v1", JSON.stringify(cv));
    } catch (_) {}
    window.dispatchEvent(new CustomEvent("portfolio-cv-updated", { detail: cv }));
  }

  async function fetchLiveFromAppsScript(scriptUrl) {
    const res = await fetch(scriptUrl, { redirect: "follow" });
    if (!res.ok) throw new Error(`Apps Script error: ${res.status}`);
    const data = await res.json();
    const files = Array.isArray(data) ? data : data.files || [];
    notifyCvUpdate(files);
    return files.filter((f) => isPlayableMedia(f) && !isCvPdf(f));
  }

  function finalizeFiles(rawFiles, source) {
    const parsed = rawFiles.map(parseDriveFile);
    const reels = parsed.filter((p) => p.isReel);
    const projects = parsed.filter((p) => !p.isReel);

    if (source === "live-drive") {
      const seenClients = new Set();
      projects.forEach((p) => {
        const key = `${p.category}::${p.client}`;
        if (!seenClients.has(key)) {
          seenClients.add(key);
          p.featured = true;
        }
      });
    }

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

  const CACHE_KEY = "tuanma_portfolio_live_v1";

  function readCachedLiveFiles() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.files) && parsed.files.length > 0) {
        return parsed.files.filter((f) => isPlayableMedia(f) && !isCvPdf(f));
      }
    } catch (_) {}
    return null;
  }

  function writeCachedLiveFiles(files) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), files }));
    } catch (_) {}
  }

  /**
   * Instant-first loader:
   * 1. Immediately returns cached live data (or fast static data/projects.json)
   *    so the page renders in <100ms without waiting for Google Apps Script.
   * 2. Silently refreshes from Google Apps Script in the background and calls
   *    onLiveUpdate(result) if anything changed on Google Drive.
   */
  async function loadPortfolioProjects(config, onLiveUpdate) {
    let initialFiles = readCachedLiveFiles();
    let initialSource = initialFiles ? "live-drive" : "manifest";

    if (!initialFiles) {
      const res = await fetch("data/projects.json");
      if (!res.ok) throw new Error("Failed to load data/projects.json");
      const json = await res.json();
      initialFiles = (json.files || []).filter((f) => isPlayableMedia(f) && !isCvPdf(f));
      initialSource = "manifest";
    }

    const initialResult = finalizeFiles(initialFiles, initialSource);
    const initialSig = JSON.stringify(initialFiles.map((f) => `${f.id}:${f.name}:${(f.path || []).join("/")}`));

    // Non-blocking background sync with live Google Drive
    if (config && (config.driveAppsScriptUrl || (config.driveApiKey && config.driveFolderId))) {
      (async () => {
        try {
          const liveFiles = config.driveAppsScriptUrl
            ? await fetchLiveFromAppsScript(config.driveAppsScriptUrl)
            : await fetchLiveFromDrive(config.driveFolderId, config.driveApiKey);

          if (liveFiles && liveFiles.length > 0) {
            writeCachedLiveFiles(liveFiles);
            const liveSig = JSON.stringify(liveFiles.map((f) => `${f.id}:${f.name}:${(f.path || []).join("/")}`));
            if (typeof onLiveUpdate === "function" && (liveSig !== initialSig || initialSource !== "live-drive")) {
              onLiveUpdate(finalizeFiles(liveFiles, "live-drive"));
            }
          }
        } catch (err) {
          console.warn("[DriveLoader] Background live sync skipped:", err);
        }
      })();
    }

    return initialResult;
  }

  global.DrivePortfolio = {
    parseDriveFile,
    loadPortfolioProjects
  };
})(window);

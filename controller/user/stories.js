import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import axios from "axios";
import { Stories } from "../../model/story.js";
import { User } from "../../model/user.js";

const PREVIEW_LIMIT_SECONDS = 45;
const PREVIEW_BUFFER_SECONDS = 15; // VBR safety headroom so playback never cuts off before 45.0s
const PREVIEW_HEADER_OVERHEAD_BYTES = 512 * 1024; // headroom for ID3 tags / metadata / cover art at start of file
const FALLBACK_PREVIEW_BYTES = 2 * 1024 * 1024; // ~2 MB fallback if duration metadata is missing
const MAX_STREAM_CHUNK_BYTES = 1024 * 1024; // Max 1 MB per HTTP response (prevents full-file single-GET download)

const ALLOWED_AUDIO_HOSTS = [
  "thesubset.org",
  "www.thesubset.org",
  "localhost",
  "127.0.0.1",
];

const isAllowedAudioOrigin = (req) => {
  const referer = req.headers.referer || req.headers.origin || "";
  if (!referer) return false;
  try {
    const { hostname } = new URL(referer);
    return (
      ALLOWED_AUDIO_HOSTS.includes(hostname) ||
      hostname.endsWith(".thesubset.org") ||
      hostname.endsWith(".vercel.app")
    );
  } catch {
    return false;
  }
};

/**
 * Parse "MM:SS" or "HH:MM:SS" duration string into total seconds
 */
const parseDurationToSeconds = (durationStr) => {
  if (!durationStr || typeof durationStr !== "string") return 0;
  const parts = durationStr
    .trim()
    .split(":")
    .map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

/**
 * Strip raw S3/CDN audio URL from public story payloads so it cannot be copied from DevTools/API
 */
const sanitizeStoryAudio = (storyObj) => {
  if (!storyObj) return storyObj;
  const plain =
    typeof storyObj.toObject === "function" ? storyObj.toObject() : { ...storyObj };
  const hasAudio = Boolean(plain.storyAudio?.url);
  plain.storyAudio = {
    hasAudio,
    duration: plain.storyAudio?.duration || "",
  };
  return plain;
};

/**
 * 👁️ Live Preview Endpoint (For Admin real-time preview of draft/unpublished stories)
 * Accessible only with a valid secret previewToken
 */
export const getStoryPreview = async (req, res) => {
  try {
    const { id } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(401).json({ message: "Preview token is required." });
    }

    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };

    const story = await Stories.findOne(query)
      .populate("categories", "name position")
      .populate("storyType", "name position")
      .populate("author", "fullName username avatar bio")
      .populate("coverImage.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.content.image.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.leftContent.image.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.rightContent.image.discover", "title image thumbnail type sourceType source tags");

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    if (story.previewToken !== token) {
      return res.status(403).json({ message: "Invalid or expired preview token." });
    }

    return res.status(200).json({
      message: "Preview story fetched successfully.",
      data: sanitizeStoryAudio(story),
    });
  } catch (error) {
    console.error("Error fetching preview story:", error);
    return res.status(500).json({
      message: "Failed to fetch preview story.",
      error: error.message,
    });
  }
};

/**
 * 📰 Public Stories Listing (Only published stories)
 */
export const getPublicStories = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 12));
    const skip = (page - 1) * limit;

    const { category, tag, search, featured } = req.query;

    const filter = { status: "published" };

    if (category) {
      filter.categories = category;
    }

    if (tag) {
      filter.tags = tag;
    }

    if (featured === "true") {
      filter.isFeatured = true;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$or = [
        { title: searchRegex },
        { subtitle: searchRegex },
        { tags: searchRegex },
      ];
    }

    const [stories, total] = await Promise.all([
      Stories.find(filter)
        .select("-sections")
        .populate("categories", "name position")
      .populate("storyType", "name position")
        .populate("author", "fullName username avatar")
        .sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Stories.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Stories fetched successfully.",
      data: stories.map(sanitizeStoryAudio),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("Error fetching public stories:", error);
    return res.status(500).json({
      message: "Failed to fetch stories.",
      error: error.message,
    });
  }
};

/**
 * 📖 Public Single Story by Slug (Only published stories)
 */
export const getStoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const story = await Stories.findOneAndUpdate(
      { slug, status: "published" },
      { $inc: { viewsCount: 1 } },
      { new: true }
    )
      .populate("categories", "name position")
      .populate("storyType", "name position")
      .populate("author", "fullName username avatar bio")
      .populate("coverImage.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.content.image.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.leftContent.image.discover", "title image thumbnail type sourceType source tags")
      .populate("sections.rightContent.image.discover", "title image thumbnail type sourceType source tags");

    if (!story) {
      return res.status(404).json({ message: "Story not found or not yet published." });
    }

    return res.status(200).json({
      message: "Story fetched successfully.",
      data: sanitizeStoryAudio(story),
    });
  } catch (error) {
    console.error("Error fetching story by slug:", error);
    return res.status(500).json({
      message: "Failed to fetch story.",
      error: error.message,
    });
  }
};

/**
 * 🔖 Toggle Save / Unsave Story for logged-in user
 */
export const toggleSavedStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Please login to save stories." });
    }

    if (!mongoose.isValidObjectId(storyId)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Stories.findById(storyId);
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    const isAlreadySaved = story.savedByUsers?.some(
      (id) => (id?._id || id)?.toString() === userId.toString()
    );

    if (isAlreadySaved) {
      await Stories.findByIdAndUpdate(storyId, { $pull: { savedByUsers: userId } });
      await User.findByIdAndUpdate(userId, { $pull: { savedStories: storyId } });
      return res.status(200).json({ saved: false, message: "Story removed from saved" });
    }

    await Stories.findByIdAndUpdate(storyId, { $addToSet: { savedByUsers: userId } });
    await User.findByIdAndUpdate(userId, { $addToSet: { savedStories: storyId } });
    return res.status(200).json({ saved: true, message: "Story saved to your profile" });
  } catch (error) {
    console.error("Error toggling saved story:", error);
    return res.status(500).json({
      message: "Failed to update saved story.",
      error: error.message,
    });
  }
};

/**
 * 🔐 Issue a short-lived signed token for streaming a story's audio.
 * Raw S3/CDN audio URLs are never exposed to the browser.
 */
export const getStoryAudioToken = async (req, res) => {
  try {
    const { storyId } = req.params;
    const user = req.user;

    if (!user?._id) {
      return res.status(401).json({ message: "Please login to listen to this story." });
    }

    if (!mongoose.isValidObjectId(storyId)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Stories.findById(storyId)
      .select("storyAudio status")
      .lean();

    if (!story || !story.storyAudio?.url) {
      return res.status(404).json({ message: "Story audio not found." });
    }

    const isPaid = Boolean(
      user.isPaid ||
        user.isAdmin ||
        user.subscriptionStatus === "active" ||
        user.subscriptionStatus === "trialing"
    );

    const token = jwt.sign(
      {
        purpose: "story-audio",
        storyId: storyId.toString(),
        userId: user._id.toString(),
        isPaid,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.status(200).json({
      token,
      isPaid,
      previewLimitSeconds: PREVIEW_LIMIT_SECONDS,
      duration: story.storyAudio.duration || "",
    });
  } catch (error) {
    console.error("Error generating story audio token:", error);
    return res.status(500).json({
      message: "Failed to authorize audio stream.",
      error: error.message,
    });
  }
};

/**
 * 🎧 Authenticated Audio Stream Proxy
 * - Never exposes raw S3/CDN URL
 * - Paid users (or valid admin previewToken): full Range-based streaming
 * - Free users: hard server-side byte cap (~45s preview); Range requests past cap return 403
 */
export const streamStoryAudio = async (req, res) => {
  try {
    const { storyId } = req.params;
    const { token, previewToken } = req.query;

    // 1. Block opening audio URL directly in a browser tab / "Save As" navigation
    const secFetchDest = String(req.headers["sec-fetch-dest"] || "").toLowerCase();
    const secFetchMode = String(req.headers["sec-fetch-mode"] || "").toLowerCase();
    if (secFetchDest === "document" || secFetchMode === "navigate") {
      return res.status(403).json({
        message: "Direct audio access or downloading is not permitted.",
      });
    }

    // 2. Require request to originate from our own app (blocks pasted URLs & hotlinking)
    if (!isAllowedAudioOrigin(req)) {
      return res.status(403).json({
        message: "Unauthorized audio origin.",
      });
    }

    if (!mongoose.isValidObjectId(storyId)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Stories.findById(storyId)
      .select("storyAudio previewToken status")
      .lean();

    if (!story || !story.storyAudio?.url) {
      return res.status(404).json({ message: "Story audio not found." });
    }

    let isPaid = false;

    if (previewToken && story.previewToken && previewToken === story.previewToken) {
      // Valid admin live-preview token
      isPaid = true;
    } else if (token) {
      try {
        const decoded = jwt.verify(String(token), process.env.JWT_SECRET);
        if (
          decoded?.purpose !== "story-audio" ||
          decoded?.storyId !== storyId.toString()
        ) {
          return res.status(403).json({ message: "Invalid audio stream token." });
        }
        isPaid = Boolean(decoded.isPaid);
      } catch (err) {
        return res.status(401).json({ message: "Audio stream token expired or invalid." });
      }
    } else {
      return res.status(401).json({ message: "Authentication required to stream audio." });
    }

    const audioUrl = story.storyAudio.url;

    // Probe upstream file size & content type
    let totalSize = 0;
    let contentType = "audio/mpeg";
    try {
      const headRes = await axios.head(audioUrl, { timeout: 10000 });
      totalSize = Number(headRes.headers["content-length"] || 0);
      if (headRes.headers["content-type"]) {
        contentType = headRes.headers["content-type"];
      }
    } catch {
      // Fallback: probe first byte if HEAD is blocked by upstream
      const probeRes = await axios.get(audioUrl, {
        headers: { Range: "bytes=0-0" },
        responseType: "arraybuffer",
        timeout: 10000,
        validateStatus: (s) => s >= 200 && s < 400,
      });
      const cr = probeRes.headers["content-range"] || "";
      const match = cr.match(/\/(\d+)$/);
      totalSize = match
        ? Number(match[1])
        : Number(probeRes.headers["content-length"] || 0);
      if (probeRes.headers["content-type"]) {
        contentType = probeRes.headers["content-type"];
      }
    }

    if (!totalSize || totalSize <= 0) {
      return res.status(502).json({ message: "Unable to read audio stream metadata." });
    }

    // Calculate hard byte cap for non-paid users (with ID3 + VBR headroom so playback never cuts off before 45.0s)
    let maxAllowedBytes = totalSize;
    if (!isPaid) {
      const durationSec = parseDurationToSeconds(story.storyAudio.duration);
      if (durationSec > 0) {
        const bytesPerSec = totalSize / durationSec;
        const previewBytes =
          PREVIEW_HEADER_OVERHEAD_BYTES +
          Math.ceil(
            bytesPerSec * (PREVIEW_LIMIT_SECONDS + PREVIEW_BUFFER_SECONDS) * 1.2
          );
        maxAllowedBytes = Math.min(totalSize, Math.max(previewBytes, 256 * 1024));
      } else {
        maxAllowedBytes = Math.min(totalSize, FALLBACK_PREVIEW_BYTES);
      }
    }

    // Parse incoming Range header and enforce max chunk size per request
    const rangeHeader = req.headers.range;
    let start = 0;
    let end = Math.min(MAX_STREAM_CHUNK_BYTES - 1, maxAllowedBytes - 1);

    if (rangeHeader) {
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        start = match[1] ? parseInt(match[1], 10) : 0;
        const requestedEnd = match[2]
          ? parseInt(match[2], 10)
          : start + MAX_STREAM_CHUNK_BYTES - 1;

        if (start >= maxAllowedBytes) {
          return res.status(403).json({
            message: "Preview limit reached. Upgrade to SUB•SET PLUS for full access.",
          });
        }
        // Cap chunk to at most MAX_STREAM_CHUNK_BYTES so full file is never sent in one request
        end = Math.min(
          requestedEnd,
          start + MAX_STREAM_CHUNK_BYTES - 1,
          maxAllowedBytes - 1
        );
      }
    }

    if (start > end || start < 0) {
      res.setHeader("Content-Range", `bytes */${maxAllowedBytes}`);
      return res.status(416).end();
    }

    const chunkLength = end - start + 1;

    const upstreamRes = await axios.get(audioUrl, {
      headers: {
        Range: `bytes=${start}-${end}`,
      },
      responseType: "stream",
      timeout: 20000,
      validateStatus: (s) => s === 200 || s === 206,
    });

    // Always respond with 206 Partial Content chunked stream
    res.status(206);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Length", String(chunkLength));
    res.setHeader(
      "Content-Range",
      `bytes ${start}-${end}/${maxAllowedBytes}`
    );
    res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("X-Content-Type-Options", "nosniff");

    upstreamRes.data.pipe(res);

    req.on("close", () => {
      if (upstreamRes.data && typeof upstreamRes.data.destroy === "function") {
        upstreamRes.data.destroy();
      }
    });

    upstreamRes.data.on("error", (streamErr) => {
      console.error("Audio proxy stream error:", streamErr.message);
      if (!res.headersSent) {
        res.status(502).json({ message: "Audio stream interrupted." });
      } else {
        res.end();
      }
    });
  } catch (error) {
    console.error("Error streaming story audio:", error.message);
    if (!res.headersSent) {
      return res.status(500).json({
        message: "Failed to stream story audio.",
      });
    }
    res.end();
  }
};


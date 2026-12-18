import crypto from "crypto";
import { Stories } from "../../model/story.js";

/**
 * Helper: Generate unique slug from title
 */
const generateUniqueSlug = async (title, currentId = null) => {
  let baseSlug = (title || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!baseSlug) {
    baseSlug = "story";
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (currentId) {
      query._id = { $ne: currentId };
    }
    const existing = await Stories.findOne(query).select("_id");
    if (!existing) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// ➕ Create Story (Draft by default)
export const CreateStory = async (req, res) => {
  try {
    const {
      title,
      slug,
      subtitle,
      coverImage,
      storyAudio,
      readTime,
      categories,
      storyType,
      tags,
      authorType,
      guestAuthor,
      credits,
      sections,
      status,
      isFeatured,
      publishedAt,
      metaTitle,
      metaDescription,
      ogImage,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Story title is required." });
    }

    if (!categories || (Array.isArray(categories) && categories.length === 0)) {
      return res.status(400).json({ message: "At least one category is required." });
    }

    // Generate or validate unique slug
    const finalSlug = slug && slug.trim()
      ? await generateUniqueSlug(slug, null)
      : await generateUniqueSlug(title, null);

    const authorId = req.user?._id || req.user?.id || null;

    const newStory = new Stories({
      title: title.trim(),
      slug: finalSlug,
      subtitle: subtitle?.trim() || "",
      coverImage: {
        mediaType: coverImage?.mediaType || "image",
        sourceType: coverImage?.sourceType || "upload",
        discover: coverImage?.discover || null,
        url: coverImage?.url || "",
        thumbnail: coverImage?.thumbnail || "",
        alt: coverImage?.alt || "",
        caption: coverImage?.caption || "",
      },
      readTime: readTime || "3 min read",
      storyAudio: {
        url: storyAudio?.url || "",
        duration: storyAudio?.duration || "",
      },
      categories: Array.isArray(categories) ? categories : [categories],
      storyType: storyType || null,
      tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
      author: authorId,
      authorType: authorType || "Admin",
      guestAuthor: {
        name: guestAuthor?.name || "",
        avatar: guestAuthor?.avatar || "",
        bio: guestAuthor?.bio || "",
      },
      credits: Array.isArray(credits)
        ? credits
            .map((c) => ({
              name: String(c?.name || "").trim(),
              website: String(c?.website || "").trim(),
              social: String(c?.social || "").trim(),
            }))
            .filter((c) => c.name || c.website || c.social)
        : [],
      sections: Array.isArray(sections) ? sections : [],
      status: status || "draft",
      isFeatured: Boolean(isFeatured),
      publishedAt: status === "published" ? publishedAt || new Date() : publishedAt || null,
      previewToken: crypto.randomUUID(),
      metaTitle: metaTitle || "",
      metaDescription: metaDescription || "",
      ogImage: ogImage || coverImage?.url || "",
    });

    await newStory.save();

    return res.status(201).json({
      message: "Story created successfully.",
      data: newStory,
    });
  } catch (error) {
    console.error("Error creating story:", error);
    return res.status(500).json({
      message: "Failed to create story.",
      error: error.message,
    });
  }
};

// 📋 Get Stories (With pagination, search, status and category filtering)
export const GetStories = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const { status, category, search, sortBy, sortOrder } = req.query;

    const filter = {};

    // Filter by status (e.g., 'draft', 'published', etc.)
    if (status && status !== "all") {
      filter.status = status;
    }

    // Filter by category ObjectId
    if (category && category !== "all") {
      filter.categories = category;
    }

    // Search by title, subtitle, or tags
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$or = [
        { title: searchRegex },
        { subtitle: searchRegex },
        { tags: searchRegex },
      ];
    }

    const sortField = sortBy || "createdAt";
    const sortDirection = sortOrder === "asc" ? 1 : -1;
    const sort = { [sortField]: sortDirection };

    const [stories, total] = await Promise.all([
      Stories.find(filter)
        .select("-sections") // Exclude heavy sections array in listing for fast response
        .populate("categories", "name position")
      .populate("storyType", "name position")
        .populate("author", "fullName username avatar")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Stories.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Stories fetched successfully.",
      data: stories,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error("Error fetching stories:", error);
    return res.status(500).json({
      message: "Failed to fetch stories.",
      error: error.message,
    });
  }
};

// 🔍 Get Single Story By ID (Full details including sections and populated Discover items)
export const GetStoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const story = await Stories.findById(id)
      .populate("categories", "name position")
      .populate("storyType", "name position")
      .populate("author", "fullName username avatar")
      .populate("sections.content.image.discover", "title image thumbnail type source tags")
      .populate("sections.leftContent.image.discover", "title image thumbnail type source tags")
      .populate("sections.rightContent.image.discover", "title image thumbnail type source tags");

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    return res.status(200).json({
      message: "Story fetched successfully.",
      data: story,
    });
  } catch (error) {
    console.error("Error fetching story by ID:", error);
    return res.status(500).json({
      message: "Failed to fetch story.",
      error: error.message,
    });
  }
};

// ✏️ Update Story
export const UpdateStory = async (req, res) => {
  try {
    const { id } = req.params;
    const story = await Stories.findById(id);

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    const {
      title,
      slug,
      subtitle,
      coverImage,
      storyAudio,
      readTime,
      categories,
      storyType,
      tags,
      authorType,
      guestAuthor,
      credits,
      sections,
      status,
      isFeatured,
      publishedAt,
      metaTitle,
      metaDescription,
      ogImage,
    } = req.body;

    // Handle Title & Slug update
    if (title && title.trim()) {
      story.title = title.trim();
    }

    // Lock slug once story is published to preserve SEO & shared links
    if (story.status !== "published" && slug && slug.trim() && slug !== story.slug) {
      story.slug = await generateUniqueSlug(slug, story._id);
    }

    if (subtitle !== undefined) story.subtitle = subtitle?.trim() || "";
    if (coverImage) {
      story.coverImage = {
        mediaType: coverImage.mediaType || story.coverImage?.mediaType || "image",
        sourceType: coverImage.sourceType || story.coverImage?.sourceType || "upload",
        discover: coverImage.discover !== undefined ? coverImage.discover : story.coverImage?.discover || null,
        url: coverImage.url !== undefined ? coverImage.url : story.coverImage?.url || "",
        thumbnail: coverImage.thumbnail !== undefined ? coverImage.thumbnail : story.coverImage?.thumbnail || "",
        alt: coverImage.alt !== undefined ? coverImage.alt : story.coverImage?.alt || "",
        caption: coverImage.caption !== undefined ? coverImage.caption : story.coverImage?.caption || "",
      };
    }
    if (readTime !== undefined) story.readTime = readTime;
    if (storyAudio !== undefined) {
      story.storyAudio = {
        url: storyAudio?.url || "",
        duration: storyAudio?.duration || "",
      };
    }
    if (categories) {
      story.categories = Array.isArray(categories) ? categories : [categories];
    }
    if (storyType !== undefined) {
      story.storyType = storyType || null;
    }
    if (tags) {
      story.tags = Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [];
    }
    if (authorType) story.authorType = authorType;
    if (guestAuthor) {
      story.guestAuthor = {
        name: guestAuthor.name !== undefined ? guestAuthor.name : story.guestAuthor.name,
        avatar: guestAuthor.avatar !== undefined ? guestAuthor.avatar : story.guestAuthor.avatar,
        bio: guestAuthor.bio !== undefined ? guestAuthor.bio : story.guestAuthor.bio,
      };
    }
    if (credits !== undefined && Array.isArray(credits)) {
      story.credits = credits
        .map((c) => ({
          name: String(c?.name || "").trim(),
          website: String(c?.website || "").trim(),
          social: String(c?.social || "").trim(),
        }))
        .filter((c) => c.name || c.website || c.social);
    }
    if (sections !== undefined && Array.isArray(sections)) {
      story.sections = sections;
    }

    // Handle Status & Published Date
    if (status) {
      if (status === "published" && story.status !== "published" && !story.publishedAt) {
        story.publishedAt = publishedAt || new Date();
      } else if (publishedAt !== undefined) {
        story.publishedAt = publishedAt;
      }
      story.status = status;
    }

    if (isFeatured !== undefined) story.isFeatured = Boolean(isFeatured);
    if (metaTitle !== undefined) story.metaTitle = metaTitle;
    if (metaDescription !== undefined) story.metaDescription = metaDescription;
    if (ogImage !== undefined) story.ogImage = ogImage;

    await story.save();

    return res.status(200).json({
      message: "Story updated successfully.",
      data: story,
    });
  } catch (error) {
    console.error("Error updating story:", error);
    return res.status(500).json({
      message: "Failed to update story.",
      error: error.message,
    });
  }
};

// 🧩 Update Only Sections (Auto-save & Drag-Drop reordering endpoint)
export const UpdateStorySections = async (req, res) => {
  try {
    const { id } = req.params;
    const { sections } = req.body;

    if (!Array.isArray(sections)) {
      return res.status(400).json({ message: "Sections must be an array." });
    }

    const story = await Stories.findByIdAndUpdate(
      id,
      { $set: { sections } },
      { new: true, runValidators: true }
    ).select("_id title sections updatedAt");

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    return res.status(200).json({
      message: "Sections updated successfully.",
      data: story.sections,
    });
  } catch (error) {
    console.error("Error updating sections:", error);
    return res.status(500).json({
      message: "Failed to update sections.",
      error: error.message,
    });
  }
};

// 🗑️ Delete Story
export const DeleteStory = async (req, res) => {
  try {
    const { id } = req.params;
    const story = await Stories.findByIdAndDelete(id);

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    return res.status(200).json({
      message: "Story deleted successfully.",
      data: { id: story._id },
    });
  } catch (error) {
    console.error("Error deleting story:", error);
    return res.status(500).json({
      message: "Failed to delete story.",
      error: error.message,
    });
  }
};

// 🔄 Refresh Preview Token (Regenerate secret preview token)
export const RefreshPreviewToken = async (req, res) => {
  try {
    const { id } = req.params;
    const newPreviewToken = crypto.randomUUID();

    const story = await Stories.findByIdAndUpdate(
      id,
      { $set: { previewToken: newPreviewToken } },
      { new: true }
    ).select("_id previewToken");

    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    return res.status(200).json({
      message: "Preview token refreshed successfully.",
      previewToken: story.previewToken,
    });
  } catch (error) {
    console.error("Error refreshing preview token:", error);
    return res.status(500).json({
      message: "Failed to refresh preview token.",
      error: error.message,
    });
  }
};


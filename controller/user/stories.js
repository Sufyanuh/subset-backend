import mongoose from "mongoose";
import { Stories } from "../../model/story.js";
import { User } from "../../model/user.js";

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
      data: story,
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
      data: stories,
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
      data: story,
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


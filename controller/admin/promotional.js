import { Promotional } from "../../model/promotional.js";

const normalizeMedia = (media = {}) => ({
  mediaType: media?.mediaType === "video" ? "video" : "image",
  sourceType: media?.sourceType === "discover" ? "discover" : "upload",
  discover: media?.discover || null,
  url: String(media?.url || "").trim(),
  thumbnail: String(media?.thumbnail || "").trim(),
  alt: String(media?.alt || "").trim(),
});

// ➕ Create Promotional
export const CreatePromotional = async (req, res) => {
  try {
    const { media, text, redirectionUrl, isActive } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: "Promotional text is required." });
    }

    if (!media?.url && !media?.discover) {
      return res.status(400).json({ message: "Promotional image or video is required." });
    }

    const count = await Promotional.countDocuments();

    const item = await Promotional.create({
      media: normalizeMedia(media),
      text: String(text).trim(),
      redirectionUrl: String(redirectionUrl || "").trim(),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      position: count,
    });

    const populated = await Promotional.findById(item._id).populate(
      "media.discover",
      "title image thumbnail type sourceType source tags"
    );

    return res.status(201).json({
      message: "Promotional created successfully.",
      data: populated,
    });
  } catch (error) {
    console.error("Error creating promotional:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get All Promotionals (Admin)
export const GetPromotionals = async (req, res) => {
  try {
    const items = await Promotional.find({})
      .populate("media.discover", "title image thumbnail type sourceType source tags")
      .sort({ position: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      message: "Promotionals fetched successfully.",
      data: items,
    });
  } catch (error) {
    console.error("Error fetching promotionals:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get Active Promotionals (Public)
export const GetPublicPromotionals = async (req, res) => {
  try {
    const items = await Promotional.find({ isActive: true })
      .populate("media.discover", "title image thumbnail type sourceType source tags")
      .sort({ position: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      message: "Active promotionals fetched successfully.",
      data: items,
    });
  } catch (error) {
    console.error("Error fetching public promotionals:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get Single Promotional By ID
export const GetPromotionalById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Promotional.findById(id)
      .populate("media.discover", "title image thumbnail type sourceType source tags")
      .lean();

    if (!item) {
      return res.status(404).json({ message: "Promotional not found." });
    }

    return res.status(200).json({
      message: "Promotional fetched successfully.",
      data: item,
    });
  } catch (error) {
    console.error("Error fetching promotional by ID:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ✏️ Update Promotional
export const UpdatePromotional = async (req, res) => {
  try {
    const { id } = req.params;
    const { media, text, redirectionUrl, isActive } = req.body;

    const existing = await Promotional.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Promotional not found." });
    }

    if (text !== undefined) {
      if (!String(text).trim()) {
        return res.status(400).json({ message: "Promotional text is required." });
      }
      existing.text = String(text).trim();
    }

    if (media !== undefined) {
      existing.media = normalizeMedia(media);
    }

    if (redirectionUrl !== undefined) {
      existing.redirectionUrl = String(redirectionUrl || "").trim();
    }

    if (isActive !== undefined) {
      existing.isActive = Boolean(isActive);
    }

    await existing.save();

    const populated = await Promotional.findById(existing._id).populate(
      "media.discover",
      "title image thumbnail type sourceType source tags"
    );

    return res.status(200).json({
      message: "Promotional updated successfully.",
      data: populated,
    });
  } catch (error) {
    console.error("Error updating promotional:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ❌ Delete Promotional
export const DeletePromotional = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Promotional.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Promotional not found." });
    }

    return res.status(200).json({
      message: "Promotional deleted successfully.",
      data: deleted,
    });
  } catch (error) {
    console.error("Error deleting promotional:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 🔀 Reorder Promotionals
export const ReorderPromotionals = async (req, res) => {
  const { orderedIds } = req.body;

  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({
      message: "Invalid payload. 'orderedIds' must be an array.",
    });
  }

  try {
    await Promise.all(
      orderedIds.map((item, index) => {
        const id = typeof item === "string" ? item : item._id;
        return Promotional.findByIdAndUpdate(id, { position: index });
      })
    );

    return res.status(200).json({
      message: "Promotionals reordered successfully.",
    });
  } catch (error) {
    console.error("Error reordering promotionals:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

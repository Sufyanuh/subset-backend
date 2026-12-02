import { StoriesCategory } from "../../model/storiesCategory.js";
import { Stories } from "../../model/story.js";

// ➕ Add Story Category
export const AddStoryCategory = async (req, res) => {
  const { name } = req.body;
  try {
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Story category name is required" });
    }

    const trimmedName = name.trim();
    const existingCategory = await StoriesCategory.findOne({
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existingCategory) {
      return res.status(400).json({ message: "Story category already exists" });
    }

    const count = await StoriesCategory.countDocuments();
    const category = await StoriesCategory.create({
      name: trimmedName,
      position: count,
    });

    return res.status(200).json({
      message: "Story category added successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error adding story category:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get All Story Categories (sorted by position)
export const GetStoryCategories = async (req, res) => {
  try {
    const categories = await StoriesCategory.find({}).sort({ position: 1, createdAt: 1 });
    return res.status(200).json({
      message: "Story categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    console.error("Error fetching story categories:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get Single Story Category By ID
export const GetStoryCategoryById = async (req, res) => {
  const { id } = req.params;
  try {
    const category = await StoriesCategory.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Story category not found" });
    }
    return res.status(200).json({
      message: "Story category fetched successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error fetching story category by id:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ✏️ Update Story Category
export const UpdateStoryCategory = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  try {
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Story category name is required" });
    }

    const trimmedName = name.trim();
    const existing = await StoriesCategory.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existing) {
      return res.status(400).json({
        message: "Another story category with this name already exists",
      });
    }

    const category = await StoriesCategory.findByIdAndUpdate(
      id,
      { name: trimmedName },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: "Story category not found" });
    }

    return res.status(200).json({
      message: "Story category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error updating story category:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ❌ Delete Story Category
export const DeleteStoryCategory = async (req, res) => {
  const { id } = req.params;
  try {
    const category = await StoriesCategory.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({ message: "Story category not found" });
    }

    // Optionally remove category reference from stories
    await Stories.updateMany(
      { categories: id },
      { $pull: { categories: id } }
    ).catch(() => null);

    return res.status(200).json({
      message: "Story category deleted successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error deleting story category:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 🔀 Reorder Story Categories
export const ReorderStoryCategories = async (req, res) => {
  const { orderedIds } = req.body;

  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({
      message: "Invalid payload. 'orderedIds' must be an array.",
    });
  }

  try {
    const updatePromises = orderedIds.map((item, index) => {
      const id = typeof item === "string" ? item : item._id;
      return StoriesCategory.findByIdAndUpdate(id, { position: index });
    });

    await Promise.all(updatePromises);

    return res.status(200).json({
      message: "Story categories reordered successfully.",
    });
  } catch (error) {
    console.error("Error reordering story categories:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

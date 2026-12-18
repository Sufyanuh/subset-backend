import { StoriesType } from "../../model/storiesType.js";
import { Stories } from "../../model/story.js";

// ➕ Add Story Type
export const AddStoryType = async (req, res) => {
  const { name } = req.body;
  try {
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Story type name is required" });
    }

    const trimmedName = name.trim();
    const existingType = await StoriesType.findOne({
      name: { $regex: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (existingType) {
      return res.status(400).json({ message: "Story type already exists" });
    }

    const count = await StoriesType.countDocuments();
    const storyType = await StoriesType.create({
      name: trimmedName,
      position: count,
    });

    return res.status(200).json({
      message: "Story type added successfully",
      data: storyType,
    });
  } catch (error) {
    console.error("Error adding story type:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get All Story Types (sorted by position)
export const GetStoryTypes = async (req, res) => {
  try {
    const types = await StoriesType.find({}).sort({ position: 1, createdAt: 1 });
    return res.status(200).json({
      message: "Story types fetched successfully",
      data: types,
    });
  } catch (error) {
    console.error("Error fetching story types:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 📥 Get Single Story Type By ID
export const GetStoryTypeById = async (req, res) => {
  const { id } = req.params;
  try {
    const storyType = await StoriesType.findById(id);
    if (!storyType) {
      return res.status(404).json({ message: "Story type not found" });
    }
    return res.status(200).json({
      message: "Story type fetched successfully",
      data: storyType,
    });
  } catch (error) {
    console.error("Error fetching story type by id:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ✏️ Update Story Type
export const UpdateStoryType = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  try {
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Story type name is required" });
    }

    const trimmedName = name.trim();
    const existing = await StoriesType.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (existing) {
      return res.status(400).json({
        message: "Another story type with this name already exists",
      });
    }

    const storyType = await StoriesType.findByIdAndUpdate(
      id,
      { name: trimmedName },
      { new: true }
    );

    if (!storyType) {
      return res.status(404).json({ message: "Story type not found" });
    }

    return res.status(200).json({
      message: "Story type updated successfully",
      data: storyType,
    });
  } catch (error) {
    console.error("Error updating story type:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// ❌ Delete Story Type
export const DeleteStoryType = async (req, res) => {
  const { id } = req.params;
  try {
    const storyType = await StoriesType.findByIdAndDelete(id);
    if (!storyType) {
      return res.status(404).json({ message: "Story type not found" });
    }

    // Unlink deleted type from any stories referencing it
    await Stories.updateMany({ storyType: id }, { $set: { storyType: null } });

    return res.status(200).json({
      message: "Story type deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting story type:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

// 🔀 Reorder Story Types
export const ReorderStoryTypes = async (req, res) => {
  const { orderedIds } = req.body;
  try {
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ message: "orderedIds array is required" });
    }

    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { position: idx } },
      },
    }));

    if (ops.length > 0) {
      await StoriesType.bulkWrite(ops);
    }

    return res.status(200).json({ message: "Story types reordered successfully" });
  } catch (error) {
    console.error("Error reordering story types:", error);
    return res.status(500).json({ message: error.message, error });
  }
};

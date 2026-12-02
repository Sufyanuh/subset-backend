import { Router } from "express";
import {
  CreateStory,
  DeleteStory,
  GetStories,
  GetStoryById,
  RefreshPreviewToken,
  UpdateStory,
  UpdateStorySections,
} from "../../controller/admin/stories.js";

export const adminStoriesRouter = Router();

// Base stories CRUD
adminStoriesRouter.route("/").post(CreateStory).get(GetStories);

// Single story operations
adminStoriesRouter
  .route("/:id")
  .get(GetStoryById)
  .put(UpdateStory)
  .delete(DeleteStory);

// Dedicated endpoint to update/reorder sections (auto-save & drag-and-drop)
adminStoriesRouter.route("/:id/sections").patch(UpdateStorySections);

// Refresh preview token
adminStoriesRouter
  .route("/:id/refresh-preview-token")
  .post(RefreshPreviewToken);

export default adminStoriesRouter;


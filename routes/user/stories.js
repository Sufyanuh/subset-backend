import { Router } from "express";
import {
  getPublicStories,
  getStoryBySlug,
  getStoryPreview,
} from "../../controller/user/stories.js";

export const userStoriesRouter = Router();

// Preview route (must be before :slug so it doesn't get captured as a slug)
userStoriesRouter.get("/preview/:id", getStoryPreview);

// Public listing
userStoriesRouter.get("/", getPublicStories);

// Public single story by slug
userStoriesRouter.get("/:slug", getStoryBySlug);

export default userStoriesRouter;


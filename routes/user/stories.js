import { Router } from "express";
import { checkAuthToken } from "../../middleware/checkToken.js";
import {
  getPublicStories,
  getStoryBySlug,
  getStoryPreview,
  toggleSavedStory,
} from "../../controller/user/stories.js";

export const userStoriesRouter = Router();

// Preview route (must be before :slug so it doesn't get captured as a slug)
userStoriesRouter.get("/preview/:id", getStoryPreview);

// Toggle save/unsave story for logged-in user (must be before :slug)
userStoriesRouter.post("/save/:storyId", checkAuthToken, toggleSavedStory);

// Public listing
userStoriesRouter.get("/", getPublicStories);

// Public single story by slug
userStoriesRouter.get("/:slug", getStoryBySlug);

export default userStoriesRouter;


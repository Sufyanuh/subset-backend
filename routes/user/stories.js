import { Router } from "express";
import { checkAuthToken } from "../../middleware/checkToken.js";
import {
  getPublicStories,
  getStoryAudioToken,
  getStoryBySlug,
  getStoryPreview,
  streamStoryAudio,
  toggleSavedStory,
} from "../../controller/user/stories.js";

export const userStoriesRouter = Router();

// Preview route (must be before :slug so it doesn't get captured as a slug)
userStoriesRouter.get("/preview/:id", getStoryPreview);

// Toggle save/unsave story for logged-in user (must be before :slug)
userStoriesRouter.post("/save/:storyId", checkAuthToken, toggleSavedStory);

// Secure audio token & stream proxy (must be before :slug)
userStoriesRouter.post("/:storyId/audio-token", checkAuthToken, getStoryAudioToken);
userStoriesRouter.get("/:storyId/audio-stream", streamStoryAudio);

// Public listing
userStoriesRouter.get("/", getPublicStories);

// Public single story by slug
userStoriesRouter.get("/:slug", getStoryBySlug);

export default userStoriesRouter;


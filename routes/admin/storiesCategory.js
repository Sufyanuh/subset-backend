import { Router } from "express";
import {
  AddStoryCategory,
  DeleteStoryCategory,
  GetStoryCategories,
  GetStoryCategoryById,
  ReorderStoryCategories,
  UpdateStoryCategory,
} from "../../controller/admin/storiesCategories.js";

export const storiesCategoryRouter = Router();

storiesCategoryRouter
  .route("/")
  .post(AddStoryCategory)
  .get(GetStoryCategories);

storiesCategoryRouter.post("/reorder", ReorderStoryCategories);

storiesCategoryRouter
  .route("/:id")
  .get(GetStoryCategoryById)
  .put(UpdateStoryCategory)
  .delete(DeleteStoryCategory);

export default storiesCategoryRouter;

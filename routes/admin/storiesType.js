import { Router } from "express";
import {
  AddStoryType,
  DeleteStoryType,
  GetStoryTypes,
  GetStoryTypeById,
  ReorderStoryTypes,
  UpdateStoryType,
} from "../../controller/admin/storiesTypes.js";

export const storiesTypeRouter = Router();

storiesTypeRouter.route("/").post(AddStoryType).get(GetStoryTypes);
storiesTypeRouter.post("/reorder", ReorderStoryTypes);
storiesTypeRouter
  .route("/:id")
  .get(GetStoryTypeById)
  .put(UpdateStoryType)
  .delete(DeleteStoryType);

export default storiesTypeRouter;

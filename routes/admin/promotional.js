import { Router } from "express";
import {
  CreatePromotional,
  DeletePromotional,
  GetPromotionalById,
  GetPromotionals,
  ReorderPromotionals,
  UpdatePromotional,
} from "../../controller/admin/promotional.js";

export const promotionalRouter = Router();

promotionalRouter
  .route("/")
  .post(CreatePromotional)
  .get(GetPromotionals);

promotionalRouter.post("/reorder", ReorderPromotionals);

promotionalRouter
  .route("/:id")
  .get(GetPromotionalById)
  .put(UpdatePromotional)
  .delete(DeletePromotional);

export default promotionalRouter;

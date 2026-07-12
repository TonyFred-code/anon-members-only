import { Router } from "express";
import { requireAuth, requireNonDemo } from "../middleware/authGuards.js";
import { deleteAllUserPostsValidationRules } from "../validators/deleteAllPostsValidation.js";
import { handleValidationErrors } from "../middleware/validationHandlers.js";
import { deleteAllUserPosts } from "../controllers/deleteAllPostsController.js";

const deleteAllUserPostsRouter = Router();

deleteAllUserPostsRouter.delete(
  "/delete",
  requireAuth,
  requireNonDemo,
  deleteAllUserPostsValidationRules,
  handleValidationErrors,
  deleteAllUserPosts
);

export { deleteAllUserPostsRouter };

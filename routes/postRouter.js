import { Router } from "express";
import {
  createPostGet,
  createPostPost,
  editPostGet,
  editPostPost,
  redirectToPostsFeed,
} from "../controllers/postController.js";
import { requireAuth } from "../middleware/authGuards.js";
import { postValidationRules } from "../validators/postValidation.js";
import { handleValidationErrors } from "../middleware/validationHandlers.js";

const postRouter = Router();

postRouter.get("/create", requireAuth, createPostGet); // Show the create form
postRouter.post(
  "/create",
  requireAuth,
  postValidationRules,
  handleValidationErrors,
  createPostPost
); //Actually create a post (submit)
postRouter.get("/:id/edit", requireAuth, editPostGet); // Show the edit form for a specific post
postRouter.put(
  "/:id",
  requireAuth,
  postValidationRules,
  handleValidationErrors,
  editPostPost
); //Actually update a post (submit)
postRouter.post(
  "/:id",
  requireAuth,
  postValidationRules,
  handleValidationErrors,
  editPostPost
); //Actually update a post (submit) - duplicate of put method
postRouter.delete("/:id", requireAuth, (req, res) => {
  req.flash("info", "This route is yet to be built");
  return res.redirect("/home");
}); // Delete a post
postRouter.get("/", requireAuth, redirectToPostsFeed);

export { postRouter };

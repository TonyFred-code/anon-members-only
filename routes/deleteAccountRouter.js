import { Router } from "express";
import { deleteAccount } from "../controllers/deleteAccountController.js";
import { requireAuth, requireNonDemo } from "../middleware/authGuards.js";
import { redirectToHome } from "../controllers/roleUpgradeController.js";
import { deleteAccountValidationRules } from "../validators/deleteAccountValidation.js";
import { handleValidationErrors } from "../middleware/validationHandlers.js";

const deleteAccountRouter = Router();

deleteAccountRouter.post(
  "/",
  requireAuth,
  requireNonDemo,
  deleteAccountValidationRules,
  handleValidationErrors,
  deleteAccount
);
deleteAccountRouter.delete(
  "/",
  requireAuth,
  requireNonDemo,
  deleteAccountValidationRules,
  handleValidationErrors,
  deleteAccount
);

export { deleteAccountRouter };

import { Router } from "express";
import {
  adminUpgradeGet,
  buildReferralCode,
  memberUpgradeGet,
  memberUpgradePost,
  redirectToHome,
} from "../controllers/roleUpgradeController.js";
import {
  redirectIfMember,
  requireAuth,
  requireMember,
} from "../middleware/authGuards.js";
import { memberUpgradeValidationRules } from "../validators/roleUpgradeValidation.js";
import { handleValidationErrors } from "../middleware/validationHandlers.js";

const roleUpgradeRouter = Router();

// MEMBERSHIP ROLE UPGRADE (REGISTERED -> MEMBER)
roleUpgradeRouter.get(
  "/member",
  requireAuth,
  redirectIfMember,
  memberUpgradeGet
);

roleUpgradeRouter.post(
  "/member",
  requireAuth,
  redirectIfMember,
  buildReferralCode,
  memberUpgradeValidationRules,
  handleValidationErrors,
  memberUpgradePost
);

// ADMIN ROLE UPGRADE (MEMBER -> ADMIN)
roleUpgradeRouter.get("/admin", requireAuth, requireMember, adminUpgradeGet);

roleUpgradeRouter.get("/", redirectToHome);

export { roleUpgradeRouter };

import { Router } from "express";
import {
  adminUpgradeGet,
  memberUpgradeGet,
  redirectToHome,
} from "../controllers/roleUpgradeController.js";
import { requireAuth, requireMember } from "../middleware/authGuards.js";

const roleUpgradeRouter = Router();

// MEMBERSHIP ROLE UPGRADE (REGISTERED -> MEMBER)
roleUpgradeRouter.get("/member", requireAuth, memberUpgradeGet);

// ADMIN ROLE UPGRADE (MEMBER -> ADMIN)
roleUpgradeRouter.get("/admin", requireAuth, requireMember, adminUpgradeGet);

roleUpgradeRouter.get("/", redirectToHome);

export { roleUpgradeRouter };

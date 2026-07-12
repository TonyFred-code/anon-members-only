import { Router } from "express";
import { landingPage } from "../controllers/indexController.js";
import { redirectIfAuthenticated } from "../middleware/authGuards.js";

const indexRouter = Router();

indexRouter.get("/", redirectIfAuthenticated, landingPage);

export { indexRouter };

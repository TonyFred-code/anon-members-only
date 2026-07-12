import { Router } from "express";
import { aboutGet } from "../controllers/aboutController.js";

const aboutRouter = Router();

aboutRouter.get("/", aboutGet);

export { aboutRouter };

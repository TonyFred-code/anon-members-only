import { body } from "express-validator";

const deleteAllUserPostsValidationRules = [
  body("password").trim().notEmpty().withMessage("Password is required"),
];

export { deleteAllUserPostsValidationRules };

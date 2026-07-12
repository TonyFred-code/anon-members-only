import { body } from "express-validator";

const deleteAccountValidationRules = [
  body("password").trim().notEmpty().withMessage("Password is required"),
];

export { deleteAccountValidationRules };

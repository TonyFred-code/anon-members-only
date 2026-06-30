import { body } from "express-validator";

const createPostValidationRules = [
  body("content")
    .customSanitizer((value) =>
      value.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
    )
    .trim()
    .notEmpty()
    .withMessage("Post cannot be empty.")
    .bail()
    .isLength({ max: 300 })
    .withMessage("Post must be 300 characters or less."),
];

export { createPostValidationRules };

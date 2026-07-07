import { body } from "express-validator";

const memberUpgradeValidationRules = [
  body("referralCode")
    .isAlphanumeric()
    .withMessage("Invalid referral code")
    .bail()
    .isLength({
      max: 8,
      min: 8,
    })
    .withMessage("Invalid referral code")
    .bail()
    .custom((value, { req }) => {
      let valid = true;

      for (let i = 0; i < value.length; i++) {
        switch (i % 2) {
          // Odd index takes digits
          case 1:
            valid = /[2-9]/.test(value[i]);
            break;
          // Even index takes letters
          case 0:
            valid = /[A-HJKMNP-Z]/.test(value[i]);
            break;
        }

        if (!valid) break;
      }

      return valid;
    }),
];

export { memberUpgradeValidationRules };

import { body } from "express-validator";
import { validAlphabet, validDigit } from "../constants/referralCodePattern.js";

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
            valid = validDigit.test(value[i]);
            break;
          // Even index takes letters
          case 0:
            valid = validAlphabet.test(value[i]);
            break;
        }

        if (!valid) break;
      }

      return valid;
    }),
];

const adminUpgradeValidationRules = [
  body("adminPasscode")
    .isNumeric({
      no_symbols: true,
    })
    .withMessage("Invalid admin passcode")
    .bail()
    .isLength({
      min: 8,
      max: 8,
    })
    .withMessage("Invalid admin passcode"),
];

export { memberUpgradeValidationRules, adminUpgradeValidationRules };

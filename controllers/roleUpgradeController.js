import { randomInt } from "crypto";
import { ADMIN_PASSCODE_STATUS } from "../constants/adminPasscodeStatus.js";
import { validAlphabet, validDigit } from "../constants/referralCodePattern.js";
import { REFERRAL_STATUS_CODES } from "../constants/referralCodeStatus.js";
import { upgradeUserToAdmin, upgradeUserToMember } from "../db/queries.js";

function memberUpgradeGet(req, res) {
  res.render("membership");
}

function buildReferralCode(req, res, next) {
  const referralCode =
    req.body.referralCode ||
    Array.from({ length: 8 }, (_, i) =>
      typeof req.body[`referralCode-${i}`] === "string"
        ? req.body[`referralCode-${i}`]
        : ""
    ).join("");

  // Ensures every code tried is in uppercase form
  req.body.referralCode = referralCode.toUpperCase();
  next();
}

async function memberUpgradePost(req, res) {
  const activeUser = req.user;
  const { referralCode } = req.body;

  try {
    const status = await upgradeUserToMember(activeUser.id, referralCode);

    switch (status) {
      case REFERRAL_STATUS_CODES.ALREADY_MEMBER:
        return res.status(409).json({
          errors: [
            {
              path: "network",
              msg: "You are already a member",
            },
          ],
          status,
        });
      case REFERRAL_STATUS_CODES.INVALID_OR_EXHAUSTED_CODE:
        return res.status(400).json({
          status,
          errors: [
            {
              path: "network",
              msg: "Referral code is invalid or has reached usage limits",
            },
          ],
        });
      case REFERRAL_STATUS_CODES.SUCCESS:
        return res.status(201).json({
          status,
        });

      default:
        console.error(`Reached default case with status = ${status}`);
        return res.status(500).json({
          status,
          errors: [
            {
              path: "network",
              msg: "Failed to upgrade user membership status. Please try again!",
            },
          ],
        });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      errors: [
        {
          path: "network",
          msg: "Request failed. Please try again!",
        },
      ],
    });
  }
}

function adminUpgradeGet(req, res) {
  res.render("admin-registration");
}

function buildAdminPasscode(req, res, next) {
  const adminPasscode =
    req.body.adminPasscode ||
    Array.from({ length: 8 }, (_, i) =>
      typeof req.body[`adminPasscode-${i}`] === "string"
        ? req.body[`adminPasscode-${i}`]
        : ""
    ).join("");

  req.body.adminPasscode = adminPasscode;
  next();
}

function getCharacterPool() {
  const validAlphabetPool = [];
  const validDigitPool = [];

  for (let i = "A".charCodeAt(0); i <= "Z".charCodeAt(0); i++) {
    const alphabet = String.fromCharCode(i);
    if (validAlphabet.test(alphabet)) {
      validAlphabetPool.push(alphabet);
    }
  }

  for (let i = 0; i <= 9; i++) {
    if (validDigit.test(i)) {
      validDigitPool.push(i);
    }
  }

  return {
    validAlphabetPool,
    validDigitPool,
  };
}

function generateReferralCode(alphabetList, digitList) {
  const referralCodeCharList = [];

  const MAX_CHAR_LENGTH = 8;

  for (let index = 0; index < MAX_CHAR_LENGTH; index++) {
    switch (index % 2) {
      case 0: {
        // Even index takes letters
        const randomIndex = randomInt(0, alphabetList.length);
        const letter = alphabetList[randomIndex];
        referralCodeCharList[index] = letter;
        break;
      }
      case 1: {
        // Odd Index takes digits
        const randomIndex = randomInt(0, digitList.length);
        const digit = digitList[randomIndex];
        referralCodeCharList[index] = digit;
      }
    }
  }

  return referralCodeCharList.join("");
}

async function adminUpgradePost(req, res) {
  const activeUser = req.user;
  const { adminPasscode } = req.body;

  if (adminPasscode !== process.env.ADMIN_SECRET_PASSCODE) {
    return res.status(403).json({
      errors: [
        {
          msg: "Invalid admin passcode",
        },
      ],
    });
  }
  const { validAlphabetPool, validDigitPool } = getCharacterPool();

  const MAX_RETRY_ATTEMPT = 5;
  for (let attempt = 0; attempt < MAX_RETRY_ATTEMPT; attempt++) {
    try {
      const referralCode = generateReferralCode(
        validAlphabetPool,
        validDigitPool
      );
      const status = await upgradeUserToAdmin(activeUser.id, referralCode);

      switch (status) {
        case ADMIN_PASSCODE_STATUS.ALREADY_ADMIN:
          return res.status(409).json({
            status,
            errors: [
              {
                msg: "You are already an admin!",
              },
            ],
          });
        case ADMIN_PASSCODE_STATUS.UPGRADE_FAILED:
          return res.status(403).json({
            status,
            errors: [
              {
                msg: "Failed to upgrade you to an admin",
              },
            ],
          });
        case ADMIN_PASSCODE_STATUS.SUCCESS:
          return res.status(200).json({
            status,
          });
        default:
          return res.status(500).json({
            status,
            errors: [
              {
                msg: "Failed to upgrade user admin status. Please try again",
              },
            ],
          });
      }
    } catch (error) {
      if (
        error.code === "23505" &&
        error.constraint === "referral_codes_code_key"
      ) {
        continue; // Try another referral code
      }

      console.error(error);
      return res.status(500).json({
        errors: [{ msg: "Request failed. Please Try again" }],
      });
    }
  }

  return res.status(500).json({
    errors: [
      {
        msg: "Could not generate a unique referral code. Please try again.",
      },
    ],
  });
}

function redirectToHome(req, res) {
  req.flash("info", "Non-existent route detected");
  res.redirect("/home");
}

export {
  memberUpgradeGet,
  adminUpgradeGet,
  redirectToHome,
  memberUpgradePost,
  buildReferralCode,
  adminUpgradePost,
  buildAdminPasscode,
};

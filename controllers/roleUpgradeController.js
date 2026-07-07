import { REFERRAL_STATUS_CODES } from "../constants/referralCodeStatus.js";
import { upgradeUserToMember } from "../db/queries.js";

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
};

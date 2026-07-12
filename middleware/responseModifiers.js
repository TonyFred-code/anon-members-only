import { getExactDateTime, getRelativeDateFormat } from "../lib/dateUtils.js";
import { getPostAuthorDisplayName } from "../lib/postUtils.js";
import {
  getDisplayNameFromUsername,
  getAvatarBgColor,
  getUsernameInitials,
  getAvatarTextColor,
} from "../lib/usernameUtils.js";
import { renderInlineMarkdown } from "../public/pages/lib/markdownHelpers.js";

function attachFlashMessages(req, res, next) {
  res.locals.infos = req.flash("info");
  res.locals.errors = req.flash("error");
  res.locals.successes = req.flash("success");
  next();
}

function attachUserLocals(req, res, next) {
  res.locals.user = req.user;
  res.locals.getPostAuthorDisplayName = getPostAuthorDisplayName;
  res.locals.getRelativeDateFormat = getRelativeDateFormat;
  res.locals.getExactDateTimeFormat = getExactDateTime;
  res.locals.getDisplayNameFromUsername = getDisplayNameFromUsername;
  res.locals.getAvatarBgColor = getAvatarBgColor;
  res.locals.getAvatarTextColor = getAvatarTextColor;
  res.locals.getUsernameInitials = getUsernameInitials;
  res.locals.renderInlineMarkdown = renderInlineMarkdown;
  next();
}

export { attachFlashMessages, attachUserLocals };

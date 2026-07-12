function enforceUserLoggedOut(req, res, next) {
  if (!req.isAuthenticated()) {
    return next();
  }

  req.logout((err) => {
    if (err) return next(err);

    req.session.destroy((destroyErr) => {
      if (destroyErr) return next(destroyErr);
      res.clearCookie("connect.sid");
      next();
    });
  });
}

function redirectIfAuthenticated(req, res, next) {
  if (!req.isAuthenticated()) return next();

  req.flash("info", "You're already logged in.");
  return res.redirect("/home");
}

function redirectIfMember(req, res, next) {
  if (!req.user?.is_member) return next();

  req.flash("info", "You are already a member!");
  return res.redirect("/profile");
}

function redirectIfAdmin(req, res, next) {
  if (!req.user?.is_admin) return next();

  req.flash("info", "You are already an admin!");
  return res.redirect("/profile");
}

function requireAuth(req, res, next) {
  if (!req.user) {
    req.session.redirectTo = req.originalUrl; // Allows intended destination redirect

    req.flash("error", "You need to register or log in to proceed");
    return res.redirect("/login");
  }
  next();
}

function requireMember(req, res, next) {
  if (!req.user?.is_member) {
    req.flash("error", "You need to be a clubhouse member to proceed");
    return res.redirect("/profile");
  }

  next();
}

function requireNonDemo(req, res, next) {
  if (req.user?.is_demo) {
    if (req.accepts("json")) {
      return res.status(403).json({
        status: "demo_restricted",
        errors: [
          {
            path: "network",
            msg: "Demo accounts cannot perform this action",
          },
        ],
      });
    }

    req.flash("info", "Demo accounts cannot perform this action");
    return res.redirect("/home");
  }

  next();
}

export {
  enforceUserLoggedOut,
  requireAuth,
  requireMember,
  redirectIfAuthenticated,
  requireNonDemo,
  redirectIfMember,
  redirectIfAdmin,
};

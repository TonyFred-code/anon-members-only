function memberUpgradeGet(req, res) {
  res.render("membership");
}

function adminUpgradeGet(req, res) {
  res.render("admin-registration");
}

function redirectToHome(req, res) {
  req.flash("info", "Non-existent route detected");
  res.redirect("/home");
}

export { memberUpgradeGet, adminUpgradeGet, redirectToHome };

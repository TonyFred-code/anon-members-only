import { getReferralCode, getUserPosts } from "../db/queries.js";

function profileGet(req, res) {
  const activeUser = req.user;

  async function adminProfileGet(user) {
    try {
      const [userPosts, referralCode] = await Promise.all([
        getUserPosts(user.id),
        getReferralCode(user.id),
      ]);
      res.render("profile", {
        posts: userPosts,
        referralCode,
      });
    } catch (error) {
      req.flash("error", error.message || "Unable to get user posts");
      return res.redirect("/home");
    }
  }

  async function nonAdminProfileGet() {
    try {
      const userPosts = await getUserPosts(activeUser.id);
      res.render("profile", {
        posts: userPosts,
      });
    } catch (error) {
      req.flash("error", error.message || "Unable to get user posts");
      return res.redirect("/home");
    }
  }

  function guestProfileGet() {
    res.render("profile");
  }

  if (activeUser && activeUser.is_admin) {
    adminProfileGet(activeUser);
  } else if (activeUser && !activeUser.is_admin) {
    nonAdminProfileGet(activeUser);
  } else {
    res.render("profile");
  }
}

export { profileGet };

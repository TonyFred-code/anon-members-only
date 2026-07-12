import { getUserByEmail } from "../db/queries.js";
import { validPassword } from "../lib/passwordUtils.js";
import { deleteAllUserPosts as deleteAllPosts } from "../db/queries.js";

async function deleteAllUserPosts(req, res) {
  const password = req.body.password;

  try {
    const activeUser = await getUserByEmail(req.user?.email);
    const isValid = await validPassword(password, activeUser.password);

    if (!isValid) {
      return res.status(400).json({
        errors: [
          {
            msg: "Password is incorrect.",
          },
        ],
      });
    }

    const deletedPostsCount = await deleteAllPosts(activeUser.id);
    let status;

    if (deletedPostsCount === 0) {
      status = "no_posts";
    } else {
      status = "has_posts";
    }

    return res.status(200).json({
      status,
      deletedPostsCount,
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      errors: [
        {
          msg: "Request failed. Please try again!",
        },
      ],
    });
  }
}

export { deleteAllUserPosts };

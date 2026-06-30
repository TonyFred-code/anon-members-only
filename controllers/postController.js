import { createPost } from "../db/queries.js";

// CREATE POST

function createPostGet(req, res) {
  res.render("create-post");
}

async function createPostPost(req, res) {
  const { content } = req.body;
  const userId = req.user.id;

  try {
    const { id } = await createPost(userId, content);
    return res.status(201).json({ postId: id });
  } catch (err) {
    switch (err.code) {
      case "23502": // not_null_violation
        return res.status(400).json({
          errors: [
            {
              path: "content",
              msg: "Missing required field",
            },
          ],
        });
      case "23503": // foreign_key_violation
        return res.status(400).json({
          errors: [
            {
              path: "content",
              msg: "Referenced user does not exist",
            },
          ],
        });
      default:
        console.error("Unexpected DB error creating post:", err);
        return res.status(500).json({
          errors: [
            {
              path: "network",
              msg: "Could not create post",
            },
          ],
        });
    }
  }
}

// EDIT POST
function editPostGet(req, res) {
  res.render("edit-post");
}

// GENERAL

function redirectToPostsFeed(req, res) {
  res.redirect("/home");
}

export { createPostGet, createPostPost, redirectToPostsFeed, editPostGet };

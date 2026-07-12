import { STATUS_CODES } from "../constants/postStatus.js";
import {
  createPost,
  deletePost as normalDeletePost,
  getPostById,
  updatePostById,
  deletePostById as adminDeletePost,
} from "../db/queries.js";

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
async function editPostGet(req, res) {
  const { id } = req.params;
  const activeUser = req.user;

  try {
    const post = await getPostById(id);

    if (!post) {
      req.flash("error", "Post could not be retrieved");
      return res.redirect("/home");
    }

    if (post.user_id !== activeUser?.id) {
      req.flash("error", "You are can only edit your own posts!");
      return res.redirect("/home");
    }

    res.render("edit-post", {
      postId: post.id,
      content: post.content,
    });
  } catch (error) {
    console.error(error);
    req.flash("error", error.message || "Unable to edit selected post.");
    return res.redirect(`/home/?highlight=${id}`);
  }
}

async function editPostPost(req, res) {
  const { id } = req.params;
  const activeUser = req.user;
  const { content } = req.body;

  try {
    const updatedPostId = await updatePostById(id, activeUser?.id, content);

    if (!updatedPostId) {
      return res.status(404).json({
        errors: [
          {
            path: "network",
            msg: "Post not found or unauthorized",
          },
        ],
      });
    }

    return res.status(200).json({ postId: updatedPostId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      errors: [
        {
          path: "network",
          msg: "Could not edit post",
        },
      ],
    });
  }
}

// DELETE POST

async function deletePost(req, res) {
  const { id } = req.params;
  const activeUser = req.user;

  try {
    if (activeUser.is_admin) {
      const status = await adminDeletePost(id);

      // Post exists or is deleted is rendered the same way
      if (
        status === STATUS_CODES.NOT_FOUND ||
        status === STATUS_CODES.DELETED
      ) {
        return res.status(200).json({
          postId: id,
          status,
        });
      }

      // FALLBACK
      return res.status(500).json({
        errors: [
          {
            path: "network",
            msg: "Unexpected delete status",
            type: "error",
          },
        ],
      });
    } else {
      const status = await normalDeletePost(id, activeUser.id);

      switch (status) {
        case STATUS_CODES.FORBIDDEN:
          return res.status(403).json({
            errors: [
              {
                path: "network",
                msg: "Post not yours to delete",
                type: "error",
              },
            ],
          });

        case STATUS_CODES.NOT_FOUND:
        case STATUS_CODES.DELETED:
          return res.status(200).json({
            postId: id,
            status,
          });
        default:
          // FALLBACK
          return res.status(500).json({
            errors: [
              {
                path: "network",
                msg: "Unexpected delete status",
                type: "error",
              },
            ],
          });
      }
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      errors: [
        {
          path: "network",
          msg: "Could not delete post",
          type: "error",
        },
      ],
    });
  }
}

// GENERAL

function redirectToPostsFeed(req, res) {
  res.redirect("/home");
}

export {
  createPostGet,
  createPostPost,
  redirectToPostsFeed,
  editPostGet,
  editPostPost,
  deletePost,
};

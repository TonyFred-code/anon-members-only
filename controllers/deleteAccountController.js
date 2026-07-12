import { deleteUserAccount, getUserByEmail } from "../db/queries.js";
import { validPassword } from "../lib/passwordUtils.js";

async function deleteAccount(req, res, next) {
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

    const userId = await deleteUserAccount(activeUser.id);

    if (!userId) {
      return res.status(404).json({
        errors: [
          {
            msg: "Failed to delete account. Please try again!",
          },
        ],
      });
    }

    req.logout((err) => {
      if (err) {
        return next(err);
      }

      req.session.destroy((destroyErr) => {
        if (destroyErr) {
          return next(destroyErr);
        }

        res.clearCookie("connect.sid");
        return res.status(200).json({ success: true });
      });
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

export { deleteAccount };

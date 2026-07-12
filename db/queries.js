import { ADMIN_PASSCODE_STATUS } from "../constants/adminPasscodeStatus.js";
import { STATUS_CODES } from "../constants/postStatus.js";
import { REFERRAL_STATUS_CODES } from "../constants/referralCodeStatus.js";
import pool from "./pool.js";

async function getDemoRegular() {
  const { rows } = await pool.query(
    `
    SELECT id, email, is_demo, is_member, is_admin, username
    FROM users
    WHERE is_demo = true AND is_admin = false AND is_member = false
    LIMIT 1;
    `
  );

  return rows[0];
}

async function getDemoAdmin() {
  const { rows } = await pool.query(
    `
    SELECT id, email, is_member, is_admin, is_demo, username 
    FROM users WHERE is_demo = true AND is_admin = true LIMIT 1;
    `
  );
  return rows[0];
}

async function getDemoMember() {
  const { rows } = await pool.query(
    `
    SELECT id, email, is_member, is_admin, is_demo, username 
    FROM users WHERE is_demo = true AND is_admin = false AND is_member = true LIMIT 1;
    `
  );
  return rows[0];
}

async function getPostsCount() {
  const { rows } = await pool.query(
    `
    SELECT COUNT(*) AS posts_count FROM posts;
    `
  );

  const postCount = Number.isFinite(rows[0]?.post_count);
  return Number.isFinite(postCount) ? postCount : 0;
}

async function getAllPosts(limit = 10, offset = 0) {
  const { rows } = await pool.query(
    `
    SELECT 
      posts.id AS post_id, 
      posts.content, 
      posts.created_at,
      posts.last_updated,
      users.id AS author_id, 
      users.username AS author_username
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    ORDER BY GREATEST(posts.created_at, posts.last_updated) DESC
    LIMIT $1 OFFSET $2;
    `,
    [limit, offset]
  );

  return rows;
}

async function checkEmailExists(email) {
  const { rows } = await pool.query("SELECT id FROM users WHERE email = $1;", [
    email,
  ]);

  return rows.length > 0;
}

async function createNewUser(email, username, password) {
  const { rows } = await pool.query(
    `
      INSERT INTO users (email, password, username)
       VALUES ($1, $2, $3)
       RETURNING id, email, username, is_member, is_admin, is_demo;
      `,
    [email, password, username]
  );

  const user = rows[0];

  return user;
}

// Deliberately includes the password field as it is
// only used by passportJS to compare when logging a user in
// Data never gets saved into session.
async function getUserByEmail(email) {
  const { rows } = await pool.query(
    `
    SELECT id, email, username, password, is_member, is_admin, is_demo
    FROM users
    WHERE email = $1
    `,
    [email]
  );

  const user = rows[0];

  return user;
}

async function getUserById(id) {
  const { rows } = await pool.query(
    "SELECT id, email, username, is_member, is_admin, is_demo FROM users WHERE id = $1;",
    [id]
  );
  const user = rows[0];

  return user;
}

async function createPost(userId, postContent) {
  const { rows } = await pool.query(
    `INSERT INTO posts (content, user_id)
     VALUES ($1, $2)
     RETURNING id;
    `,
    [postContent, userId]
  );

  const postId = rows[0];

  return postId;
}

async function getPostById(postId) {
  const { rows } = await pool.query(
    `
    SELECT id, content, user_id FROM posts
    WHERE id = $1;
    `,
    [postId]
  );

  const post = rows[0];

  return post;
}

async function updatePostById(postId, user_id, content) {
  const { rows } = await pool.query(
    `
    UPDATE posts
    SET content = $1,
      last_updated = NOW()
    WHERE id = $2 AND user_id = $3
    RETURNING id;
    `,
    [content, postId, user_id]
  );

  return rows[0]?.id;
}

async function deletePost(postId, user_id) {
  const { rows } = await pool.query(
    `
  WITH deleted AS (
  DELETE FROM posts
  WHERE id = $1 AND user_id = $2
  RETURNING id
  ),
  exists_check AS (
    SELECT id FROM posts WHERE id = $1
  )
  SELECT
    CASE
      WHEN (SELECT id FROM deleted) IS NOT NULL THEN $3
      WHEN (SELECT id FROM exists_check) IS NULL THEN $4
      ELSE $5
    END AS status;
    `,
    [
      postId,
      user_id,
      STATUS_CODES.DELETED,
      STATUS_CODES.NOT_FOUND,
      STATUS_CODES.FORBIDDEN,
    ]
  );

  return rows[0]?.status;
}

async function deletePostById(postId) {
  const { rows } = await pool.query(
    `
  WITH deleted AS (
  DELETE FROM posts
  WHERE id = $1
  RETURNING id
  ),
  exists_check AS (
    SELECT id FROM posts WHERE id = $1
  )
  SELECT
    CASE
      WHEN (SELECT id FROM deleted) IS NOT NULL THEN $2
      WHEN (SELECT id FROM exists_check) IS NULL THEN $3
    END AS status;
    `,
    [postId, STATUS_CODES.DELETED, STATUS_CODES.NOT_FOUND]
  );

  return rows[0]?.status;
}

async function getUserPosts(userId) {
  const { rows } = await pool.query(
    `
    SELECT id, content, last_updated, created_at FROM posts 
    WHERE user_id = $1;
    `,
    [userId]
  );

  return rows;
}

async function getReferralCode(userId) {
  const { rows } = await pool.query(
    `
    SELECT code, uses, max_uses, valid, created_at FROM referral_codes
    WHERE admin_id = $1;
    `,
    [userId]
  );

  return rows[0];
}

async function upgradeUserToMember(userId, referralCode) {
  const { rows } = await pool.query(
    `
    WITH is_member_check AS (
  SELECT is_member FROM users
  WHERE id = $1 AND is_member = false
),
  is_valid_code_update AS (
  UPDATE referral_codes
     SET uses = uses + 1,
         valid = (uses + 1 < max_uses)
     WHERE (SELECT 1 FROM is_member_check) IS NOT NULL AND code = $2 AND valid = true AND uses < max_uses
     RETURNING *
  ),
  is_valid_membership_update AS (
  UPDATE users SET is_member = true WHERE (SELECT 1 FROM is_valid_code_update) IS NOT NULL AND id = $1
  RETURNING id
  )

  SELECT
    CASE
      WHEN (SELECT is_member FROM is_member_check) IS NULL THEN $3
      WHEN (SELECT id FROM is_valid_code_update) IS NULL THEN $4
      WHEN (SELECT id FROM is_valid_membership_update) IS NOT NULL THEN $5
      ELSE $6
    END AS status;
    `,
    [
      userId,
      referralCode,
      REFERRAL_STATUS_CODES.ALREADY_MEMBER,
      REFERRAL_STATUS_CODES.INVALID_OR_EXHAUSTED_CODE,
      REFERRAL_STATUS_CODES.SUCCESS,
      REFERRAL_STATUS_CODES.FAILED,
    ]
  );

  return rows[0]?.status;
}

async function upgradeUserToAdmin(userId, referralCode) {
  const { rows } = await pool.query(
    `
    WITH is_admin_check AS (
    SELECT is_admin FROM users
    WHERE id = $1 AND is_admin = false
    ), 
    is_valid_upgrade AS (
    UPDATE users
     SET is_admin = true
     WHERE (SELECT 1 FROM is_admin_check) IS NOT NULL AND id = $1
     RETURNING id, email, is_member, is_admin, is_demo, username
    ),
    created_referral_code AS (
      INSERT INTO referral_codes (code, admin_id, max_uses)
      SELECT $2, $1, 5
      WHERE EXISTS (SELECT 1 FROM is_valid_upgrade)
      )

    SELECT 
    CASE 
      WHEN (SELECT is_admin FROM is_admin_check) IS NULL THEN $3
      WHEN (SELECT id FROM is_valid_upgrade) IS NULL THEN $4
      ELSE $5
    END AS status;
`,
    [
      userId,
      referralCode,
      ADMIN_PASSCODE_STATUS.ALREADY_ADMIN,
      ADMIN_PASSCODE_STATUS.UPGRADE_FAILED,
      ADMIN_PASSCODE_STATUS.SUCCESS,
    ]
  );

  return rows[0]?.status;
}

async function deleteUserAccount(userId) {
  const { rows } = await pool.query(
    `
    DELETE FROM users
    WHERE id = $1
    RETURNING id;
    `,
    [userId]
  );

  return rows[0]?.id;
}

async function deleteAllUserPosts(userId) {
  const { rows } = await pool.query(
    `
    DELETE FROM posts
    WHERE user_id = $1
    RETURNING id;
    `,
    [userId]
  );

  return rows.length;
}

export {
  getDemoAdmin,
  getDemoMember,
  getDemoRegular,
  getAllPosts,
  getPostsCount,
  checkEmailExists,
  createNewUser,
  getUserByEmail,
  getUserById,
  createPost,
  getPostById,
  updatePostById,
  deletePost,
  deletePostById,
  getUserPosts,
  getReferralCode,
  upgradeUserToMember,
  upgradeUserToAdmin,
  deleteUserAccount,
  deleteAllUserPosts,
};

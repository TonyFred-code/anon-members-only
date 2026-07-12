import { getAllPosts, getPostsCount } from "../db/queries.js";
import { windowSizing } from "../lib/windowSizing.js";

const POSTS_PER_PAGE = 10;
const WINDOW_SIZE = 5;

async function homeGet(req, res, next) {
  let page = Number(req.query.page ?? 1);

  try {
    const totalPostsCount = await getPostsCount();

    if (totalPostsCount === 0) {
      return res.render("home", {
        posts: [],
        currentPage: 1,
        postWindow: [],
        prevPage: null,
        nextPage: null,
      });
    }

    const pageCount = Math.ceil(totalPostsCount / POSTS_PER_PAGE);

    if (!Number.isInteger(page)) {
      req.flash("info", "Invalid page view detected");
      return res.redirect("/home");
    } else if (page < 1) {
      req.flash("info", "A page value below safe range detected");
      return res.redirect("/home");
    } else if (page > pageCount) {
      req.flash("info", "A page value that exceeded safe range detected");
      return res.redirect(`/home?page=${pageCount}`); // Last page if overflow value is sent;
    }

    const offset = (page - 1) * POSTS_PER_PAGE;
    const posts = await getAllPosts(POSTS_PER_PAGE, offset);

    const postWindow = windowSizing(page, 1, pageCount, WINDOW_SIZE, 2, 2);

    const prevPage = page - 1 >= 1 ? page - 1 : null;
    const nextPage = page + 1 <= pageCount ? page + 1 : null;

    res.render("home", {
      posts,
      currentPage: page,
      postWindow,
      prevPage,
      nextPage,
    });
  } catch (error) {
    next(error);
  }
}

export { homeGet };

import "./config/env.js";
import "./config/passport.js"; // Expose Passport LocalStrategy
import express from "express";
import session from "express-session";
import passport from "passport";
import connectPgSimple from "connect-pg-simple";
import flash from "connect-flash";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { indexRouter } from "./routes/indexRouter.js";
import { loginRouter } from "./routes/loginRouter.js";
import { registerRouter } from "./routes/registerRouter.js";
import { profileRouter } from "./routes/profileRouter.js";
import { homeRouter } from "./routes/homeRouter.js";
import pool from "./db/pool.js";
import { logoutRouter } from "./routes/logoutRouter.js";
import { demoUserRouter } from "./routes/demoUserRouter.js";
import {
  notFoundMiddleware,
  serverErrorMiddleware,
} from "./middleware/errorMiddleware.js";
import {
  attachFlashMessages,
  attachUserLocals,
} from "./middleware/responseModifiers.js";
import { postRouter } from "./routes/postRouter.js";
import { aboutRouter } from "./routes/aboutRouter.js";
import { roleUpgradeRouter } from "./routes/roleUpgradeRouter.js";
import { deleteAccountRouter } from "./routes/deleteAccountRouter.js";
import { deleteAllUserPostsRouter } from "./routes/deleteAllPostsRouter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(express.json());

app.use(express.static(join(__dirname, "public")));

app.set("views", join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// SESSION SETUP
const PGStore = connectPgSimple(session);

app.use(
  session({
    store: new PGStore({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 DAY
      httpOnly: true,
    },
    saveUninitialized: false,
  })
);

// PASSPORT AUTHENTICATION
app.use(passport.initialize());
app.use(passport.session());

// Flash Messages
app.use(flash());
app.use(attachFlashMessages);

// Middleware to expose user locals to every view automatically
app.use(attachUserLocals);

app.use("/posts", deleteAllUserPostsRouter); // Visiting this route deletes all user posts
app.use("/account", deleteAccountRouter); // Visiting the route deletes user account
app.use("/about", aboutRouter); // About page
app.use("/demo", demoUserRouter); // Demo accounts
app.use("/logout", logoutRouter); // Visiting this route logs out the user
app.use("/home", homeRouter); // Home Page (Posts Feed)
app.use("/profile", profileRouter); // Profile page
app.use("/register", registerRouter); // Register Page
app.use("/login", loginRouter); // Log In Page
app.use("/post", postRouter); // All post related Page
app.use("/upgrade", roleUpgradeRouter); // Role upgrade
app.use("/", indexRouter); // Landing Page

// PAGE NOT FOUND MIDDLEWARE
app.use(notFoundMiddleware);
// ERROR HANDLING MIDDLEWARE
app.use(serverErrorMiddleware);

const PORT = process.env.PORT || 3000;

app
  .listen(PORT, () => {
    console.log(`Server listening on PORT: ${PORT}`);
  })
  .on("error", (error) => {
    console.error("Server failed to start with error: ", error);
  });

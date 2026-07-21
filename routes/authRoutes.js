const express = require("express");
const authController = require("../controllers/authController");
const {
    validateRegistration,
    requireAuth,
    requireGuest,
} = require("../middleware/auth");

const router = express.Router();

// Registration routes.
router.get("/register", requireGuest, authController.showRegister);
router.post(
    "/register",
    requireGuest,
    validateRegistration,
    authController.register,
);

// Login and logout routes.
router.get("/login", requireGuest, authController.showLogin);
router.post("/login", requireGuest, authController.login);
router.get("/logout", requireAuth, authController.logout);

// Enhancement 2: profile management and secure password change.
router.get("/profile", requireAuth, authController.showProfile);
router.post("/profile", requireAuth, authController.updateProfile);
router.post(
    "/profile/change-password",
    requireAuth,
    authController.changePassword,
);

module.exports = router;
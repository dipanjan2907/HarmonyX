const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { getMe } = require("../controllers/me");
const { authUser } = require("../middlewares/auth.middleware");

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);
router.get("/me", authUser, getMe);
router.post("/logout", authController.logoutUser);

module.exports = router;

const express = require("express");
const router = express.Router();
const {signup, login, verifyOTP,forgotPassword,verifyResetOTP,resetPassword,getProfile,updateProfile,changeTemporaryPassword} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

//signUp API
router.post("/signup",signup);

//login API
router.post("/login", login);


router.post("/verify-otp", verifyOTP);

router.post("/forgot-password",forgotPassword);

router.post("/verify-reset-otp",verifyResetOTP);

router.post("/reset-password", resetPassword);

router.get("/profile",authMiddleware,getProfile);

router.put("/profile",authMiddleware, updateProfile);




router.post(
  "/change-temporary-password",
  authMiddleware,
  changeTemporaryPassword
);

module.exports = router;
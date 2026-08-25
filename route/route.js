const express = require("express");
const {
  Signup,
  Login,
  checkauth,
  updateProfile,
} = require("../controller/userController");

const ProtectRoute = require("../middleware/auth");

const router = express.Router();

router.post("/signup", Signup);
router.post("/login", Login);

router.get("/check", ProtectRoute, checkauth);

router.put("/update", ProtectRoute, updateProfile);

module.exports = router;
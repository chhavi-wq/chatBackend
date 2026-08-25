require("dotenv").config();
const User = require("../model/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cloudinary = require("../cloudinary");

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      email: user.email,
      id: user._id,
    },
    process.env.JWT_KEY,
    {
      expiresIn: "1h",
    }
  );
};

// Signup
const Signup = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      bio,
    } = req.body;

    // Check fields
    if (!fullName || !email || !bio || !password) {
      return res.status(400).json({
        success: false,
        message: "Fields are missing!",
      });
    }

    // Check existing user
    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash password
    const hashPass = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      fullName,
      email,
      password: hashPass,
      bio,
    });

    await newUser.save();

    // Generate token
    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      userData: newUser,
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Login
const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user_data = await User.findOne({ email });

    if (!user_data) {
      return res.status(404).json({
        success: false,
        message: "Email not found",
      });
    }

    const comparedPassword = await bcrypt.compare(
      password,
      user_data.password
    );

    if (!comparedPassword) {
      return res.status(400).json({
        success: false,
        message: "Password incorrect!",
      });
    }

    const token = jwt.sign(
      {
        email: user_data.email,
        id: user_data._id,
      },
      process.env.JWT_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      userData: user_data,
      token,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

// Check authentication
const checkauth = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const {
      bio,
      fullName,
      profilePic,
    } = req.body;

    // Get user ID from authenticated user
    const userId = req.user._id;

    let updatedUser;

    if (!profilePic) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          bio,
          fullName,
        },
        {
          new: true,
        }
      );
    } else {
      // Upload profile picture
      const upload =
        await cloudinary.uploader.upload(profilePic);

      updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          profilePic: upload.secure_url,
          bio,
          fullName,
        },
        {
          new: true,
        }
      );
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = {
  Signup,
  Login,
  checkauth,
  updateProfile,
};
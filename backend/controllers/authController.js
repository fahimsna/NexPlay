const User = require("../models/User");
const Company = require("../models/Company");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// GENERATE TOKEN
const generateToken = (id, role) => {
  return jwt.sign(
    {
      id,
      role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

// Emails are stored lowercase (see User model), so always compare that way.
// Phones often auto-capitalise the first letter or add a trailing space.
const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

// Only these roles can be chosen at sign-up. Admins are created manually.
const SELF_REGISTER_ROLES = ["user", "company"];

// REGISTER

const register = async (req, res) => {
  try {
    const { fullName, password, companyName } = req.body;

    const email = normalizeEmail(req.body.email);
    const username =
      typeof req.body.username === "string" ? req.body.username.trim() : "";
    const role = req.body.role || "user";

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        message: "Full name, username, email and password are required",
      });
    }

    if (!SELF_REGISTER_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Invalid account type",
      });
    }

    if (role === "company" && !companyName?.trim()) {
      return res.status(400).json({
        message: "Company name required",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        message:
          existingUser.email === email
            ? "An account with this email already exists"
            : "This username is already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      username,
      email,
      password: hashedPassword,
      role,
    });

    // CREATE COMPANY PROFILE

    if (user.role === "company") {
      try {
        await Company.create({
          ownerId: user._id,

          companyName: companyName.trim(),

          description: "",

          website: "",

          industry: "Entertainment",

          location: "",

          status: "pending",
        });
      } catch (companyError) {
        // Don't leave a half-created account that blocks this email.
        await User.deleteOne({ _id: user._id });

        throw companyError;
      }
    }

    res.status(201).json({
      message: "Registration successful",

      user: {
        id: user._id,

        fullName: user.fullName,

        username: user.username,

        email: user.email,

        role: user.role,
      },

      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "An account with this email or username already exists",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

// LOGIN

const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }

    res.json({
      message: "Login successful",

      user: {
        id: user._id,

        fullName: user.fullName,

        username: user.username,

        email: user.email,

        role: user.role,
      },

      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET CURRENT USER

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  register,

  login,

  getMe,
};

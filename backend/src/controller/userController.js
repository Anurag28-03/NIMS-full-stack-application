import User, { roles } from '../models/users.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { broadcast } from '../utils/sse.js';

const tabsToObject = (tabs) => {
  if (!tabs) return {};
  try {
    if (tabs instanceof Map) return Object.fromEntries(tabs);
    if (typeof tabs.toObject === 'function') return tabs.toObject();
    if (typeof tabs === 'object') return tabs;
  } catch (e) {}
  return {};
};

// SIGNUP CONTROLLER
const signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role, tabs } = req.body;

    if (!name || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const normalizedRole = role.trim();

    if (!Object.values(roles).includes(normalizedRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Creating SuperAdmin is allowed but this route is protected by `isSuperAdmin` middleware in routes,
    // so only an authenticated SuperAdmin can call this endpoint to create another SuperAdmin.

    // Only an authenticated SuperAdmin can create User or Admin
    if (normalizedRole === roles.USER || normalizedRole === roles.ADMIN) {
      const authHeader = req.headers.authorization || req.headers.Authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Only SuperAdmin can register User or Admin" });
      }

      const token = authHeader.split(' ')[1];
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
      }

      const requestingUser = await User.findById(decoded.id);
      if (!requestingUser || requestingUser.role !== roles.SUPERADMIN) {
        return res.status(403).json({ message: "Only SuperAdmin can register User or Admin" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUserData = {
      username: name,
      email,
      password: hashedPassword,
      role: normalizedRole,
    };

    // accept optional per-user tabs permissions (object of tabId -> boolean)
    if (tabs && typeof tabs === 'object') {
      newUserData.tabs = tabs;
    }

    const newUser = new User(newUserData);

    await newUser.save();

    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.username,
        email: newUser.email,
        role: newUser.role,
        tabs: tabsToObject(newUser.tabs),
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN CONTROLLER
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: existingUser._id, role: existingUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      user: {
        id: existingUser._id,
        name: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        tabs: tabsToObject(existingUser.tabs),
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET USERS
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, "-password");
    const payload = users.map(u => ({ id: u._id, username: u.username, email: u.email, role: u.role, tabs: tabsToObject(u.tabs) }));
    res.json(payload);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// VERIFY TOKEN
const verify = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const userObj = {
      id: user._id,
      name: user.username,
      email: user.email,
      role: user.role,
      tabs: tabsToObject(user.tabs),
    };

    return res.status(200).json({ message: 'Token valid', user: userObj });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// UPDATE USER TABS (SuperAdmin only via middleware)
const updateUserTabs = async (req, res) => {
  try {
    const { id } = req.params;
    const { tabs } = req.body;
    if (!tabs || typeof tabs !== 'object') return res.status(400).json({ message: 'Invalid tabs payload' });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // allow changing tabs for any user (Admins/SuperAdmins included)
    user.tabs = tabs;
    await user.save();

    // Broadcast to SSE clients that a user's tabs changed
    try {
      broadcast('userTabsUpdated', { userId: String(user._id), tabs: Object.fromEntries(user.tabs || {}) });
    } catch (e) {
      console.error('Broadcast error', e);
    }

    return res.json({ message: 'User tabs updated', user: { id: user._id, username: user.username, email: user.email, role: user.role, tabs: Object.fromEntries(user.tabs || {}) } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export { signup, login, getUsers, verify, updateUserTabs };
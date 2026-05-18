import User from '../models/User.js';
import { generateToken } from '../config/jwt.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      res.status(400);
      throw new Error('Email đã được sử dụng.');
    }
    const user = await User.create({ name, email, password });
    const token = generateToken({ id: user._id, role: user.role });
    res.status(201).json({ status: 'success', data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Email hoặc mật khẩu không đúng.');
    }
    const token = generateToken({ id: user._id, role: user.role });
    res.json({ status: 'success', data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res) => {
  res.json({ status: 'success', data: { user: req.user } });
};
export const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar, password } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (avatar) user.avatar = avatar;
    if (password) user.password = password;
    await user.save();
    res.json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ status: 'success', count: users.length, data: { users } });
  } catch (error) {
    next(error);
  }
};

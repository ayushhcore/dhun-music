const userModel = require('../models/user.model');
const jsonwebtoken = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const prod = process.env.NODE_ENV === 'production';
const cookieOptions = {
    httpOnly: true,
    secure: prod,
    sameSite: prod ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
};
const publicUser = (u) => ({ id: u._id, username: u.username, email: u.email, role: u.role });
const signToken = (u) => jsonwebtoken.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

async function registerUser(req, res) {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Username, email and password are required' });
    }
    const exists = await userModel.findOne({ $or: [{ username }, { email }] });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const hash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
        username, email, password: hash,
        role: role === 'artist' ? 'artist' : 'user' // never allow self-registering as admin
    });
    res.cookie("token", signToken(user), cookieOptions);
    res.status(201).json({ message: 'User registered successfully', user: publicUser(user) });
}

async function loginUser(req, res) {
    const { username, email, password } = req.body;
    const user = await userModel.findOne({ $or: [{ username }, { email }] });
    if (!user) return res.status(400).json({ message: "user not found" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "invalid password" });

    res.cookie("token", signToken(user), cookieOptions);
    res.status(200).json({ message: "user logged in successfully", user: publicUser(user) });
}

async function logoutUser(req, res) {
    res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
    res.status(200).json({ message: "user logged out successfully" });
}

async function getMe(req, res) {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    res.status(200).json({ user: publicUser(user) });
}

module.exports = { registerUser, loginUser, logoutUser, getMe };

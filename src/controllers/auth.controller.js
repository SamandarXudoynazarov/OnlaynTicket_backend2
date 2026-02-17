const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { asyncHandler } = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');

const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone = '', password } = req.body || {};
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ message: 'firstName, lastName, email, password are required' });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ firstName, lastName, email: email.toLowerCase(), phone, passwordHash });

  const payload = { sub: user._id.toString(), role: user.role };
  res.status(201).json({
    user: user.toPublic(),
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'email and password are required' });

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const payload = { sub: user._id.toString(), role: user.role };
  res.json({
    user: user.toPublic(),
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: user.toPublic() });
});

module.exports = { register, login, me };

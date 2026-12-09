const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to a strong secret in production.');
  }
  return 'sp_industries_dev_fallback_secret_change_me';
}

function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function protectAdmin(req, res, next) {
  try {
    let token = null;

    if (req.cookies && req.cookies.sp_admin_token) {
      token = req.cookies.sp_admin_token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to the admin dashboard.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const admin = await Admin.findById(decoded.id).select('-passwordHash');

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Admin account is invalid or inactive.',
      });
    }

    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.',
    });
  }
}

async function optionalAdmin(req, _res, next) {
  try {
    let token = null;
    if (req.cookies && req.cookies.sp_admin_token) {
      token = req.cookies.sp_admin_token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7).trim();
    }
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      const admin = await Admin.findById(decoded.id).select('-passwordHash');
      if (admin && admin.isActive) {
        req.admin = admin;
      }
    }
  } catch {
    // Public fallback if token is absent/expired
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions for this operation.',
      });
    }
    next();
  };
}

module.exports = { protectAdmin, optionalAdmin, requireRole, signAdminToken, getJwtSecret };

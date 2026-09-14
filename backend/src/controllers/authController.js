const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');

  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
    },
    secret,
    {
      expiresIn: '7d',
    }
  );
}

function parseCoordinates(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) return null;
  const lng = Number(coordinates[0]);
  const lat = Number(coordinates[1]);
  if (Number.isNaN(lng) || Number.isNaN(lat)) return null;
  // Basic validity ranges for geo coordinates
  if (lng < -180 || lng > 180) return null;
  if (lat < -90 || lat > 90) return null;
  return [lng, lat];
}

async function registerUser(req, res) {
  try {
    const { name, email, password, role, shopDetails, kycDocuments } = req.body || {};

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'name is required' });
    }
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'password is required and must be at least 6 characters' });
    }

    const normalizedRole = role || 'customer';
    if (!['customer', 'seller', 'delivery_partner', 'admin'].includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const userPayload = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: normalizedRole,
    };

    if (normalizedRole === 'seller') {
      // Strict parse & validate shopDetails
      const parsedShopName = shopDetails?.shopName;
      const parsedAddress = shopDetails?.address;
      const parsedCoords = parseCoordinates(shopDetails?.location?.coordinates);

      if (!parsedShopName || typeof parsedShopName !== 'string' || parsedShopName.trim().length === 0) {
        return res.status(400).json({ message: 'shopDetails.shopName is required' });
      }
      if (!parsedAddress || typeof parsedAddress !== 'string' || parsedAddress.trim().length === 0) {
        return res.status(400).json({ message: 'shopDetails.address is required' });
      }
      if (!parsedCoords) {
        return res.status(400).json({ message: 'shopDetails.location.coordinates must be [lng, lat] with valid ranges' });
      }

      if (!Array.isArray(kycDocuments) || kycDocuments.length === 0) {
        return res.status(400).json({ message: 'kycDocuments is required for seller registration' });
      }

      const parsedKyc = [];
      for (const doc of kycDocuments) {
        const documentType = doc?.documentType;
        const documentNumber = doc?.documentNumber;
        const status = doc?.status;

        if (!['GSTIN', 'Shop_License', 'Identity_Proof'].includes(documentType)) {
          return res.status(400).json({ message: 'Invalid kycDocuments.documentType' });
        }
        if (!documentNumber || typeof documentNumber !== 'string' || documentNumber.trim().length < 2) {
          return res.status(400).json({ message: 'Invalid kycDocuments.documentNumber' });
        }
        const normalizedStatus = ['pending', 'verified', 'rejected'].includes(status) ? status : 'pending';

        parsedKyc.push({
          documentType,
          documentNumber: documentNumber.trim(),
          status: normalizedStatus,
        });
      }

      userPayload.shopDetails = {
        shopName: parsedShopName.trim(),
        address: parsedAddress.trim(),
        location: {
          type: 'Point',
          coordinates: parsedCoords,
        },
      };

      userPayload.kycDocuments = parsedKyc;
      userPayload.isApproved = false;
    }

    const created = await User.create(userPayload);

    const token = signToken(created);

    // Build response payload excluding passwordHash
    const responseUser = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      role: created.role,
      isApproved: created.isApproved,
      shopDetails: created.shopDetails,
      kycDocuments: created.kycDocuments,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };

    return res.status(201).json({ token, user: responseUser });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[authController.registerUser]', err);
    return res.status(500).json({ message: 'Server error during registration' });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'email is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ message: 'password is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);

    const responseUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.role === 'seller'
        ? {
            isApproved: user.isApproved,
            shopDetails: user.shopDetails,
            kycDocuments: user.kycDocuments,
          }
        : {}),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return res.status(200).json({ token, user: responseUser });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[authController.loginUser]', err);
    return res.status(500).json({ message: 'Server error during login' });
  }
}

async function getMe(req, res) {
  try {
    // req.user created by protect middleware
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const responseUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.role === 'seller'
        ? {
            isApproved: user.isApproved,
            shopDetails: user.shopDetails,
            kycDocuments: user.kycDocuments,
          }
        : {}),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return res.status(200).json({ user: responseUser });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[authController.getMe]', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  registerUser,
  loginUser,
  getMe,
};


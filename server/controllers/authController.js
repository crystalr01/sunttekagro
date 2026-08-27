import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'Sunttekagro_secret_jwt_key_2026_super_secure', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = email ? email.trim().toLowerCase() : '';

    const userExists = await prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } }
    });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(password)) {
      res.status(400);
      throw new Error('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        phone
      }
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email ? email.trim().toLowerCase() : '';

    const user = await prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } }
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Reactivate account if it was deactivated
      if (user.status === 'DEACTIVATED') {
        await prisma.user.update({
          where: { id: user.id },
          data: { status: 'ACTIVE', deactivatedAt: null }
        });
        user.status = 'ACTIVE';
      }
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user.id)
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, phone: true, role: true, addresses: true, walletPoints: true, rewardTransactions: { orderBy: { createdAt: 'desc' } } }
    });
    if (user) {
      res.json(user);
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate user account
// @route   POST /api/auth/deactivate
export const deactivateAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'DEACTIVATED',
        deactivatedAt: new Date()
      }
    });

    // Remove from promotional subscribers
    try {
      await prisma.subscriber.delete({
        where: { email: user.email }
      });
    } catch (e) {
      // Ignore if not subscribed
    }

    res.json({ message: 'Account successfully deactivated' });
  } catch (error) {
    next(error);
  }
};

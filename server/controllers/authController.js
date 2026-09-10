import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { sendEmail } from '../utils/sendEmail.js';
import { sendWhatsAppOtp, sendWhatsAppWelcome, formatPhoneNumber } from '../utils/whatsappService.js';


const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'Sunttekagro_secret_jwt_key_2026_super_secure', {
    expiresIn: '30d',
  });
};

// In-memory store for pending WhatsApp registrations
const pendingRegistrations = new Map();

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

    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : null;

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        phone: cleanPhone
      }
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user.id)
    });

    // Send WhatsApp Welcome message after successful registration (fire-and-forget)
    // setImmediate ensures the HTTP 201 response is dispatched first
    if (phone) {
      setImmediate(() => {
        sendWhatsAppWelcome(phone, user.name).catch(err =>
          console.error('[REGISTER] Unexpected welcome error:', err.message)
        );
      });
    }
  } catch (error) {
    next(error);
  }
};


// @desc    Send WhatsApp OTP for registration
// @route   POST /api/auth/send-registration-otp
export const sendRegistrationOtp = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone) {
      res.status(400);
      throw new Error('Please provide full name, email, password, and WhatsApp phone number.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const formattedPhone = formatPhoneNumber(phone);

    if (!formattedPhone || formattedPhone.length < 10) {
      res.status(400);
      throw new Error('Please enter a valid 10-digit mobile number.');
    }

    // Check if user already exists with this email
    const userExists = await prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } }
    });
    if (userExists) {
      res.status(400);
      throw new Error('An account already exists with this email address.');
    }

    // Check if phone number already registered
    const phoneExists = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: phone.trim() },
          { phone: formattedPhone },
          { phone: formattedPhone.slice(2) }
        ]
      }
    });
    if (phoneExists) {
      res.status(400);
      throw new Error('This WhatsApp mobile number is already registered.');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(password)) {
      res.status(400);
      throw new Error('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    pendingRegistrations.set(formattedPhone, {
      name: name.trim(),
      email: normalizedEmail,
      phone: formattedPhone,
      rawPhone: phone.trim(),
      password: hashedPassword,
      otp,
      expires
    });

    // Send WhatsApp OTP via Click2API
    try {
      await sendWhatsAppOtp(formattedPhone, otp);
    } catch (sendErr) {
      console.error('[AUTH OTP DISPATCH ERROR]', sendErr.message);
      // Non-fatal logging: still allow devOtp in development
    }

    console.log(`[AUTH OTP GENERATED] Phone: +${formattedPhone}, OTP: ${otp}`);

    res.status(200).json({
      success: true,
      message: `Verification code generated for +${formattedPhone}`,
      phone: formattedPhone,
      devOtp: otp
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify WhatsApp OTP and complete registration
// @route   POST /api/auth/verify-registration-otp
export const verifyRegistrationOtp = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      res.status(400);
      throw new Error('Phone number and OTP code are required.');
    }

    const formattedPhone = formatPhoneNumber(phone);
    const pendingData = pendingRegistrations.get(formattedPhone);

    if (!pendingData) {
      res.status(400);
      throw new Error('No pending registration session found or code expired. Please fill the registration form again.');
    }

    if (Date.now() > pendingData.expires) {
      pendingRegistrations.delete(formattedPhone);
      res.status(400);
      throw new Error('Verification code has expired. Please request a new code.');
    }

    if (pendingData.otp !== String(otp).trim()) {
      res.status(400);
      throw new Error('Incorrect verification code. Please check WhatsApp and try again.');
    }

    // Create verified user
    const user = await prisma.user.create({
      data: {
        name: pendingData.name,
        email: pendingData.email,
        password: pendingData.password,
        phone: pendingData.rawPhone || pendingData.phone
      }
    });

    // Clean up temporary OTP store
    pendingRegistrations.delete(formattedPhone);

    console.log(`[AUTH] User successfully registered via WhatsApp OTP: ${user.email} (+${formattedPhone})`);

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user.id)
    });

    // Send WhatsApp Welcome message after OTP-verified registration (fire-and-forget)
    setImmediate(() => {
      sendWhatsAppWelcome(pendingData.rawPhone || pendingData.phone, user.name).catch(err =>
        console.error('[OTP REGISTER] Unexpected welcome error:', err.message)
      );
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Resend WhatsApp OTP
// @route   POST /api/auth/resend-registration-otp
export const resendRegistrationOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    const formattedPhone = formatPhoneNumber(phone);
    const pendingData = pendingRegistrations.get(formattedPhone);

    if (!pendingData) {
      res.status(400);
      throw new Error('Registration session expired. Please submit the form again.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    pendingData.otp = otp;
    pendingData.expires = Date.now() + 10 * 60 * 1000;
    pendingRegistrations.set(formattedPhone, pendingData);

    // Send WhatsApp OTP via Click2API Meta Gateway
    try {
      await sendWhatsAppOtp(formattedPhone, otp);
    } catch (sendErr) {
      console.error('[AUTH OTP RESEND DISPATCH ERROR]', sendErr.message);
    }

    console.log(`[AUTH OTP RESENT] Phone: +${formattedPhone}, OTP: ${otp}`);

    res.status(200).json({
      success: true,
      message: `A new verification code has been generated for +${formattedPhone}`,
      devOtp: otp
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
        phone: user.phone,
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

// @desc    Update user profile
// @route   PUT /api/auth/profile
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, password } = req.body;
    const updateData = {};

    if (name !== undefined && name.trim()) {
      updateData.name = name.trim();
    }

    if (phone !== undefined) {
      const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
      updateData.phone = cleanPhone || null;
    }

    if (password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
      if (!passwordRegex.test(password)) {
        res.status(400);
        throw new Error('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.');
      }
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        walletPoints: true
      }
    });

    res.json({
      ...updatedUser,
      token: generateToken(updatedUser.id)
    });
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

// In-memory OTP store for password reset
const otpStore = new Map();

// @desc    Initiate forgot password (send WhatsApp & Email OTP)
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { identifier, email, phone } = req.body;
    const input = String(identifier || email || phone || '').trim();
    if (!input) {
      res.status(400);
      throw new Error('Please enter your registered mobile number or email address');
    }

    const cleanPhone = input.replace(/\D/g, '').slice(-10);
    const normalizedEmail = input.toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: normalizedEmail, mode: 'insensitive' } },
          ...(cleanPhone.length === 10 ? [{ phone: cleanPhone }] : [])
        ]
      }
    });

    if (!user) {
      res.status(404);
      throw new Error('No account found with this mobile number or email address.');
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 15 * 60 * 1000; // 15 mins validity

    const resetKey = user.id;
    otpStore.set(resetKey, { otp, expires, userId: user.id });
    if (user.email) {
      otpStore.set(user.email.toLowerCase(), { otp, expires, userId: user.id });
    }

    let sentViaWhatsApp = false;
    const targetPhone = user.phone || (cleanPhone.length === 10 ? cleanPhone : null);

    // Send WhatsApp OTP via Click2API Meta Cloud Gateway
    if (targetPhone) {
      try {
        const waRes = await sendWhatsAppOtp(targetPhone, otp);
        if (waRes && waRes.success) {
          sentViaWhatsApp = true;
        }
      } catch (err) {
        console.error('[FORGOT PASS WHATSAPP ERROR]', err.message);
      }
    }

    // Send Email via Nodemailer SMTP if configured
    if (user.email) {
      try {
        const htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e0e0e0; border-radius: 16px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px; border-bottom: 2px solid #0B3C2D; padding-bottom: 16px;">
              <h2 style="color: #0B3C2D; margin: 0; font-size: 24px;">Sunttek Agro</h2>
              <p style="color: #666; font-size: 14px; margin: 4px 0 0 0;">Password Reset Verification Code</p>
            </div>
            <div style="padding: 24px; background-color: #F8FAF8; border-radius: 12px; text-align: center; border: 1px solid #E2EBF0;">
              <p style="font-size: 15px; color: #333333; margin-bottom: 16px; font-weight: 600;">
                Hello ${user.name || 'Valued Customer'},
              </p>
              <p style="font-size: 14px; color: #555555; margin-bottom: 20px; line-height: 1.5;">
                We received a request to reset your Sunttek Agro account password. Please use the 6-digit verification code below to complete your password reset:
              </p>
              <div style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #E8612C; padding: 14px 28px; background: #ffffff; border: 2px dashed #E8612C; display: inline-block; border-radius: 10px; box-shadow: 0 4px 12px rgba(232,97,44,0.15);">
                ${otp}
              </div>
              <p style="font-size: 13px; color: #777777; margin-top: 20px; line-height: 1.4;">
                This verification code is valid for <strong>15 minutes</strong>.<br />
                If you did not request a password reset, please ignore this message.
              </p>
            </div>
            <div style="text-align: center; margin-top: 24px; font-size: 12px; color: #999999;">
              © 2026 Sunttek Agro Private Limited.
            </div>
          </div>
        `;

        await sendEmail({
          to: user.email,
          subject: '🔑 Your Sunttek Agro Password Reset Code',
          html: htmlContent
        });
      } catch (emailErr) {
        // Non-fatal if SMTP is not set up
      }
    }

    const maskedPhone = targetPhone ? `+91 ******${targetPhone.slice(-4)}` : null;
    const message = sentViaWhatsApp
      ? `Verification code dispatched to your WhatsApp (${maskedPhone})`
      : `Verification code sent to ${user.email}. Please check your inbox.`;

    console.log(`[PASSWORD RESET OTP] Target: ${user.email} (${targetPhone}), Code: ${otp}`);

    res.json({
      success: true,
      resetKey,
      email: user.email,
      maskedPhone,
      sentViaWhatsApp,
      message,
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using OTP code
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
  try {
    const { resetKey, identifier, email, otp, newPassword } = req.body;

    if (!otp || !newPassword) {
      res.status(400);
      throw new Error('Verification code and new password are required');
    }

    let storedData = null;
    let userId = null;

    if (resetKey && otpStore.has(resetKey)) {
      storedData = otpStore.get(resetKey);
      userId = storedData.userId;
    } else {
      const input = String(identifier || email || '').trim().toLowerCase();
      const cleanPhone = input.replace(/\D/g, '').slice(-10);

      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: { equals: input, mode: 'insensitive' } },
            ...(cleanPhone.length === 10 ? [{ phone: cleanPhone }] : [])
          ]
        }
      });

      if (user && otpStore.has(user.id)) {
        storedData = otpStore.get(user.id);
        userId = user.id;
      } else if (user && user.email && otpStore.has(user.email.toLowerCase())) {
        storedData = otpStore.get(user.email.toLowerCase());
        userId = user.id;
      }
    }

    if (!storedData || storedData.expires < Date.now()) {
      res.status(400);
      throw new Error('Verification code has expired or is invalid. Please request a new code.');
    }

    if (String(storedData.otp).trim() !== String(otp).trim()) {
      res.status(400);
      throw new Error('Invalid verification code. Please check your WhatsApp/Email and try again.');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      res.status(400);
      throw new Error('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    if (resetKey) otpStore.delete(resetKey);
    if (userId) otpStore.delete(userId);
    if (updatedUser.email) otpStore.delete(updatedUser.email.toLowerCase());

    res.json({
      success: true,
      email: updatedUser.email,
      message: 'Password reset successful! You can now sign in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

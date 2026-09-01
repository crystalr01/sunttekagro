import nodemailer from 'nodemailer';

/**
 * Send Email helper using Nodemailer SMTP
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT, 10) || 587;
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

    if (!user || !pass) {
      console.warn(`[SMTP NOTICE] SMTP credentials (SMTP_USER & SMTP_PASS) not set in .env. Password reset email for ${to} logged to server console.`);
      return false;
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for 587 / other ports
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Sunttek Agro'}" <${user}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[SMTP SUCCESS] Password reset OTP email dispatched to ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[SMTP ERROR] Failed to send email to ${to}:`, error.message);
    return false;
  }
};

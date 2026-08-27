import nodemailer from 'nodemailer';

let transporter;
let isInitializing = false;

const initTransporter = async () => {
  if (transporter || isInitializing) return;
  isInitializing = true;
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
    console.log('[Email] Ready to send mock emails with Ethereal');
  } catch (err) {
    console.error('[Email] Failed to create Ethereal test account:', err);
  } finally {
    isInitializing = false;
  }
};

/**
 * Send an email using Ethereal (mock SMTP for development)
 */
export const sendEmail = async ({ to, subject, html }) => {
  try {
    // Lazily initialize the transporter
    await initTransporter();

    if (!transporter) {
      console.warn('[Email] Transporter not ready yet or failed to initialize.');
      return false;
    }

    const info = await transporter.sendMail({
      from: '"Sunttekagro" <info@sunttekagriculture.com>',
      to,
      subject,
      html,
    });

    console.log(`[Email] Message sent: ${info.messageId}`);
    console.log(`[Email] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    return true;
  } catch (err) {
    console.error('[Email] Failed to send email:', err);
    return false;
  }
};

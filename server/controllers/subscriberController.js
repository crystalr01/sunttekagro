import prisma from '../config/prisma.js';
import { sendEmail } from '../utils/sendEmail.js';

// @desc    Subscribe a new email to newsletter
// @route   POST /api/subscribers
// @access  Public
export const addSubscriber = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Check if already subscribed
    const existing = await prisma.subscriber.findUnique({
      where: { email },
    });

    if (existing) {
      // It's okay to just pretend it worked so we don't leak user emails, 
      // or we can return 200 anyway since the outcome is the same.
      return res.status(200).json({ message: 'Already subscribed' });
    }

    const subscriber = await prisma.subscriber.create({
      data: { email },
    });

    // Send welcome email with "Pros of Fertilizers"
    const htmlContent = `
      <div style="font-family: sans-serif; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0b4736;">Welcome to the Sunttekagro Community! 🌿</h2>
        <p>Thank you for subscribing to our newsletter. You're now on the list to receive weekly expert plant care tips, exclusive deals, and seasonal guides.</p>
        
        <h3 style="color: #e8612c; margin-top: 30px;">Why Use Fertilizers? (The Pros!)</h3>
        <ul style="line-height: 1.6;">
          <li><strong>Boosts Growth:</strong> Fertilizers provide essential nutrients like Nitrogen, Phosphorus, and Potassium (NPK) that soil may lack, leading to faster, healthier growth.</li>
          <li><strong>Brighter Blooms & Greener Leaves:</strong> Proper nutrition enhances the color and vibrancy of your plant's foliage and flowers.</li>
          <li><strong>Improves Resistance:</strong> Well-fed plants have stronger immune systems, making them more resilient against pests and diseases.</li>
          <li><strong>Better Yields:</strong> For fruit and vegetable plants, the right fertilizer dramatically increases the size and quality of your harvest!</li>
        </ul>

        <p style="margin-top: 30px; font-size: 0.9em; color: #666;">
          Keep an eye on your inbox for more tips and special offers!<br/>
          <em>- The Sunttekagro Team</em>
        </p>
      </div>
    `;

    await sendEmail({
      to: email,
      subject: 'Welcome to Sunttekagro! 🌿 + The Pros of Fertilizers',
      html: htmlContent,
    });

    res.status(201).json(subscriber);
  } catch (error) {
    console.error('Error adding subscriber:', error);
    res.status(500).json({ message: 'Server error adding subscriber' });
  }
};

// @desc    Get all subscribers
// @route   GET /api/subscribers
// @access  Private/Admin
export const getSubscribers = async (req, res) => {
  try {
    const subscribers = await prisma.subscriber.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(subscribers);
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    res.status(500).json({ message: 'Server error fetching subscribers' });
  }
};

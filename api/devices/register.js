// In-memory storage for demo (use database in production)
let deviceTokens = new Map(); // token -> userId

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { token, userId, userAgent, platform } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Device token is required' });
    }

    // Store device information
    deviceTokens.set(token, userId || 'anonymous');

    // You might want to store additional device info in a database
    console.log(`Device registered: ${platform} - ${userAgent}`);

    res.json({ success: true, message: 'Device registered successfully' });
  } catch (error) {
    console.error('Error registering device:', error);
    res.status(500).json({ error: 'Failed to register device' });
  }
}
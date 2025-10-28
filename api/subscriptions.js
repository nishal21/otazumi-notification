// In-memory storage for demo (use database in production)
let userSubscriptions = new Map(); // userId -> animeIds

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, animeId } = req.body;

    if (!userId || !animeId) {
      return res.status(400).json({ error: 'User ID and Anime ID are required' });
    }

    if (!userSubscriptions.has(userId)) {
      userSubscriptions.set(userId, new Set());
    }

    userSubscriptions.get(userId).add(animeId);

    res.json({ success: true, message: 'Subscribed to anime notifications' });
  } catch (error) {
    console.error('Error subscribing to anime:', error);
    res.status(500).json({ error: 'Failed to subscribe to anime' });
  }
}
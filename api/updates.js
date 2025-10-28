const { checkAnimeUpdates } = require('../_utils');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { since, subscriptions } = req.query;
    const subscribedAnimeIds = subscriptions ? subscriptions.split(',').filter(id => id) : [];

    console.log('Checking updates for subscriptions:', subscribedAnimeIds);

    const updates = [];

    // Check each subscribed anime for updates
    for (const animeId of subscribedAnimeIds) {
      try {
        const animeUpdates = await checkAnimeUpdates(animeId);
        if (animeUpdates) {
          updates.push(animeUpdates);
        }
      } catch (error) {
        console.error(`Error checking updates for anime ${animeId}:`, error.message);
      }
    }

    // If no subscriptions specified, check a few popular anime
    if (updates.length === 0 && subscribedAnimeIds.length === 0) {
      const popularAnimeIds = ['1', '21', '20', '269']; // One Piece, Death Note, Naruto, Bleach

      for (const animeId of popularAnimeIds) {
        try {
          const animeUpdates = await checkAnimeUpdates(animeId);
          if (animeUpdates) {
            updates.push(animeUpdates);
          }
        } catch (error) {
          console.error(`Error checking updates for popular anime ${animeId}:`, error.message);
        }
      }
    }

    console.log(`Found ${updates.length} updates`);
    res.status(200).json({ updates });
  } catch (error) {
    console.error('Error checking for updates:', error);
    res.status(500).json({ error: 'Failed to check for updates' });
  }
}
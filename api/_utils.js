const admin = require('firebase-admin');
const axios = require('axios');

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // You'll need to add your Firebase service account key
  // For Vercel, add it as an environment variable or upload the JSON file
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
    : null;

  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
}

// Configuration
const ANIME_API_BASE = process.env.ANIME_API_URL || 'https://api.example.com'; // Replace with your anime API base URL

// In-memory storage (use Redis or database in production)
let userSubscriptions = new Map();
let deviceTokens = new Map();
let lastAnimeData = new Map();

// Helper functions
async function fetchAnimeData(animeId) {
  try {
    const response = await axios.get(`${ANIME_API_BASE}/anime/${animeId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching anime data for ${animeId}:`, error.message);
    return null;
  }
}

async function fetchAnimeEpisodes(animeId) {
  try {
    const response = await axios.get(`${ANIME_API_BASE}/anime/${animeId}/episodes`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching episodes for ${animeId}:`, error.message);
    return [];
  }
}

async function checkAnimeUpdates(animeId) {
  try {
    const currentData = await fetchAnimeData(animeId);
    const currentEpisodes = await fetchAnimeEpisodes(animeId);

    if (!currentData) return null;

    const lastData = lastAnimeData.get(animeId);
    const updates = {
      animeId,
      title: currentData.title || currentData.japanese_title,
      poster: currentData.poster,
      hasUpdates: false,
      newEpisodes: [],
      statusChanged: false,
      lastUpdated: new Date().toISOString()
    };

    if (lastData && lastData.episodeCount !== undefined) {
      const newEpisodeCount = currentEpisodes.length;
      if (newEpisodeCount > lastData.episodeCount) {
        updates.hasUpdates = true;
        updates.newEpisodes = Array.from(
          { length: newEpisodeCount - lastData.episodeCount },
          (_, i) => lastData.episodeCount + i + 1
        );
        updates.latestEpisode = newEpisodeCount;
      }
    }

    if (lastData && lastData.status !== currentData.status) {
      updates.hasUpdates = true;
      updates.statusChanged = true;
      updates.newStatus = currentData.status;
    }

    lastAnimeData.set(animeId, {
      episodeCount: currentEpisodes.length,
      status: currentData.status,
      lastChecked: new Date().toISOString()
    });

    return updates.hasUpdates ? updates : null;
  } catch (error) {
    console.error(`Error checking updates for anime ${animeId}:`, error.message);
    return null;
  }
}
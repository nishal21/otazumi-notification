import admin from 'firebase-admin';
const { fetchAnimeData } = require('../../_utils');

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  const serviceAccount = {
    type: "service_account",
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: "https://accounts.google.com/o/oauth2/auth",
    token_uri: "https://oauth2.googleapis.com/token",
    auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
    client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
  };

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

// In-memory storage for demo (use database in production)
let deviceTokens = new Map(); // token -> userId

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      userId,
      title,
      body,
      data,
      animeId
    } = req.body;

    if (!userId || !title || !body) {
      return res.status(400).json({ error: 'User ID, title, and body are required' });
    }

    // Find all device tokens for this user
    const userTokens = [];
    for (const [token, tokenUserId] of deviceTokens.entries()) {
      if (tokenUserId === userId) {
        userTokens.push(token);
      }
    }

    if (userTokens.length === 0) {
      return res.json({ success: true, message: 'No devices registered for this user' });
    }

    // If animeId is provided, fetch anime data for rich notifications
    let notificationData = {
      title,
      body,
      icon: '/logo.png',
      badge: '/favicon.png',
      image: data?.poster,
      data: data || {},
      requireInteraction: true,
      actions: [
        {
          action: 'view',
          title: 'Watch Now'
        },
        {
          action: 'dismiss',
          title: 'Later'
        }
      ]
    };

    if (animeId) {
      try {
        const animeData = await fetchAnimeData(animeId);
        if (animeData) {
          notificationData.title = animeData.title || animeData.japanese_title || title;
          notificationData.body = body;
          notificationData.icon = animeData.poster || '/logo.png';
          notificationData.image = animeData.poster;
          notificationData.data = {
            ...notificationData.data,
            animeId,
            animeTitle: animeData.title || animeData.japanese_title,
            poster: animeData.poster
          };
        }
      } catch (error) {
        console.error('Error fetching anime data for notification:', error.message);
      }
    }

    // Send notification to all user devices
    const message = {
      notification: {
        title: notificationData.title,
        body: notificationData.body,
        icon: notificationData.icon,
        image: notificationData.image,
      },
      data: notificationData.data,
      tokens: userTokens,
      webpush: {
        fcmOptions: {
          link: data?.url || `/${animeId}` || '/'
        },
        notification: {
          icon: notificationData.icon,
          image: notificationData.image,
          badge: notificationData.badge,
          requireInteraction: true,
          actions: notificationData.actions
        }
      }
    };

    const response = await admin.messaging().sendMulticast(message);

    console.log('Notification sent:', response);

    res.status(200).json({
      success: true,
      message: `Notification sent to ${response.successCount} devices`,
      response
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
}
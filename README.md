# Otazumi Notifications Backend

Backend API for handling push notifications for the Otazumi anime streaming platform. Built with Vercel serverless functions and Firebase Cloud Messaging.

## Features

- ✅ Real-time anime update notifications
- ✅ Rich push notifications with anime posters
- ✅ User subscription management
- ✅ Device token registration
- ✅ Firebase Cloud Messaging integration
- ✅ Vercel serverless deployment
- ✅ Integration with existing anime API for real data

## API Endpoints

### GET /api/updates
Check for anime updates for subscribed users.

**Query Parameters:**
- `subscriptions` (optional): Comma-separated list of anime IDs
- `since` (optional): ISO date string for updates since this time

**Response:**
```json
{
  "updates": [
    {
      "animeId": "1",
      "title": "One Piece",
      "poster": "https://example.com/poster.jpg",
      "newEpisodes": [1147],
      "latestEpisode": 1147,
      "hasUpdates": true,
      "lastUpdated": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /api/notifications/send
Send push notification to a user.

**Request Body:**
```json
{
  "userId": "user123",
  "title": "New Episode Available!",
  "body": "Episode 1147 of One Piece is now available",
  "animeId": "1",
  "data": {
    "episodeId": "1147"
  }
}
```

### POST /api/notifications/subscribe
Subscribe user to notification service.

### POST /api/notifications/unsubscribe
Unsubscribe user from notification service.

### POST /api/subscriptions
Subscribe user to specific anime notifications.

### DELETE /api/subscriptions
Unsubscribe user from specific anime notifications.

### GET /api/subscriptions/:userId
Get user's anime subscriptions.

### POST /api/devices/register
Register device token for push notifications.

### POST /api/devices/unregister
Unregister device token.

### GET /api/recent-updates
Get recent anime updates for display.

### POST /api/trigger-update-check
Manually trigger update check (for testing).

## Deployment to Vercel

### Prerequisites

1. **Firebase Project Setup:**
   - Create a Firebase project at https://console.firebase.google.com/
   - Enable Cloud Messaging
   - Generate a service account key (JSON file)

2. **Vercel Account:**
   - Sign up at https://vercel.com/

### Environment Variables

Set these environment variables in your Vercel project:

#### Required Firebase Configuration:
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40your-project.iam.gserviceaccount.com
```

#### Optional Configuration:
```env
ANIME_API_URL=https://anime-api-jet.vercel.app/api
```

### Deployment Steps

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   cd notifications-backend
   vercel --prod
   ```

3. **Set Environment Variables:**
   In your Vercel dashboard, go to Project Settings > Environment Variables and add all the Firebase variables.

4. **Update Frontend:**
   In your main app's `.env` file, update:
   ```env
   REACT_APP_API_BASE_URL=https://your-vercel-app.vercel.app/api
   ```

## Testing

Test the API endpoints using tools like Postman or curl:

```bash
# Check for updates
curl "https://your-deployment.vercel.app/api/updates"

# Send a test notification
curl -X POST "https://your-deployment.vercel.app/api/notifications/send" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user",
    "title": "Test Notification",
    "body": "This is a test notification",
    "animeId": "1"
  }'
```

## Architecture

- **Frontend**: React app with Firebase SDK for push subscriptions
- **Backend**: Vercel serverless functions with Firebase Admin SDK
- **Database**: In-memory storage (upgrade to Redis/PostgreSQL for production)
- **Notifications**: Firebase Cloud Messaging for cross-platform delivery
- **Anime Data**: Real-time integration with existing anime API for posters, titles, and episode information

## Production Considerations

- Replace in-memory storage with a proper database (PostgreSQL, Redis, etc.)
- Add rate limiting and authentication
- Implement proper error handling and logging
- Add monitoring and analytics
- Consider using Redis for caching anime data

## License

MIT
#!/bin/bash

# Otazumi Notifications Backend Deployment Script
# This script helps deploy the notifications backend to Vercel

echo "🚀 Deploying Otazumi Notifications Backend to Vercel..."
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

# Navigate to notifications backend directory (in case script is run from root)
if [ ! -f "package.json" ] || [ ! -d "api" ]; then
    echo "📁 Navigating to notifications-backend directory..."
    cd notifications-backend
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please login to Vercel:"
    vercel login
fi

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
DEPLOYMENT_URL=$(vercel --prod)

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Go to your Vercel dashboard: https://vercel.com/dashboard"
echo "2. Find your project and go to Settings > Environment Variables"
echo "3. Add these Firebase environment variables:"
echo "   • FIREBASE_PROJECT_ID"
echo "   • FIREBASE_PRIVATE_KEY_ID"
echo "   • FIREBASE_PRIVATE_KEY"
echo "   • FIREBASE_CLIENT_EMAIL"
echo "   • FIREBASE_CLIENT_ID"
echo "   • FIREBASE_CLIENT_X509_CERT_URL"
echo "4. Optionally add:"
echo "   • ANIME_API_URL (defaults to example.com/api)"
echo ""
echo "5. Update your main app's .env file with:"
echo "   REACT_APP_API_BASE_URL=$DEPLOYMENT_URL/api"
echo ""
echo "🧪 Test your deployment:"
echo "curl \"$DEPLOYMENT_URL/api/updates\""
echo ""
echo "📖 For detailed setup instructions, see README.md"
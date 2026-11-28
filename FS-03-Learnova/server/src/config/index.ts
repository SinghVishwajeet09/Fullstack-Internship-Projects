import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'learnova-default-jwt-secret-key-32chars!',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // Storage & CDN
  storageDriver: process.env.STORAGE_DRIVER || 'local',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  storageBaseUrl: process.env.STORAGE_BASE_URL || 'http://localhost:5000/uploads',
  cloudfrontDomain: process.env.CLOUDFRONT_DOMAIN || 'd111111abcdef8.cloudfront.net',
  enableCdn: process.env.ENABLE_CDN === 'true',

  // LiveKit
  livekitUrl: process.env.LIVEKIT_URL || 'wss://learnova-live.livekit.cloud',
  livekitApiKey: process.env.LIVEKIT_API_KEY || 'devkey',
  livekitApiSecret: process.env.LIVEKIT_API_SECRET || 'secret123456789012345678901234567890',
  livekitDemoMode: process.env.LIVEKIT_DEMO_MODE !== 'false',

  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_mock',
  stripeDemoMode: process.env.STRIPE_DEMO_MODE !== 'false',

  // Redis
  redisHost: process.env.REDIS_HOST || '127.0.0.1',
  redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
  redisEnabled: process.env.REDIS_ENABLED === 'true',
};

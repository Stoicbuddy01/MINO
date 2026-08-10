import { env } from './env';

export const appConfig = {
  server: {
    port: env.PORT,
    host: env.HOST,
    nodeEnv: env.NODE_ENV,
  },
  database: {
    uri: env.MONGODB_URI,
    dbName: env.MONGODB_DB_NAME,
  },
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRY,
  },
};

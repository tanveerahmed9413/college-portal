import dotenv from "dotenv";

dotenv.config();
const readEnv = (...names) => {
  for (const name of names) {
    const value =
      process.env[name] ??
      Object.entries(process.env).find(
        ([key]) => key.toLowerCase() === name.toLowerCase(),
      )?.[1];
    if (value !== undefined && String(value).trim())
      return String(value).trim();
  }
  return "";
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: process.env.PORT || 5000,
  mongoUri:
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/college_management",
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  jwtExpires: process.env.JWT_EXPIRES || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",

  // Email (empty = OTP is printed in the terminal)
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || process.env.SMTP_USER || "",
  },
  // ImageKit (required for all file uploads)
  imagekit: {
    publicKey: readEnv("IMAGEKIT_PUBLIC_KEY", "imagekit_publicKey"),
    privateKey: readEnv("IMAGEKIT_PRIVATE_KEY", "imagekit_privateKey"),
    urlEndpoint: readEnv("IMAGEKIT_URL_ENDPOINT", "imagekit_urlEndpoint"),
    folder: readEnv("IMAGEKIT_FOLDER") || "EduNexus",
  },
};

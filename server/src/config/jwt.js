import jwt from "jsonwebtoken";

export const buildAccessToken = (user) =>
  jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES ?? "15m",
  });

export const buildRefreshToken = (user) =>
  jwt.sign(
    { sub: user._id, tokenVersion: user.tokenVersion },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES ?? "7d",
    }
  );

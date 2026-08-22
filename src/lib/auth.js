import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export function createToken(email) {
  return jwt.sign(
    {
      email,
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
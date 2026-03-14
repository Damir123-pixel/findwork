import jwt, { SignOptions } from "jsonwebtoken";

const secret: string = process.env.JWT_SECRET ?? "";
if (!secret) {
  throw new Error("JWT_SECRET is missing in .env");
}

// важно: тип как в SignOptions
const expiresIn: SignOptions["expiresIn"] = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];

export function signToken(payload: object) {
  const options: SignOptions = { expiresIn, algorithm: "HS256" };
  return jwt.sign(payload, secret, options);
}

export function verifyToken<T>(token: string): T {
  return jwt.verify(token, secret) as T;
}

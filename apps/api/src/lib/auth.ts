import { SignJWT, jwtVerify } from "jose"
import { config } from "../config.js"

const encoder = new TextEncoder()
const secret = encoder.encode(config.jwtSecret)

export type SessionPayload = {
  sub: string
  email: string
}

export async function createAccessToken(
  payload: SessionPayload
): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)
}

export async function verifyAccessToken(
  token: string
): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
  })

  return {
    sub: payload.sub as string,
    email: payload.email as string,
  }
}

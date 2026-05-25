const betterAuthSecret = process.env.BETTER_AUTH_SECRET ?? process.env.JWT_SECRET

if (!betterAuthSecret) {
  throw new Error("BETTER_AUTH_SECRET is required")
}

const apiPort = Number(process.env.API_PORT ?? 3001)
const trustedOrigins = (process.env.WEB_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

export const config = {
  apiPort,
  betterAuthSecret,
  betterAuthUrl: process.env.BETTER_AUTH_URL ?? `http://localhost:${apiPort}`,
  trustedOrigins,
}

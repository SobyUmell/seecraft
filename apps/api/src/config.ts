const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET"] as const

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} is required`)
  }
}

export const config = {
  jwtSecret: process.env.JWT_SECRET as string,
}

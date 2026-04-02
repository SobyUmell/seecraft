export type AuthContext = {
  userId: string
  email: string
}

export type AppBindings = {
  Variables: {
    auth: AuthContext
  }
}

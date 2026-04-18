"use client"

import { useState } from "react"
import { useLogin, useRegister } from "@/src/shared/api/generated/seecraft"
import { setAccessToken } from "@/src/shared/lib/token-storage"
import { ThemeToggleButton } from "@/src/features/theme/ui/theme-toggle-button"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"

type AuthPanelProps = {
  onAuthenticated: () => void
}

export function AuthPanel({ onAuthenticated }: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [localError, setLocalError] = useState<string | null>(null)

  const loginMutation = useLogin()
  const registerMutation = useRegister()

  const isPending = loginMutation.isPending || registerMutation.isPending
  const errorMessage =
    localError ??
    (loginMutation.error as Error | null)?.message ??
    (registerMutation.error as Error | null)?.message ??
    null

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError(null)

    try {
      if (mode === "login") {
        const response = await loginMutation.mutateAsync({
          data: { email, password },
        })
        setAccessToken(response.data.token)
        onAuthenticated()
        return
      }

      const response = await registerMutation.mutateAsync({
        data: {
          email,
          password,
          displayName,
        },
      })
      setAccessToken(response.data.token)
      onAuthenticated()
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : "Authentication failed"
      )
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl items-center justify-center px-4 py-8 sm:px-8">
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
        <ThemeToggleButton />
      </div>
      <Card className="w-full max-w-md border-border/70 bg-card/90 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl">SeeCraft Studio</CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Sign in to continue editing your projects"
              : "Create your account to start building pages"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3" onSubmit={onSubmit}>
            {mode === "register" ? (
              <Input
                placeholder="Display name"
                autoComplete="name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                required
              />
            ) : null}
            <Input
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {errorMessage ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            ) : null}
            <Button type="submit" disabled={isPending}>
              {mode === "login" ? "Sign in" : "Create account"}
            </Button>
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => {
                loginMutation.reset()
                registerMutation.reset()
                setLocalError(null)
                setMode((previous) =>
                  previous === "login" ? "register" : "login"
                )
              }}
            >
              {mode === "login"
                ? "Need an account? Register"
                : "Already have an account? Sign in"}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

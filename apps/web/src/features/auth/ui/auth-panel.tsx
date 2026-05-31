"use client"

import { useId, useState, type FormEvent } from "react"
import { normalizeEmail } from "@/src/features/auth/model/normalize-email"
import { authClient } from "@/src/shared/lib/auth-client"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Icons } from "@workspace/ui/icons"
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
  const [isPending, setIsPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const formId = useId()

  const isLogin = mode === "login"
  const title = isLogin ? "Sign in" : "Create account"
  const submitLabel = isLogin ? "Sign in" : "Create account"
  const pendingLabel = isLogin ? "Signing in..." : "Creating account..."

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError(null)
    setIsPending(true)

    const normalizedEmail = normalizeEmail(email)
    const trimmedDisplayName = displayName.trim()

    try {
      if (isLogin) {
        const { error } = await authClient.signIn.email({
          email: normalizedEmail,
          password,
        })
        if (error) {
          setLocalError(error.message ?? "Authentication failed")
          return
        }
        onAuthenticated()
        return
      }

      const { error } = await authClient.signUp.email({
        email: normalizedEmail,
        password,
        name: trimmedDisplayName,
      })
      if (error) {
        setLocalError(error.message ?? "Authentication failed")
        return
      }
      onAuthenticated()
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : "Authentication failed"
      )
    } finally {
      setIsPending(false)
    }
  }

  function switchMode(nextMode: "login" | "register") {
    setLocalError(null)
    setPassword("")
    setShowPassword(false)
    setMode(nextMode)
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl items-center justify-center bg-background px-4 py-8 sm:px-8">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="items-center gap-3 border-b border-border pb-5 text-center">
          <span className="grid size-14 place-items-center rounded-xl border border-border bg-background">
            <Icons.seeCraft className="h-10 w-8" title="SeeCraft" />
          </span>
          <CardTitle className="text-2xl tracking-tight">{title}</CardTitle>
        </CardHeader>
        <CardContent className="pb-6 pt-5">
          <form className="grid gap-4" onSubmit={onSubmit}>
            {!isLogin ? (
              <div className="grid gap-2">
                <label
                  htmlFor={`${formId}-name`}
                  className="text-sm font-medium text-foreground"
                >
                  Display name
                </label>
                <div className="relative">
                  <Icons.userRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id={`${formId}-name`}
                    className="h-11 pl-9"
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    minLength={2}
                    disabled={isPending}
                    required
                  />
                </div>
              </div>
            ) : null}
            <div className="grid gap-2">
              <label
                htmlFor={`${formId}-email`}
                className="text-sm font-medium text-foreground"
              >
                Email address
              </label>
              <div className="relative">
                <Icons.mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={`${formId}-email`}
                  className="h-11 pl-9"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <label
                htmlFor={`${formId}-password`}
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Icons.lockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={`${formId}-password`}
                  className="h-11 pl-9 pr-10"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    isLogin ? "Enter your password" : "At least 8 characters"
                  }
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  disabled={isPending}
                  required
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isPending}
                >
                  {showPassword ? (
                    <Icons.eyeOff className="size-4" />
                  ) : (
                    <Icons.eye className="size-4" />
                  )}
                </button>
              </div>
            </div>
            {localError ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {localError}
              </p>
            ) : null}
            <Button type="submit" size="lg" className="mt-1" disabled={isPending}>
              {isPending ? (
                <Icons.loader2 className="size-4 animate-spin" />
              ) : null}
              {isPending ? pendingLabel : submitLabel}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {isLogin ? "Don't have an account?" : "Already have an account?"} {" "}
              <button
                type="button"
                className="font-medium text-foreground underline-offset-2 hover:underline"
                onClick={() => switchMode(isLogin ? "register" : "login")}
                disabled={isPending}
              >
                {isLogin ? "Register" : "Sign in"}
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

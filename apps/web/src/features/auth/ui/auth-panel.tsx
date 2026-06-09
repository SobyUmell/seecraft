"use client"

import { useId, useState, type FormEvent } from "react"
import { normalizeEmail } from "@/src/features/auth/model/normalize-email"
import { useTranslations } from "@/src/shared/i18n/i18n-provider"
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
  const t = useTranslations()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [localError, setLocalError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const formId = useId()

  const isLogin = mode === "login"
  const submitLabel = isLogin ? t.authSignIn : t.authCreateAccount
  const pendingLabel = isLogin ? t.authSigningIn : t.authCreatingAccount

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
          setLocalError(error.message ?? t.authAuthenticationFailed)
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
        setLocalError(error.message ?? t.authAuthenticationFailed)
        return
      }
      onAuthenticated()
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : t.authAuthenticationFailed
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
      <Card className="w-full max-w-md bg-card">
        <CardHeader className="items-center justify-center gap-3 pb-5 text-center">
          <div className="flex flex-col items-center gap-2">
            <Icons.seeCraft className="h-20 w-16" />
            <CardTitle className="text-2xl tracking-tight">SeeCraft</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-5 pb-6">
          <form className="grid gap-4" onSubmit={onSubmit}>
            {!isLogin ? (
              <div className="grid gap-2">
                <label
                  htmlFor={`${formId}-name`}
                  className="text-sm font-medium text-foreground"
                >
                  {t.authDisplayName}
                </label>
                <div className="relative">
                  <Icons.userRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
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
                {t.authEmailAddress}
              </label>
              <div className="relative">
                <Icons.mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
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
                {t.authPassword}
              </label>
              <div className="relative">
                <Icons.lockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={`${formId}-password`}
                  className="h-11 pr-10 pl-9"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    isLogin ? t.authEnterPassword : t.authPasswordMin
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
                  className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={
                    showPassword ? t.authHidePassword : t.authShowPassword
                  }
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
            <Button
              type="submit"
              size="lg"
              className="mt-1"
              disabled={isPending}
            >
              {isPending ? (
                <Icons.loader2 className="size-4 animate-spin" />
              ) : null}
              {isPending ? pendingLabel : submitLabel}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {isLogin ? t.authDontHaveAccount : t.authAlreadyHaveAccount}{" "}
              <button
                type="button"
                className="font-medium text-foreground underline-offset-2 hover:underline"
                onClick={() => switchMode(isLogin ? "register" : "login")}
                disabled={isPending}
              >
                {isLogin ? t.authRegister : t.authSignIn}
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

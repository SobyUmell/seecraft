"use client"

import { useId, useState, type FormEvent } from "react"
import { authClient } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Icons } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { normalizeEmail } from "../model/normalize-email"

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
    <div className="sc-workspace flex min-h-svh items-center justify-center bg-[radial-gradient(#cdd6da_1px,transparent_1px)] bg-size-[20px_20px] px-4 py-8">
      <Card className="w-full max-w-[410px] gap-0 rounded-2xl bg-card px-2 py-3 shadow-xl shadow-slate-900/5">
        <CardHeader className="gap-6">
          <div className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <Icons.seeCraft className="h-9 w-7" /> SeeCraft{" "}
          </div>
          <CardTitle className="text-2xl tracking-tight">
            {submitLabel}
          </CardTitle>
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
              className="mt-2 h-11"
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
                className="font-bold text-primary underline-offset-2 hover:underline"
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

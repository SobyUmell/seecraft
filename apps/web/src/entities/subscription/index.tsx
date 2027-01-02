"use client"

import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import {
  getSubscriptionStatus,
  checkPayment,
  startCheckout,
} from "@/shared/api"
import { useI18n } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@workspace/ui/components/dialog"

const Context = createContext<{ pro: boolean; show: () => void }>({
  pro: false,
  show: () => {},
})
export const usePlan = () => useContext(Context)

export function PlanProvider({
  userId,
  children,
}: {
  userId: string
  children: ReactNode
}) {
  const { messages: t, locale } = useI18n()
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined" || window.location.pathname !== "/")
      return false
    const mode = new URLSearchParams(window.location.search).get("billing")
    return mode === "return" || mode === "upgrade"
  })
  const [notice, setNotice] = useState("")
  const plan = useQuery({
    queryKey: ["billing", userId],
    queryFn: async () => (await getSubscriptionStatus()).data,
    refetchInterval: 60000,
    retry: 1,
  })
  const data = plan.data
  const pro = !!data?.active
  const { refetch } = plan
  useEffect(() => {
    if (!pro || !data?.expiresAt) return
    const remaining = Date.parse(data.expiresAt) - Date.now()
    if (remaining > 2147483000) return
    const timer = setTimeout(
      () => void refetch(),
      Math.max(remaining + 100, 1000)
    )
    return () => clearTimeout(timer)
  }, [data?.expiresAt, pro, refetch])
  const { mutate, isPending } = useMutation({
    mutationFn: async (action: "checkout" | "check" | { order: string }) => {
      const result =
        action === "checkout"
          ? await startCheckout()
          : await checkPayment(action === "check" ? undefined : action)
      return result.data
    },
    onMutate: () => setNotice(""),
    onError: () => setNotice(t.billingError),
    onSuccess: async (result, action) => {
      if (action === "checkout" && result.url) {
        window.location.assign(result.url)
        return
      }
      await plan.refetch()
      setNotice(
        result.status === "succeeded"
          ? t.billingPaid
          : result.status === "canceled"
            ? t.billingCanceled
            : result.status === "unknown"
              ? t.billingUnknown
              : t.billingPending
      )
    },
  })
  const handled = useRef(false)
  useEffect(() => {
    const url = new URL(window.location.href)
    const mode = url.searchParams.get("billing")
    if (handled.current || !open || !mode || url.pathname !== "/") return
    handled.current = true
    const order = url.searchParams.get("order")
    url.searchParams.delete("billing")
    url.searchParams.delete("order")
    window.history.replaceState(window.history.state, "", url)
    if (mode === "return") mutate(order ? { order } : "check")
  }, [mutate, open])
  return (
    <Context.Provider
      value={{
        pro,
        show: () => {
          setNotice("")
          setOpen(true)
          void plan.refetch()
        },
      }}
    >
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-md"
          onKeyDown={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Icons.sparkles className="size-5 text-primary" />
              SeeCraft Pro
            </DialogTitle>
            <DialogDescription>{t.proIntro}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 rounded-xl bg-muted p-4">
            <p className="text-xl font-bold">{t.proPrice}</p>
            <p className="text-sm text-muted-foreground">{t.proTerms}</p>
            {data?.expiresAt && (
              <p className="text-sm font-semibold text-primary">
                {pro ? t.proUntil : t.proExpired}{" "}
                {new Date(data.expiresAt).toLocaleString(locale)}
              </p>
            )}
          </div>
          <ul className="grid gap-2 text-sm">
            {[
              t.insertPricing,
              t.insertTestimonials,
              t.proServices + " · " + t.templateGallery,
            ].map((label) => (
              <li className="flex items-center gap-2" key={label}>
                <Icons.layers className="size-4 text-primary" />
                {label}
              </li>
            ))}
          </ul>
          {data?.sandbox && (
            <p className="font-bold text-amber-700">{t.billingTest}</p>
          )}
          {notice && (
            <p role="status" className="text-sm">
              {notice}
            </p>
          )}
          {plan.isError ? (
            <Button variant="outline" onClick={() => void plan.refetch()}>
              {t.retry}
            </Button>
          ) : !data ? (
            <p>{t.loadingSession}</p>
          ) : !data.enabled ? (
            <p className="text-sm text-muted-foreground">
              {t.billingUnavailable}
            </p>
          ) : window.location.pathname !== "/" ? (
            <Button asChild>
              <a
                href="/?billing=upgrade"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.proNewTab}
                <Icons.externalLink />
              </a>
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                disabled={isPending}
                onClick={() => mutate("checkout")}
              >
                {isPending ? <Icons.loader2 className="animate-spin" /> : null}
                {data.pending ? t.billingResume : pro ? t.proRenew : t.proBuy}
              </Button>
              {data.pending && (
                <Button
                  disabled={isPending}
                  variant="outline"
                  onClick={() => mutate("check")}
                >
                  {t.billingCheck}
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </Context.Provider>
  )
}

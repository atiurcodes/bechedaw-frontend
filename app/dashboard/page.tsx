"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { getDashboardHome, useSession } from "@/lib/auth-client"

export default function DashboardIndexPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const role =
    (session?.user as { role?: string } | undefined)?.role || "user"

  React.useEffect(() => {
    if (isPending) return

    if (!session) {
      router.replace("/login")
      return
    }

    router.replace(getDashboardHome(role))
  }, [session, isPending, role, router])

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  )
}

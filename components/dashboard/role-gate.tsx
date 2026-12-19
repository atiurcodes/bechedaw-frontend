"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"

interface RoleGateProps {
  allowedRoles: string[]
  children: React.ReactNode
}

function getDashboardHome(role: string): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    default:
      return "/dashboard/user"
  }
}

export function RoleGate({
  allowedRoles,
  children,
}: RoleGateProps) {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const user = session?.user as
    | { role?: string; sellerStatus?: string }
    | undefined
  const role = user?.role || "user"

  React.useEffect(() => {
    if (isPending) return

    if (!session) {
      router.push("/login")
      return
    }

    if (!allowedRoles.includes(role)) {
      router.push(getDashboardHome(role))
      return
    }

    if (role === "seller" && user?.sellerStatus !== "approved") {
      router.push("/dashboard/user/become-seller")
    }
  }, [
    session,
    isPending,
    role,
    user?.sellerStatus,
    allowedRoles,
    router,
  ])

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (role === "seller" && user?.sellerStatus !== "approved") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return <>{children}</>
}

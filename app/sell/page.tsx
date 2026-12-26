"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"

export default function SellPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const user = session?.user as
    | { role?: string; sellerStatus?: string }
    | undefined
  const role = user?.role || "user"
  const sellerStatus = user?.sellerStatus

  React.useEffect(() => {
    if (isPending) return

    if (!session) {
      router.replace("/become-seller")
      return
    }

    if (role === "seller") {
      router.replace(
        sellerStatus === "approved"
          ? "/dashboard/seller/listings/create"
          : "/dashboard/seller"
      )
      return
    }

    if (role === "admin") {
      router.replace("/dashboard/admin/listings")
      return
    }

    router.replace("/dashboard/user/become-seller")
  }, [session, isPending, role, sellerStatus, router])

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  )
}

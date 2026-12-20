"use client"

import "react-toastify/dist/ReactToastify.css"
import { ToastContainer } from "react-toastify"

// Global toast host for mutation feedback (login, register, listing
// create/edit/delete, order actions, reviews — see docs/COMPONENTS.md).
// Individual pages just call toast.success() / toast.error().
export function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      newestOnTop
      closeOnClick
      pauseOnHover
      theme="colored"
      style={{ borderRadius: "var(--radius-button, 10px)" }}
    />
  )
}

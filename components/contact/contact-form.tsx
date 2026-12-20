"use client"

import * as React from "react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"

interface ContactFormErrors {
  name?: string
  email?: string
  message?: string
}

const SUBJECTS = [
  "General question",
  "Order or payment issue",
  "Become a seller",
  "Report a listing",
  "Something else",
] as const

const FIELD_CLASS =
  "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none"

const LABEL_CLASS = "block text-sm font-semibold text-foreground"

// Inquiry UI only — the public API has no contact endpoint yet, so the form
// validates client-side and acknowledges receipt with a toast (same pattern
// as the footer newsletter).
export function ContactForm() {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [subject, setSubject] = React.useState<string>(SUBJECTS[0])
  const [message, setMessage] = React.useState("")
  const [errors, setErrors] = React.useState<ContactFormErrors>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: ContactFormErrors = {}
    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name."
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address."
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please write at least 10 characters."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    // Simulate sending — no backend endpoint for inquiries yet.
    window.setTimeout(() => {
      toast.success(
        "Message sent! Our team will reply within one business day."
      )
      setName("")
      setEmail("")
      setMessage("")
      setSubject(SUBJECTS[0])
      setErrors({})
      setIsSubmitting(false)
    }, 400)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="card-surface space-y-5 p-6"
    >
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-card-foreground">
          Send us a message
        </h2>
        <p className="text-sm text-muted-foreground">
          Fill in the form and we&apos;ll get back to you by email.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className={LABEL_CLASS}>
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-invalid={errors.name ? true : undefined}
            className={FIELD_CLASS}
          />
          {errors.name && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-email" className={LABEL_CLASS}>
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={errors.email ? true : undefined}
            className={FIELD_CLASS}
          />
          {errors.email && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className={LABEL_CLASS}>
          Subject
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={FIELD_CLASS}
        >
          {SUBJECTS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className={LABEL_CLASS}>
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          aria-invalid={errors.message ? true : undefined}
          className="w-full rounded-[var(--radius-button)] border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none"
        />
        {errors.message && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full font-semibold sm:w-auto"
      >
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
    </form>
  )
}

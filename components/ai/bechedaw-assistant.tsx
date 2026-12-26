"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react"

import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

export interface AiRecommendedListing {
  _id: string
  title: string
  price: number
  condition: string
  location: string
  image?: string
}

interface AiChatResponse {
  reply: string
  recommendedListings?: AiRecommendedListing[]
}

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  recommendedListings?: AiRecommendedListing[]
  isError?: boolean
}

const INITIAL_SUGGESTIONS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "How do I become a verified seller?",
  "How does online payment work?",
  "What categories are available?",
] as const

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Bechedaw Assistant. Tell me what pre-owned item you're looking for (budget, condition, or city), or ask me anything about buying, selling, and payments.",
}

export function BechedawAssistant() {
  const prefersReducedMotion = useReducedMotion()
  const [open, setOpen] = React.useState(false)
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    WELCOME_MESSAGE,
  ])
  const [input, setInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const msgIdRef = React.useRef(0)
  const createMsgId = (prefix: string) => {
    msgIdRef.current += 1
    return `${prefix}-${msgIdRef.current}`
  }

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading, open])

  React.useEffect(() => {
    if (open && !isLoading) {
      inputRef.current?.focus()
    }
  }, [open, isLoading])

  React.useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    const userMsg: ChatMessage = {
      id: createMsgId("user"),
      role: "user",
      content: trimmed,
    }

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }))

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsLoading(true)

    try {
      const res = await apiFetch<AiChatResponse>("/api/ai/chat", {
        method: "POST",
        body: {
          message: trimmed,
          history,
        },
      })

      setMessages((prev) => [
        ...prev,
        {
          id: createMsgId("assistant"),
          role: "assistant",
          content: res.data.reply,
          recommendedListings: res.data.recommendedListings,
        },
      ])
    } catch (err: unknown) {
      const errorText =
        err instanceof Error
          ? err.message
          : "Bechedaw Assistant is temporarily unavailable. Please try again in a moment."

      setMessages((prev) => [
        ...prev,
        {
          id: createMsgId("error"),
          role: "assistant",
          content: errorText,
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE])
    setInput("")
    inputRef.current?.focus()
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Bechedaw AI Shopping Assistant"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.97 }
            }
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mb-3 flex h-[min(560px,78vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-card text-card-foreground shadow-md sm:w-[400px]"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-border bg-section-alt px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground shadow-xs">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Bechedaw Assistant
                  </h2>
                  <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      className="size-1.5 rounded-full bg-success"
                      aria-hidden="true"
                    />
                    AI Shopping Guide
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                  className="inline-flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  title="Close assistant"
                  className="inline-flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto bg-background/60 p-4"
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user"
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-xs",
                        isUser
                          ? "border-primary bg-primary text-primary-foreground"
                          : msg.isError
                            ? "border-destructive/30 bg-destructive/10 text-destructive"
                            : "border-border bg-card text-primary"
                      )}
                    >
                      {isUser ? (
                        <User className="size-3.5" aria-hidden="true" />
                      ) : msg.isError ? (
                        <AlertCircle className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Bot className="size-3.5" aria-hidden="true" />
                      )}
                    </span>

                    <div
                      className={cn(
                        "max-w-[82%] space-y-2.5",
                        isUser && "items-end"
                      )}
                    >
                      <div
                        className={cn(
                          "rounded-[var(--radius-card)] px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]",
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : msg.isError
                              ? "border border-destructive/30 bg-destructive/10 text-destructive"
                              : "border border-border bg-card text-card-foreground shadow-xs"
                        )}
                      >
                        <p className="whitespace-pre-line">{msg.content}</p>
                      </div>

                      {msg.recommendedListings &&
                        msg.recommendedListings.length > 0 && (
                          <div className="space-y-2">
                            {msg.recommendedListings.map((item) => (
                              <Link
                                key={item._id}
                                href={`/listings/${item._id}`}
                                onClick={() => setOpen(false)}
                                className="group flex items-center gap-3 rounded-[var(--radius-button)] border border-border bg-card p-2.5 transition-colors hover:border-primary/45 hover:bg-accent/40"
                              >
                                <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-secondary">
                                  <Image
                                    src={
                                      item.image || "/images/listings/camera.svg"
                                    }
                                    alt={item.title}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-foreground group-hover:text-primary">
                                    {item.title}
                                  </p>
                                  <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                                    <span className="font-bold text-primary">
                                      ৳{item.price.toLocaleString("en-BD")}
                                    </span>
                                    <span className="text-muted-foreground">
                                      • {item.condition}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                                    <MapPin
                                      className="size-2.5"
                                      aria-hidden="true"
                                    />
                                    {item.location}
                                  </p>
                                </div>
                                <ArrowUpRight
                                  className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                                  aria-hidden="true"
                                />
                              </Link>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                )
              })}

              {/* Quick Suggestions on fresh chat */}
              {messages.length === 1 && !isLoading && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Try asking:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {INITIAL_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void sendMessage(suggestion)}
                        className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-[11px] font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-accent hover:text-accent-foreground"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading Typing Indicator */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary">
                    <Bot className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-card)] border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs">
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <footer className="border-t border-border bg-card p-3">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="bechedaw-ai-input" className="sr-only">
                  Ask Bechedaw Assistant
                </label>
                <input
                  ref={inputRef}
                  id="bechedaw-ai-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                  placeholder="Ask about listings, prices, or selling..."
                  className="h-10 flex-1 rounded-[var(--radius-button)] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-primary text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Send className="size-4" aria-hidden="true" />
                </button>
              </form>
              <p className="mt-1.5 text-center text-[10px] text-muted-foreground">
                Recommendations are grounded in live Bechedaw.com listings.
              </p>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next) {
            setTimeout(() => inputRef.current?.focus(), 100)
          }
        }}
        aria-expanded={open}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        className="ml-auto inline-flex h-12 items-center gap-2.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary-hover hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {open ? (
          <>
            <X className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">Close Assistant</span>
          </>
        ) : (
          <>
            <Sparkles className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bechedaw Assistant</span>
          </>
        )}
      </button>
    </div>
  )
}

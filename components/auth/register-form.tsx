"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Info,
  Loader2,
  Mail,
  ShoppingBag,
  Store,
  Upload,
  User,
} from "lucide-react"

import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { uploadImageToCloudinary } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"

type RegistrationRole = "user" | "seller"

const ROLE_OPTIONS: readonly {
  value: RegistrationRole
  title: string
  subtitle: string
  description: string
  icon: typeof ShoppingBag
}[] = [
  {
    value: "user",
    title: "Buyer",
    subtitle: "I want to Buy",
    description: "Browse verified listings, save favorites, and order safely.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    title: "Seller",
    subtitle: "I want to Sell",
    description: "List pre-owned items, manage sales, and also shop.",
    icon: Store,
  },
] as const

interface RegisterErrors {
  fullName?: string
  email?: string
  profileImage?: string
  password?: string
  confirmPassword?: string
  terms?: string
}

export function RegisterForm() {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [role, setRole] = React.useState<RegistrationRole>("user")
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [profileImage, setProfileImage] = React.useState("")
  const [isUploadingImage, setIsUploadingImage] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [acceptedTerms, setAcceptedTerms] = React.useState(false)
  const [errors, setErrors] = React.useState<RegisterErrors>({})
  const [apiError, setApiError] = React.useState<string | null>(null)
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null
  )
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function handleImageFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadError(null)
    setErrors((prev) => ({ ...prev, profileImage: undefined }))
    setIsUploadingImage(true)

    try {
      const uploadedUrl = await uploadImageToCloudinary(
        file,
        "bechedaw/profiles"
      )
      setProfileImage(uploadedUrl)
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload profile image."
      )
    } finally {
      setIsUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setApiError(null)
    setSuccessMessage(null)

    const nextErrors: RegisterErrors = {}

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name."
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address."
    }
    if (!profileImage.trim()) {
      nextErrors.profileImage =
        "Please upload a profile image or provide an image URL."
    } else if (!/^https?:\/\/.+/.test(profileImage.trim())) {
      nextErrors.profileImage = "Profile image must be a valid http(s) URL."
    }
    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      nextErrors.password =
        "Password must be at least 6 characters with uppercase and lowercase letters."
    }
    if (confirmPassword !== password || !confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match."
    }
    if (!acceptedTerms) {
      nextErrors.terms = "You must accept the Terms & Conditions to continue."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      const trimmedImage = profileImage.trim()
      const payload = {
        name: fullName.trim(),
        email: email.trim(),
        password,
        image: trimmedImage,
        profileImage: trimmedImage,
        role,
      } as Parameters<typeof authClient.signUp.email>[0] & {
        role: RegistrationRole
        profileImage: string
      }

      const { error } = await authClient.signUp.email(payload)

      if (error) {
        setApiError(
          error.message || "Registration failed. Please check your details."
        )
        return
      }

      setSuccessMessage(
        role === "seller"
          ? "Account created! Your seller account is pending admin approval."
          : "Account created successfully! Redirecting..."
      )
      router.push("/")
      router.refresh()
    } catch {
      setApiError(
        "Unable to connect to the server. Please make sure the API is running."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = isSubmitting || isUploadingImage

  return (
    <div className="space-y-6">
      <GoogleAuthButton label="Sign up with Google" />

      <div className="relative flex items-center">
        <div className="w-full border-t border-border" />
        <span className="shrink-0 bg-card px-3 text-xs font-medium text-muted-foreground">
          or register with email
        </span>
        <div className="w-full border-t border-border" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Account Role Selection */}
        <fieldset className="space-y-2" disabled={isBusy}>
          <legend className="block text-sm font-medium text-foreground">
            Account Type
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon
              const isSelected = role === option.value

              return (
                <label
                  key={option.value}
                  className={cn(
                    "group relative flex cursor-pointer items-start gap-3 rounded-[var(--radius-button)] border p-3.5 transition-all select-none focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
                    isSelected
                      ? "border-primary bg-accent/60 ring-1 ring-primary"
                      : "border-border bg-background hover:border-primary/40"
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => setRole(option.value)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {option.subtitle}
                      </span>
                      {isSelected && (
                        <CheckCircle2
                          className="size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </label>
              )
            })}
          </div>

          {role === "seller" && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[var(--radius-button)] border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
            >
              <Info
                className="mt-0.5 size-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p>
                Your seller account will require admin approval before you can
                create product listings and access the seller dashboard.
              </p>
            </div>
          )}
        </fieldset>

        {/* Profile Image (Cloudinary Upload + URL) */}
        <div className="space-y-2">
          <label
            htmlFor="register-profile-image"
            className="block text-sm font-medium text-foreground"
          >
            Profile Image
          </label>

          <div className="flex flex-col gap-3 rounded-[var(--radius-button)] border border-border bg-background p-3 sm:flex-row sm:items-center">
            <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
              {profileImage && /^https?:\/\/.+/.test(profileImage.trim()) ? (
                <Image
                  src={profileImage.trim()}
                  alt="Profile preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <Camera
                  className="size-5 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleImageFileChange}
                  disabled={isBusy}
                  className="sr-only"
                  aria-label="Upload profile image file"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isUploadingImage ? (
                    <>
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="size-3.5" aria-hidden="true" />
                      <span>Upload Photo</span>
                    </>
                  )}
                </Button>
                <span className="text-xs text-muted-foreground">
                  JPG, PNG, WebP (max 5 MB)
                </span>
              </div>

              <input
                id="register-profile-image"
                type="url"
                disabled={isBusy}
                value={profileImage}
                onChange={(e) => {
                  setProfileImage(e.target.value)
                  setUploadError(null)
                  if (errors.profileImage) {
                    setErrors((prev) => ({ ...prev, profileImage: undefined }))
                  }
                }}
                placeholder="Or paste an image URL (https://...)"
                aria-invalid={Boolean(errors.profileImage)}
                aria-describedby={
                  errors.profileImage
                    ? "register-profile-image-error"
                    : undefined
                }
                className={cn(
                  "h-9 w-full rounded-[var(--radius-button)] border border-border bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none disabled:opacity-60",
                  errors.profileImage &&
                    "border-destructive focus:border-destructive"
                )}
              />
            </div>
          </div>

          {uploadError && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {uploadError}
            </p>
          )}
          {errors.profileImage && (
            <p
              id="register-profile-image-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.profileImage}
            </p>
          )}
        </div>

        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-sm font-medium text-foreground"
          >
            Full Name
          </label>
          <div className="relative flex items-center">
            <User
              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              disabled={isBusy}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: undefined }))
                }
              }}
              placeholder="Arafat Rahman"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "register-name-error" : undefined
              }
              className={cn(
                "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none disabled:opacity-60",
                errors.fullName && "border-destructive focus:border-destructive"
              )}
            />
          </div>
          {errors.fullName && (
            <p
              id="register-name-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-foreground"
          >
            Email Address
          </label>
          <div className="relative flex items-center">
            <Mail
              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              disabled={isBusy}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              className={cn(
                "h-10 w-full rounded-[var(--radius-button)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none disabled:opacity-60",
                errors.email && "border-destructive focus:border-destructive"
              )}
            />
          </div>
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Password & Confirm Password */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-foreground"
            >
              Password
            </label>
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              disabled={isBusy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Min. 6 characters"
              error={errors.password}
            />
            {errors.password && (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-confirm-password"
              className="block text-sm font-medium text-foreground"
            >
              Confirm Password
            </label>
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              disabled={isBusy}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (errors.confirmPassword) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }))
                }
              }}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
            />
            {errors.confirmPassword && (
              <p
                id="register-confirm-password-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Use at least 6 characters including one uppercase and one lowercase
          letter.
        </p>

        {/* Terms & Conditions */}
        <div className="space-y-1.5 pt-0.5">
          <label
            htmlFor="register-terms"
            className="inline-flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground select-none"
          >
            <input
              id="register-terms"
              type="checkbox"
              disabled={isBusy}
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked)
                if (errors.terms) {
                  setErrors((prev) => ({ ...prev, terms: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={
                errors.terms ? "register-terms-error" : undefined
              }
              className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <span>
              I agree to Bechedaw.com&apos;s{" "}
              <Link
                href="/terms"
                className="font-medium text-primary hover:underline"
              >
                Terms &amp; Conditions
              </Link>
              .
            </span>
          </label>
          {errors.terms && (
            <p
              id="register-terms-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.terms}
            </p>
          )}
        </div>

        {apiError && (
          <p
            role="alert"
            className="rounded-[var(--radius-button)] border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {apiError}
          </p>
        )}

        {successMessage && (
          <p
            role="status"
            className="rounded-[var(--radius-button)] border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs font-medium text-success"
          >
            {successMessage}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={isBusy}
          className="w-full font-semibold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:text-primary-hover hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

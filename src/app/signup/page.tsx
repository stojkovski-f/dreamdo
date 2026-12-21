"use client";

import { subscribeReleaseAction } from "@/app/signup/actions";
import { isDemoProvisioningEnabledClient } from "@/lib/demo-env";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

function statusMessage(params: URLSearchParams) {
  const withFeedback = params.get("feedback") === "1";

  if (params.get("confirm_sent") === "1") {
    return {
      tone: "success" as const,
      text: withFeedback
        ? "Thanks for your feedback and subscription! We've sent a confirmation link to your email."
        : "Successfully subscribed! We have sent a confirmation link to your email.",
    };
  }

  if (params.get("subscribed") === "1" && params.get("confirmed") === "1") {
    return {
      tone: "success" as const,
      text: withFeedback
        ? "Thanks for subscribing and for your feedback — it really helps. You're on the list, and we'll reach out as soon as we have news."
        : "You are on the list! We'll reach out as soon as we have some news.",
    };
  }

  const error = params.get("error");
  if (error === "invalid_email") {
    return { tone: "error" as const, text: "Enter a valid email address." };
  }
  if (error === "consent_required") {
    return {
      tone: "error" as const,
      text: "Please agree to receive promotional emails and product updates.",
    };
  }
  if (error === "send") {
    return {
      tone: "error" as const,
      text: "We could not send the confirmation email. Try again later.",
    };
  }
  if (error === "email_not_configured") {
    return {
      tone: "error" as const,
      text: "Email is not configured on this server. Contact support to subscribe.",
    };
  }

  return null;
}

export default function SignUpPage() {
  const searchParams = useSearchParams();
  const status = statusMessage(searchParams);
  const [consent, setConsent] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoBanner, setDemoBanner] = useState<string | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const tryDemo = useCallback(async () => {
    if (!isDemoProvisioningEnabledClient()) {
      setDemoBanner(
        "Demo is off locally. Enable DEMO_PROVISIONING and NEXT_PUBLIC_DEMO_PROVISIONING, then restart the dev server.",
      );
      return;
    }

    setDemoLoading(true);
    try {
      const response = await fetch("/api/demo/start", { method: "POST" });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        setDemoBanner(body.message ?? "Demo is not available right now.");
        return;
      }
      window.location.href = "/home";
    } catch {
      setDemoBanner("Could not start demo. Please try again later.");
    } finally {
      setDemoLoading(false);
    }
  }, []);

  return (
    <div className="w-full max-w-lg rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
        Sign up
      </p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">
        Stay in the loop
      </h1>

      <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        <p>
          We are still working on releasing our first official product. What you
          are navigating today is a{" "}
          <strong className="font-medium text-foreground">prototype</strong>.
          Check out our demo to test if you like it.
        </p>
        <p>
          If you already like the product and our concept, subscribe to get
          notified when we release or give away discounts and promotional
          offers.
        </p>
      </div>

      <button
        type="button"
        onClick={() => void tryDemo()}
        disabled={demoLoading}
        className="mt-5 w-full rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-60 dark:border-white/15 dark:hover:bg-white/10"
      >
        {demoLoading ? "Starting demo…" : "Try our demo"}
      </button>

      {demoBanner ? (
        <p className="mt-2 text-sm text-amber-800 dark:text-amber-200" role="status">
          {demoBanner}
        </p>
      ) : null}

      <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already tried the app?{" "}
        <button
          type="button"
          onClick={() => setFeedbackOpen((open) => !open)}
          className="font-medium text-foreground underline decoration-black/20 underline-offset-2 hover:decoration-foreground dark:decoration-white/25"
          aria-expanded={feedbackOpen}
        >
          Let us know what you think.
        </button>
      </p>

      <form action={subscribeReleaseAction} className="mt-6 space-y-4 border-t border-black/10 pt-6 dark:border-white/10">
        {feedbackOpen ? (
          <div className="space-y-3 rounded-lg border border-black/10 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-zinc-950/50">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Rate your experience
            </p>
            <div
              className="flex gap-1"
              role="radiogroup"
              aria-label="Star rating from 1 to 5"
              onMouseLeave={() => setHoverRating(null)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating ?? rating ?? 0) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => setRating(star)}
                    className="rounded p-0.5 text-2xl leading-none transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                  >
                    <span
                      className={
                        active
                          ? "text-amber-500"
                          : "text-zinc-300 dark:text-zinc-600"
                      }
                      aria-hidden
                    >
                      ★
                    </span>
                  </button>
                );
              })}
            </div>
            <input type="hidden" name="rating" value={rating ?? ""} />
            <div>
              <label
                htmlFor="feedback"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Your feedback{" "}
                <span className="font-normal text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="feedback"
                name="feedback"
                rows={4}
                maxLength={2000}
                placeholder="What worked well? What would you improve?"
                className="mt-1 w-full resize-y rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950"
              />
            </div>
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            name="consent"
            value="on"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-black/20 dark:border-white/25"
          />
          <span>
            I agree to receive promotional emails and product updates from
            Dreamdo.
          </span>
        </label>

        {status ? (
          <p
            role="alert"
            className={
              status.tone === "error"
                ? "text-sm text-red-600 dark:text-red-400"
                : "text-center text-sm text-emerald-700 dark:text-emerald-400"
            }
          >
            {status.text}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!consent}
          className="w-full rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Subscribe
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground hover:underline"
        >
          Log in
        </Link>
      </p>

      <p className="mt-3 text-center">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-foreground"
        >
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
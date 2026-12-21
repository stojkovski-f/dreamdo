import Link from "next/link";

const cardClass =
  "w-full max-w-lg rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900";

export function ConfirmSubscriberSuccess() {
  return (
    <div className={cardClass}>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
        Confirmed
      </p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">
        Awesome! Your email has been confirmed.
      </h1>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        <p>
          Thanks for being an early subscriber! We will release the official
          product soon and you will be among the first ones to know.
        </p>
        <p>
          Early subscribers will get a special &ldquo;Founding Member&rdquo;
          offer limited to the first 20 users. We haven&apos;t decided on the
          details yet, but expect months of free access plus generous discounts
          on your first year.
        </p>
      </div>
      <Link
        href="/"
        className="mt-8 inline-block text-sm font-medium text-foreground hover:underline"
      >
        ← Back to home
      </Link>
    </div>
  );
}
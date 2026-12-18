import { BasicsDocumentIcon } from "@/components/BasicsDocumentIcon";
import type { BasicsArticleMeta } from "@/lib/basics/articles";
import Link from "next/link";

export function LandingBasicsSection({
  articles,
}: {
  articles: BasicsArticleMeta[];
}) {
  return (
    <section className="mt-16" aria-labelledby="basics-section-title">
      <h2
        id="basics-section-title"
        className="text-center font-landing text-2xl font-semibold tracking-tight text-foreground md:text-3xl"
      >
        Refresh your Project Management basics
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Short reads on trusted productivity ideas — and how Dreamdo turns them
        into calm, personal workflows.
      </p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/basics/${article.slug}`}
              className="group flex h-full gap-4 rounded-2xl border border-black/10 bg-white/80 p-5 shadow-sm transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/80 dark:hover:bg-zinc-900"
            >
              <BasicsDocumentIcon className="h-16 w-12 shrink-0 transition-transform group-hover:scale-[1.02] sm:h-[4.5rem] sm:w-14" />
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-foreground group-hover:underline group-hover:underline-offset-2">
                  {article.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {article.description}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
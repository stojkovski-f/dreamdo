import { BackToHomeLink } from "@/components/BackToHomeLink";
import { BasicsDocumentIcon } from "@/components/BasicsDocumentIcon";
import { BasicsMarkdown } from "@/components/BasicsMarkdown";
import {
  getBasicsArticle,
  getBasicsArticleSlugs,
  getOtherBasicsArticles,
} from "@/lib/basics/articles";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getBasicsArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getBasicsArticle(slug);
  if (!article) return { title: "Article" };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/basics/${slug}` },
    openGraph: {
      url: `/basics/${slug}`,
      title: article.title,
      description: article.description,
    },
  };
}

export default async function BasicsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getBasicsArticle(slug);
  if (!article) notFound();

  const others = getOtherBasicsArticles(slug);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-foreground dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6 max-sm:justify-center">
        <BackToHomeLink className="hidden text-sm font-medium text-zinc-600 hover:text-foreground sm:inline-flex dark:text-zinc-400 dark:hover:text-zinc-100" />
        <div className="ml-auto flex flex-col items-end gap-1.5 max-sm:ml-0 max-sm:items-center sm:ml-0">
          <Link
            href="/?landing=1"
            className="inline-flex shrink-0"
            aria-label="Dreamdo home"
          >
            <Image
              src="/dreamdo-logo.png"
              alt="Dreamdo"
              width={600}
              height={94}
              className="h-8 w-auto dark:brightness-0 dark:invert"
            />
          </Link>
          <BackToHomeLink className="text-sm font-medium text-zinc-600 hover:text-foreground sm:hidden dark:text-zinc-400 dark:hover:text-zinc-100" />
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-6 pb-24 pt-4">
        <header className="border-b border-black/10 pb-8 dark:border-white/10">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-zinc-500">
            Project management basics
          </p>
          <div className="mt-6 flex gap-5">
            <BasicsDocumentIcon className="h-20 w-14 shrink-0 sm:h-24 sm:w-[4.25rem]" />
            <div className="min-w-0">
              <h1 className="font-landing text-3xl font-semibold tracking-tight md:text-4xl">
                {article.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {article.description}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-8">
          <BasicsMarkdown content={article.content} />
        </div>

        <footer className="mt-14 border-t border-black/10 pt-10 dark:border-white/10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Continue reading
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/basics/${other.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-black/10 bg-white/70 p-4 transition-colors hover:bg-white dark:border-white/10 dark:bg-zinc-900/50 dark:hover:bg-zinc-900/80"
                >
                  <BasicsDocumentIcon className="h-12 w-9 shrink-0" />
                  <span className="mt-3 text-sm font-semibold leading-snug text-foreground group-hover:underline group-hover:underline-offset-2">
                    {other.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-center">
            <BackToHomeLink className="text-sm font-medium text-zinc-600 underline underline-offset-2 hover:text-foreground dark:text-zinc-400" />
          </p>
        </footer>
      </article>
    </div>
  );
}
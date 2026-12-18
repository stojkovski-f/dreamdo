import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type BasicsArticleMeta = {
  slug: string;
  title: string;
  description: string;
  order: number;
};

export type BasicsArticle = BasicsArticleMeta & {
  content: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content/basics");

function readArticleFile(slug: string): BasicsArticle | null {
  const filePath = path.join(CONTENT_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const title = typeof data.title === "string" ? data.title : slug;
  const description =
    typeof data.description === "string" ? data.description : "";
  const order =
    typeof data.order === "number" ? data.order : Number(data.order) || 99;

  return { slug, title, description, order, content: content.trim() };
}

export function getBasicsArticleSlugs(): string[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""));
}

export function getBasicsArticleSummaries(): BasicsArticleMeta[] {
  return getBasicsArticleSlugs()
    .map((slug) => readArticleFile(slug))
    .filter((article): article is BasicsArticle => article !== null)
    .map(({ slug, title, description, order }) => ({
      slug,
      title,
      description,
      order,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getBasicsArticle(slug: string): BasicsArticle | null {
  return readArticleFile(slug);
}

export function getOtherBasicsArticles(
  currentSlug: string,
): BasicsArticleMeta[] {
  return getBasicsArticleSummaries().filter((a) => a.slug !== currentSlug);
}
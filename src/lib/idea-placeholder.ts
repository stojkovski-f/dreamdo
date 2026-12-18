export const IDEA_PLACEHOLDER = "Click to edit ...";
export const IDEA_TITLE_DEFAULT = "Fresh new idea";

export function ideaPreviewText(body: string) {
  const trimmed = body.trim();
  if (!trimmed || trimmed === IDEA_PLACEHOLDER) return IDEA_PLACEHOLDER;
  return trimmed;
}

export function isIdeaPlaceholder(body: string) {
  const trimmed = body.trim();
  return !trimmed || trimmed === IDEA_PLACEHOLDER;
}

export function normalizeIdeaTitle(title: string) {
  const trimmed = title.trim();
  return trimmed || IDEA_TITLE_DEFAULT;
}

export function isIdeaTitleDefault(title: string) {
  const trimmed = title.trim();
  return !trimmed || trimmed === IDEA_TITLE_DEFAULT;
}

/** Local calendar date as `yyyy-mm-dd`. */
export function formatIdeaCreatedDate(createdAt: Date) {
  const year = createdAt.getFullYear();
  const month = String(createdAt.getMonth() + 1).padStart(2, "0");
  const day = String(createdAt.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export type IdentityStatementParts = {
  iam: string;
  because: string | null;
  when: string | null;
};

export function formatIdentityStatement(parts: IdentityStatementParts): string {
  const becausePart = parts.because?.trim();
  const whenPart = parts.when?.trim();
  let text = `I am ${parts.iam}`;
  if (becausePart) {
    text += ` because ${becausePart}`;
  }
  if (whenPart) {
    text += ` ${whenPart}`;
  }
  return text;
}
export type IdentityStatementParts = {
  iam: string;
  because: string;
  when: string | null;
};

export function formatIdentityStatement(parts: IdentityStatementParts): string {
  const whenPart = parts.when?.trim();
  if (whenPart) {
    return `I am ${parts.iam} because ${parts.because} ${whenPart}`;
  }
  return `I am ${parts.iam} because ${parts.because}`;
}
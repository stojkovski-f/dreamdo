import type { IdentityStatementParts } from "@/lib/format-identity-statement";

const fillerClass = "text-sm font-normal text-foreground";
const inputClass = "text-base font-semibold text-foreground";

export function IdentityStatementText(parts: IdentityStatementParts) {
  const whenPart = parts.when?.trim();

  return (
    <p className="leading-relaxed">
      <span className={fillerClass}>I am </span>
      <span className={inputClass}>{parts.iam}</span>
      <span className={fillerClass}> because </span>
      <span className={inputClass}>{parts.because}</span>
      {whenPart ? (
        <>
          <span className={fillerClass}> </span>
          <span className={inputClass}>{whenPart}</span>
        </>
      ) : null}
    </p>
  );
}
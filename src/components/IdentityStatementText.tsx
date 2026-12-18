import type { IdentityStatementParts } from "@/lib/format-identity-statement";

const fillerClass = "text-sm font-normal text-foreground";
const inputClass = "text-base font-semibold text-foreground";

export function IdentityStatementText(parts: IdentityStatementParts) {
  const becausePart = parts.because?.trim();
  const whenPart = parts.when?.trim();

  return (
    <p className="leading-relaxed">
      <span className={fillerClass}>I am </span>
      <span className={inputClass}>{parts.iam}</span>
      {becausePart ? (
        <>
          <span className={fillerClass}> because </span>
          <span className={inputClass}>{becausePart}</span>
        </>
      ) : null}
      {whenPart ? (
        <>
          <span className={fillerClass}> </span>
          <span className={inputClass}>{whenPart}</span>
        </>
      ) : null}
    </p>
  );
}
import type { MilestoneFeelingOption } from "@/lib/feeling-options";

export function MilestoneFeelingSelectOptions({
  feelings,
}: {
  feelings: MilestoneFeelingOption[];
}) {
  const builtIn = feelings.filter((f) => f.group === "Built-in");
  const yours = feelings.filter((f) => f.group === "Yours");

  return (
    <>
      {builtIn.length > 0 ? (
        <optgroup label="Built-in">
          {builtIn.map((feeling) => (
            <option key={feeling.value} value={feeling.value}>
              {feeling.emoji} {feeling.name}
            </option>
          ))}
        </optgroup>
      ) : null}
      {yours.length > 0 ? (
        <optgroup label="Your feelings">
          {yours.map((feeling) => (
            <option key={feeling.value} value={feeling.value}>
              {feeling.emoji} {feeling.name}
            </option>
          ))}
        </optgroup>
      ) : null}
    </>
  );
}
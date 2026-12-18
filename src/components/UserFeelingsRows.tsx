import { deleteUserFeeling } from "@/app/feelings/actions";

export type UserFeelingRow = {
  id: string;
  name: string;
  emoji: string;
};

export function UserFeelingsRows({ feelings }: { feelings: UserFeelingRow[] }) {
  if (feelings.length === 0) {
    return <p className="mt-4 text-sm text-zinc-500">No custom feelings yet.</p>;
  }

  return (
    <ul className="mt-4">
      {feelings.map((feeling) => (
        <li
          key={feeling.id}
          className="flex items-center gap-3 border-b border-black/10 py-3 text-sm dark:border-white/10"
        >
          <span className="text-2xl leading-none" aria-hidden>
            {feeling.emoji}
          </span>
          <span className="font-medium capitalize text-foreground">
            {feeling.name}
          </span>
          <form
            action={deleteUserFeeling.bind(null, feeling.id)}
            className="ml-auto"
          >
            <button
              type="submit"
              className="text-xs text-zinc-500 hover:text-red-600 dark:hover:text-red-400"
            >
              Remove
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
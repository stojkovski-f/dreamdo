import { DEFAULT_FEELINGS } from "@/lib/default-feelings-data";

export type FeelingEmojiSection = {
  id: string;
  label: string;
  emojis: readonly string[];
};

/** Section 1 — catalog defaults + original extras. */
const FEELING_EMOJI_SECTION_CATALOG: readonly string[] = [
  ...new Set([
    ...DEFAULT_FEELINGS.map((f) => f.emoji),
    "🔥",
    "✨",
    "🌟",
    "💫",
    "🎯",
    "🌱",
    "🧘",
    "☀️",
    "🌙",
    "💡",
    "🎉",
    "🙏",
    "😌",
    "😤",
    "🥳",
    "🔐",
  ]),
];

/** Section 2 — faces & moods. */
const FEELING_EMOJI_SECTION_EXPRESSIONS: readonly string[] = [
  "🙂",
  "😍",
  "🤩",
  "😔",
  "😢",
  "😭",
  "😡",
  "🥺",
  "😮",
  "😴",
  "🤔",
  "😎",
  "🥲",
  "😇",
  "🤗",
  "😬",
  "🫠",
  "😮‍💨",
  "🫶",
  "💭",
  "🤯",
  "🥴",
  "🫡",
];

/** Section 3 — nature, movement & things. */
const FEELING_EMOJI_SECTION_LIFE: readonly string[] = [
  "🌊",
  "🍃",
  "🌸",
  "🌻",
  "🌧️",
  "⛅",
  "🦋",
  "🐝",
  "🌴",
  "🏔️",
  "🎵",
  "📚",
  "🛠️",
  "🧩",
  "🚀",
  "🏃",
  "🧗",
  "🎭",
  "⚖️",
  "🍎",
  "☕",
  "🛏️",
  "🧹",
  "📝",
];

/** Section 4 — people in motion, activities, feeling-related objects. */
const FEELING_EMOJI_SECTION_ACTIONS: readonly string[] = [
  "👋",
  "🙌",
  "👏",
  "🤲",
  "💃",
  "🕺",
  "🚶",
  "🏋️",
  "🤸",
  "🚴",
  "🏊",
  "🧑‍💻",
  "✍️",
  "🎤",
  "🎧",
  "🖌️",
  "🎸",
  "🍳",
  "🛀",
  "🧳",
  "✈️",
  "🏡",
  "💼",
  "🎓",
  "💐",
  "🎁",
  "🕯️",
  "🧸",
  "📖",
  "🎹",
  "🎲",
  "⚽",
];

export const FEELING_EMOJI_SECTIONS: FeelingEmojiSection[] = [
  {
    id: "catalog",
    label: "Dreamdo picks",
    emojis: FEELING_EMOJI_SECTION_CATALOG,
  },
  {
    id: "expressions",
    label: "Expressions",
    emojis: FEELING_EMOJI_SECTION_EXPRESSIONS,
  },
  {
    id: "life",
    label: "Life & vibe",
    emojis: FEELING_EMOJI_SECTION_LIFE,
  },
  {
    id: "actions",
    label: "Actions & moments",
    emojis: FEELING_EMOJI_SECTION_ACTIONS,
  },
];

/** Flat allowlist for server validation. */
export const FEELING_EMOJI_OPTIONS = [
  ...new Set(FEELING_EMOJI_SECTIONS.flatMap((section) => [...section.emojis])),
];

export function defaultFeelingEmoji(
  sections: FeelingEmojiSection[] = FEELING_EMOJI_SECTIONS,
) {
  return sections[0]?.emojis[0] ?? "";
}
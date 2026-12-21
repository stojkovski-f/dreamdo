export type ChristmasPreset = {
  id: string;
  label: string;
  body: string;
};

export const CHRISTMAS_MESSAGE_PRESETS: ChristmasPreset[] = [
  {
    id: "colleague",
    label: "Great colleague (professional)",
    body: "Thank you for a great year working together. Wishing you a restful holiday season and all the best in the New Year.",
  },
  {
    id: "warmth",
    label: "Warm wishes",
    body: "Wishing you warmth, rest, and time with the people who matter most.",
  },
  {
    id: "joy",
    label: "Joy & fresh start",
    body: "Hope this season brings you joy and a fresh start in the new year.",
  },
  {
    id: "thinking",
    label: "Thinking of you",
    body: "Thinking of you — may your holidays be merry and bright.",
  },
  {
    id: "grateful",
    label: "Grateful for you",
    body: "Grateful for you. Have a wonderful Christmas and a happy New Year!",
  },
];

export function getPresetById(id: string): ChristmasPreset | undefined {
  return CHRISTMAS_MESSAGE_PRESETS.find((p) => p.id === id);
}
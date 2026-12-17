const statusDotClass: Record<string, string> = {
  idle: "bg-zinc-400",
  active: "bg-green-500",
  done: "bg-sky-500",
  closed: "bg-zinc-500",
};

export function projectStatusDotClass(status: string) {
  return statusDotClass[status] ?? "bg-zinc-400";
}

export function formatProjectStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
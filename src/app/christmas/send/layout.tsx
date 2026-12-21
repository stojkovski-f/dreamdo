import "@/components/christmas/christmas-send-snow-dots.css";

export default function ChristmasSendLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden
        className="absolute inset-0 z-0 bg-gradient-to-b from-slate-950 via-indigo-950 to-blue-950"
      />
      <div
        aria-hidden
        className="christmas-snow-dots pointer-events-none absolute inset-0"
      />
      <div className="relative z-10 min-h-screen">{children}</div>
    </div>
  );
}
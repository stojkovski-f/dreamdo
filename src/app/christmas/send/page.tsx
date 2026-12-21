import { ChristmasSendForm } from "@/components/christmas/ChristmasSendForm";
import { isChristmasGreetingEnabled } from "@/lib/christmas-greeting/constants";
import { redirect } from "next/navigation";

export default function ChristmasSendPage() {
  if (!isChristmasGreetingEnabled()) {
    redirect("/?landing=1");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <ChristmasSendForm />
    </div>
  );
}
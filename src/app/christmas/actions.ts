"use server";

import {
  CHRISTMAS_CUSTOM_MESSAGE_MAX_CHARS,
  CHRISTMAS_NAME_MAX_LENGTH,
  isChristmasGreetingEnabled,
} from "@/lib/christmas-greeting/constants";
import { formatChristmasGreetingMessage } from "@/lib/christmas-greeting/format-message";
import { sendChristmasGreetingEmail } from "@/lib/christmas-greeting/email";
import { getPresetById } from "@/lib/christmas-greeting/presets";
import { createChristmasGreetingToken } from "@/lib/christmas-greeting/token";
import { getAppBaseUrl } from "@/lib/app-url";
import { isEmailConfigured } from "@/lib/email";
import { redirect } from "next/navigation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimName(value: FormDataEntryValue | null): string {
  return String(value ?? "")
    .trim()
    .slice(0, CHRISTMAS_NAME_MAX_LENGTH);
}

export async function sendChristmasGreetingAction(formData: FormData) {
  if (!isChristmasGreetingEnabled()) {
    redirect("/?landing=1");
  }

  if (!isEmailConfigured()) {
    redirect("/christmas/send?error=email_not_configured");
  }

  const fromName = trimName(formData.get("fromName"));
  const toName = trimName(formData.get("toName"));
  const toEmail = String(formData.get("toEmail") ?? "")
    .trim()
    .toLowerCase();
  const messageKind = String(formData.get("messageKind") ?? "preset");
  const presetId = String(formData.get("presetId") ?? "").trim();
  const customMessage = String(formData.get("customMessage") ?? "").trim();

  if (!fromName || !toName) {
    redirect("/christmas/send?error=names");
  }

  if (!toEmail || !EMAIL_RE.test(toEmail)) {
    redirect("/christmas/send?error=invalid_email");
  }

  let extra = "";
  if (messageKind === "custom") {
    if (!customMessage) {
      redirect("/christmas/send?error=custom_empty");
    }
    if (customMessage.length > CHRISTMAS_CUSTOM_MESSAGE_MAX_CHARS) {
      redirect("/christmas/send?error=custom_long");
    }
    extra = customMessage;
  } else {
    const preset = getPresetById(presetId);
    if (!preset) {
      redirect("/christmas/send?error=preset");
    }
    extra = preset.body;
  }

  const message = formatChristmasGreetingMessage(toName, fromName, extra);

  const token = createChristmasGreetingToken({
    toName,
    fromName,
    message,
  });

  const greetingUrl = `${getAppBaseUrl()}/christmas/card?g=${encodeURIComponent(token)}`;

  try {
    await sendChristmasGreetingEmail({
      toEmail,
      toName,
      fromName,
      greetingUrl,
    });
  } catch (error) {
    console.error("Christmas greeting email failed", error);
    redirect("/christmas/send?error=send");
  }

  redirect("/christmas/send?sent=1");
}
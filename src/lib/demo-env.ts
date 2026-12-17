/**
 * `DEMO_LANDING=true` — optional marker for deploy docs.
 * `DEMO_PROVISIONING=true` — server: `/api/demo/start` creates a 15-minute demo user.
 * `NEXT_PUBLIC_DEMO_PROVISIONING=true` — client: landing CTA calls the demo API.
 * Set both provisioning vars in `.env.local` to test demo locally.
 */

export function isDemoLandingEnabled() {
  return process.env.DEMO_LANDING === "true";
}

export function isDemoProvisioningEnabled() {
  return process.env.DEMO_PROVISIONING === "true";
}

/** Client-safe: exposed via NEXT_PUBLIC_ for banner / CTA behavior in the browser. */
export function isDemoProvisioningEnabledClient() {
  return process.env.NEXT_PUBLIC_DEMO_PROVISIONING === "true";
}
# Remove Christmas greeting (holiday feature)

Delete this marketing feature after the holidays (target: **February 2027** or once campaigns end).

**Soft shutdown before deletion:** set `CHRISTMAS_GREETING_ENABLED=false` in env — `/christmas/send` and `/christmas/card` redirect away without removing code.

---

## 1. Delete folders (bulk)

Removing these trees clears almost all holiday code:

| Path | Contents |
|------|----------|
| `src/app/christmas/` | Routes: `send/`, `card/`, `actions.ts`, layouts |
| `src/lib/christmas-greeting/` | Tokens, email, presets, assets config, effects hook |
| `src/components/christmas/` | Send form, card UI, CSS, burst/snow/stars/Santa |
| `public/christmas/` | SVGs, `present-open.mp3`, `ATTRIBUTION.md` |
| `docs/christmas-greeting-removal.md` | This file |

### `src/app/christmas/`

- `layout.tsx`
- `actions.ts` — `sendChristmasGreetingAction`
- `send/page.tsx`, `send/layout.tsx`
- `card/page.tsx`, `card/layout.tsx`

### `src/lib/christmas-greeting/`

- `constants.ts` — `isChristmasGreetingEnabled()`, expiry date
- `token.ts` — signed card URLs (`?g=`)
- `email.ts` — Resend send helper
- `presets.ts`, `format-message.ts`
- `deco-assets.ts` — burst sprites config
- `present-open-sound.ts`
- `use-christmas-card-effects.ts` — animation time limits / tab visibility

### `src/components/christmas/`

- `ChristmasSendForm.tsx`, `ChristmasSantaSticker.tsx`
- `ChristmasCardExperience.tsx` — main card page client UI
- `ChristmasCardDecorBurst.tsx`, `ChristmasCardSnowfall.tsx`
- `ChristmasCardFallingStars.tsx`, `ChristmasCardSantaSlide.tsx`
- `christmas-card.css`, `christmas-send-snow-dots.css`

### `public/christmas/`

- `present-open.mp3`
- `santa-sticker.svg`, `santa-slide.svg`
- `snowflake.svg`, `candy-cane.svg`
- `ATTRIBUTION.md`

---

## 2. Revert app integrations

**`src/middleware.ts`** — remove the public-route block:

```ts
if (pathname.startsWith("/christmas")) {
  return NextResponse.next();
}
```

**`src/app/sitemap.ts`** — remove the `/christmas/send` entry.

**`src/lib/site-seo.ts`** — no Christmas-specific edits today; recheck if you added `/christmas` exceptions later.

**`.env.example`** — remove:

```env
CHRISTMAS_GREETING_ENABLED="true"
```

---

## 3. Environment

Remove from Vercel / local `.env`:

- `CHRISTMAS_GREETING_ENABLED` (optional)

Keep **`AUTH_SECRET`** — used app-wide for sessions; Christmas tokens also use it via `token.ts`.

No database migrations were added (card links are signed tokens only).

---

## 4. Verify

```bash
npm run build
```

- Visit `/christmas/send` and `/christmas/card?g=…` — expect **404**
- Repo search for stragglers:

```bash
rg -i 'christmas' --glob '!docs/christmas-greeting-removal.md'
```

Should find nothing (or only unrelated comments).

---

## 5. Optional: disable without deleting

Until you remove the code:

1. Set `CHRISTMAS_GREETING_ENABLED=false`
2. Remove `/christmas/send` from sitemap if you do not want it indexed while disabled
3. Existing emailed links stop working (pages redirect to `/?landing=1`)
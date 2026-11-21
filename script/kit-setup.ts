// One-off: creates the Kit tags and custom fields the web apps and the
// newsletter pages use (Kit hides this in its dashboard while the lists are
// empty). Idempotent: safe to re-run, it only creates what is missing.
//
//   KIT_API_KEY=... npx tsx script/kit-setup.ts
//   (or put KIT_API_KEY in .env.local and run: npx tsx --env-file=.env.local script/kit-setup.ts)
import { ensureKitSetup } from "../server/kit";

const { tags, fields, created } = await ensureKitSetup();
console.log(created.length ? `Created: ${created.join(", ")}` : "Nothing to create, everything exists.");
console.log(`Tags (${tags.size}):`, [...tags.entries()].map(([n, id]) => `${n}=${id}`).join(", "));
console.log(`Fields (${fields.size}):`, [...fields.entries()].map(([l, k]) => `${l}->${k}`).join(", "));

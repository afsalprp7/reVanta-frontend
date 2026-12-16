// Build-time check: ml.json must contain every key that en.json has.
// If a translation is missing, `tsc` / `next build` fails here and names the key.
import type en from "../../messages/en.json";
import ml from "../../messages/ml.json";

export const mlHasAllKeys: typeof en = ml;

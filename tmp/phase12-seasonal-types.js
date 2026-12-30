const fs=require('fs');
function w(p,s){fs.writeFileSync(p,s,'utf8');console.log('ok',p)}
let t=fs.readFileSync('src/lib/seasonal/types.ts','utf8');
t=t.replace(`export type ThemeId = "noel" | "valentine" | "tet-nguyen-dan";`,
`export type ThemeId =
  | "noel"
  | "new-year"
  | "valentine"
  | "intl-womens-day"
  | "april-fools"
  | "labor-day"
  | "vn-national-day"
  | "halloween"
  | "tet-nguyen-dan";`);
t=t.replace(`export type MotionProfile = "snow" | "hearts" | "lantern" | "none";`,
`export type MotionProfile = "snow" | "hearts" | "lantern" | "sparkle" | "confetti" | "none";`);
w('src/lib/seasonal/types.ts',t);

let c=fs.readFileSync('src/lib/seasonal/theme-catalog.ts','utf8');
c=c.replace(`export const THEME_IDS = ["noel", "valentine", "tet-nguyen-dan"] as const satisfies readonly ThemeId[];`,
`export const THEME_IDS = [
  "noel",
  "new-year",
  "valentine",
  "intl-womens-day",
  "april-fools",
  "labor-day",
  "vn-national-day",
  "halloween",
  "tet-nguyen-dan",
] as const satisfies readonly ThemeId[];`);
w('src/lib/seasonal/theme-catalog.ts',c);

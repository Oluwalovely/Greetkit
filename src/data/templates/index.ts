import crimsonNoel from "./crimson-noel.json";
import nordicPine from "./nordic-pine.json";
import candyCane from "./candy-cane.json";
import silentNight from "./silent-night.json";
import evergreenWreath from "./evergreen-wreath.json";
import goldenNoel from "./golden-noel.json";
import retroChristmas from "./retro-christmas.json";
import gingerbreadJoy from "./gingerbread-joy.json";
import goldenBeginnings from "./golden-beginnings.json";
import champagneToast from "./champagne-toast.json";
import electricCountdown from "./electric-countdown.json";
import jubilee from "./jubilee.json";
import artDeco2027 from "./art-deco-2027.json";
import newHorizons from "./new-horizons.json";
import silverCelebration from "./silver-celebration.json";
import africanCelebration from "./african-celebration.json";
import winterWishes from "./winter-wishes.json";
import velvetSeason from "./velvet-season.json";
import oliveAndGold from "./olive-and-gold.json";
import festiveGeometry from "./festive-geometry.json";
import candlelight from "./candlelight.json";
import withGratitude from "./with-gratitude.json";
import thankYouKindly from "./thank-you-kindly.json";
import youMakeUsBetter from "./you-make-us-better.json";
import freshStart from "./fresh-start.json";
import bloomingMonth from "./blooming-month.json";
import brightDaysAhead from "./bright-days-ahead.json";
import emeraldChristmas from "./emerald-christmas.json";
import whiteChristmas from "./white-christmas.json";
import midnight2027 from "./midnight-2027.json";
import { templateSchema } from "@/lib/templates/schema";

export const templates = [
  emeraldChristmas,
  whiteChristmas,
  midnight2027,
  crimsonNoel,
  nordicPine,
  candyCane,
  silentNight,
  evergreenWreath,
  goldenNoel,
  retroChristmas,
  gingerbreadJoy,
  goldenBeginnings,
  champagneToast,
  electricCountdown,
  jubilee,
  artDeco2027,
  newHorizons,
  silverCelebration,
  africanCelebration,
  winterWishes,
  velvetSeason,
  oliveAndGold,
  festiveGeometry,
  candlelight,
  withGratitude,
  thankYouKindly,
  youMakeUsBetter,
  freshStart,
  bloomingMonth,
  brightDaysAhead,
].map((template) => templateSchema.parse(template));

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}

export { categoryName } from "@/lib/templates/categories";

export const featuredTemplates = [
  "emerald-christmas",
  "white-christmas",
  "midnight-2027",
  "olive-and-gold",
  "with-gratitude",
  "fresh-start",
].map((id) => getTemplate(id)!);
if (new Set(templates.map((t) => t.id)).size !== templates.length)
  throw new Error("Duplicate template IDs");

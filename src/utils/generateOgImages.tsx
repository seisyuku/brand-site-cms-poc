import { readFileSync } from "node:fs";
import satori, { type SatoriOptions } from "satori";
import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import shareCard from "./og-templates/site";

// Build-only font. No browser download or external font service required.
// https://github.com/notofonts/noto-cjk/tree/main/Sans/SubsetOTF/TC
const options: SatoriOptions = {
  width: 1200,
  height: 630,
  fonts: [
    {
      name: "Noto Sans TC",
      data: readFileSync("src/assets/fonts/NotoSansTC-Medium.otf"),
      weight: 500,
      style: "normal",
    },
  ],
};

async function renderCard(post?: CollectionEntry<"blog">) {
  const svg = await satori(shareCard(post), options);
  return new Resvg(svg).render().asPng();
}

export const generateOgImageForPost = (post: CollectionEntry<"blog">) =>
  renderCard(post);
export const generateOgImageForSite = () => renderCard();

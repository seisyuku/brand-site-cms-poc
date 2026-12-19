import type { CollectionEntry } from "astro:content";

import { isProductionSite } from "@config";

// Only reviewed slugs may appear on works.lordmi.com.
const released = new Set<string>([]);

// Use one cutoff for all routes in a static build.
const buildTime = Date.now();

const postFilter = ({ data, slug }: CollectionEntry<"blog">) =>
  (!isProductionSite || released.has(slug)) &&
  !data.draft &&
  data.pubDatetime.getTime() <= buildTime;

export default postFilter;

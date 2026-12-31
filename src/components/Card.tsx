import { slugifyStr } from "@utils/slugify";
import { getPostCategory } from "@utils/postCategories";
import Datetime from "./Datetime";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: CollectionEntry<"blog">["data"];
  secHeading?: boolean;
  fromSearch?: boolean;
}

export default function Card({
  href,
  frontmatter,
  secHeading = true,
  fromSearch = false,
}: Props) {
  const { title, pubDatetime, modDatetime, description, tags } = frontmatter;
  const category = getPostCategory(tags);
  const Heading = secHeading ? "h2" : "h3";

  return (
    <li className="post-row">
      <div className="post-row-meta">
        {frontmatter.featured && <span>精選</span>}
        {category && (
          <a href={`/tags/${encodeURIComponent(category.tag)}/`}>
            {category.name}
          </a>
        )}
        <Datetime pubDatetime={pubDatetime} modDatetime={modDatetime} />
      </div>
      <div>
        <Heading style={{ viewTransitionName: slugifyStr(title) }}>
          <a href={href} data-astro-reload={fromSearch ? "" : undefined}>
            {title}
          </a>
        </Heading>
        <p>{description}</p>
      </div>
      <span className="row-arrow" aria-hidden="true">
        ↗
      </span>
    </li>
  );
}

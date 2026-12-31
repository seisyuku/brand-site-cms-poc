import { SITE } from "@config";
import type { CollectionEntry } from "astro:content";

export default function shareCard(post?: CollectionEntry<"blog">) {
  const title = post?.data.title ?? "米的商業現場";
  const length = Array.from(title).length;
  const headline =
    length > 72 ? Array.from(title).slice(0, 71).join("") + "…" : title;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "58px 76px",
        background: "#fffbf0",
        color: "#302c25",
        fontWeight: 500,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontSize: 32,
          color: "#9e361e",
          letterSpacing: 3,
        }}
      >
        <span
          style={{
            width: 52,
            height: 5,
            background: "#c48a30",
            marginRight: 22,
          }}
        />
        {SITE.title}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: length > 42 ? 48 : length > 22 ? 62 : 84,
          lineHeight: 1.32,
          wordBreak: "break-all",
        }}
      >
        {headline}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 29,
          paddingTop: 24,
          borderTop: "2px solid #d7c9af",
          color: "#655a45",
        }}
      >
        <span>{post ? post.data.author : "商業觀察與企業營運"}</span>
        <span>works.lordmi.com</span>
      </div>
    </div>
  );
}

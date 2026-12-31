import Fuse from "fuse.js";
import { useEffect, useState, useMemo } from "react";
import Card from "@components/Card";
import type { CollectionEntry } from "astro:content";

export type SearchItem = {
  title: string;
  description: string;
  data: CollectionEntry<"blog">["data"];
  slug: string;
};

interface Props {
  searchList: SearchItem[];
}

export default function SearchBar({ searchList }: Props) {
  const [inputVal, setInputVal] = useState("");
  const query = inputVal.trim();
  const fuse = useMemo(
    () =>
      new Fuse(searchList, {
        keys: ["title", "description"],
        minMatchCharLength: 2,
        threshold: 0.5,
      }),
    [searchList]
  );
  const results = useMemo(
    () => (query.length >= 2 ? fuse.search(query) : []),
    [fuse, query]
  );

  useEffect(() => {
    const restore = () =>
      setInputVal(new URL(location.href).searchParams.get("q") ?? "");
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value;
    setInputVal(value);
    const url = new URL(location.href);
    if (value.trim()) url.searchParams.set("q", value.trim());
    else url.searchParams.delete("q");
    history.replaceState(history.state, "", url);
  }

  return (
    <>
      <label className="relative block">
        <span className="absolute inset-y-0 left-0 flex items-center pl-2 opacity-75">
          <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M19.023 16.977a35.13 35.13 0 0 1-1.367-1.384c-.372-.378-.596-.653-.596-.653l-2.8-1.337A6.962 6.962 0 0 0 16 9c0-3.859-3.14-7-7-7S2 5.141 2 9s3.14 7 7 7c1.763 0 3.37-.66 4.603-1.739l1.337 2.8s.275.224.653.596c.387.363.896.854 1.384 1.367l1.358 1.392.604.646 2.121-2.121-.646-.604c-.379-.372-.885-.866-1.391-1.36zM9 14c-2.757 0-5-2.243-5-5s2.243-5 5-5 5 2.243 5 5-2.243 5-5 5z"></path>
          </svg>
          <span className="sr-only">搜尋文章</span>
        </span>
        <input
          className="block w-full rounded border border-skin-line
        bg-skin-fill py-3 pl-10
        pr-3 placeholder:italic placeholder:text-opacity-75 
        focus:border-skin-accent focus:outline-none"
          placeholder="輸入至少兩個字…"
          type="text"
          name="search"
          value={inputVal}
          onChange={handleChange}
          autoComplete="off"
        />
      </label>

      {query.length >= 2 && (
        <p className="muted-text mt-6" aria-live="polite">
          「{query}」有 {results.length} 筆結果
        </p>
      )}

      <ul>
        {results.map(({ item }) => (
          <Card
            href={`/posts/${item.slug}/`}
            frontmatter={item.data}
            fromSearch
            key={item.slug}
          />
        ))}
      </ul>
    </>
  );
}

"use client";

import { useState } from "react";

interface SearchBoxProps {
  initialQuery?: string;
}

export function SearchBox({ initialQuery = "" }: SearchBoxProps) {
  const [query, setQuery] = useState(initialQuery);

  return (
    <form className="search-box" action="/search/" method="get" role="search">
      <label htmlFor="site-search">搜索知识库</label>
      <div className="search-box__controls">
        <input
          id="site-search"
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入产品、国家或办理事项"
          autoComplete="off"
        />
        <button type="submit" disabled={!query.trim()}>
          搜索
        </button>
      </div>
    </form>
  );
}

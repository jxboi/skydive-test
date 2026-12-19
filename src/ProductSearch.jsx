import containFocus from "./containFocus";
import React, { useEffect, useRef, useState } from "react";
import { Search, ArrowLeft, ChevronRight, MoveUpRight, X } from "lucide-react";
import "./search.css";

export default function ProductSearch({ query, only, find, submit, compare }) {
  const [expanded, setExpanded] = useState(false);
  const [text, setText] = useState(query);
  const [active, setActive] = useState(-1);
  const root = useRef(null),
    input = useRef(null),
    list = useRef(null);
  const term = text.trim(),
    matches = find(term);
  const suggestions = matches.slice(0, term ? 6 : 4);
  const label = only ? "Search favourites" : "Search products or brands";
  function start() {
    if (expanded) return;
    setText(query);
    setActive(-1);
    setExpanded(true);
  }
  function finish(restore = true) {
    setExpanded(false);
    setActive(-1);
    if (restore)
      root.current.querySelector(".go").focus({ preventScroll: true });
    else input.current.blur();
  }
  function choose(p) {
    finish();
    if (p) compare(p);
    else submit(term);
  }
  function edit(value) {
    setText(value);
    setActive(-1);
    if (list.current) list.current.scrollTop = 0;
  }
  useEffect(() => {
    if (!expanded) return;
    function outside(e) {
      if (!root.current.contains(e.target)) finish(false);
    }
    const viewport = window.visualViewport;
    function fit() {
      root.current.style.setProperty(
        "--available",
        (viewport?.height ?? window.innerHeight) + "px",
      );
    }
    fit();
    viewport?.addEventListener("resize", fit);
    document.addEventListener("pointerdown", outside);
    return () => {
      viewport?.removeEventListener("resize", fit);
      document.removeEventListener("pointerdown", outside);
    };
  }, [expanded]);
  function keys(e) {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "Enter") {
      e.preventDefault();
      choose(suggestions[active]);
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key) && suggestions.length) {
      e.preventDefault();
      const count = suggestions.length;
      const next =
        e.key === "ArrowDown"
          ? (active + 1) % count
          : active <= 0
            ? count - 1
            : active - 1;
      setActive(next);
      list.current
        .querySelector("#match-" + next)
        ?.scrollIntoView({ block: "nearest" });
    }
  }
  const value = expanded ? text : query;
  return (
    <div
      ref={root}
      className={"finder" + (expanded ? " searching" : "")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(e) => {
        if (!expanded) return;
        if (e.key === "Escape") {
          e.preventDefault();
          finish();
        }
        if (e.key === "Tab" && window.matchMedia("(max-width:719px)").matches)
          containFocus(e);
      }}
    >
      <div className="findPanel">
        <div
          className="findField"
          onClick={(e) => {
            if (!e.target.closest("button")) input.current.focus();
          }}
        >
          {expanded && (
            <button
              className="backSearch"
              aria-label="Cancel search"
              onClick={() => finish()}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <input
            ref={input}
            role="combobox"
            aria-label={label}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            enterKeyHint="search"
            placeholder={label}
            value={value}
            onFocus={start}
            onKeyDown={keys}
            onChange={(e) => edit(e.target.value)}
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls="matches"
            aria-activedescendant={active >= 0 ? "match-" + active : undefined}
          />
          {value && (
            <button
              className="erase"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (expanded) {
                  edit("");
                  input.current.focus();
                } else submit("");
              }}
            >
              <X size={16} />
            </button>
          )}
          <button
            className="go"
            aria-label="Search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (expanded) choose();
              else input.current.focus();
            }}
          >
            <Search size={20} />
          </button>
        </div>
        <div className="suggestions" inert={!expanded} aria-hidden={!expanded}>
          <div className="suggestionList" ref={list}>
            <div className="resultCount" role="status">
              {!matches.length
                ? only
                  ? "No matching favourites"
                  : "No matching products"
                : term
                  ? matches.length +
                    " product" +
                    (matches.length === 1 ? "" : "s")
                  : only
                    ? "Favourites"
                    : "Suggested products"}
            </div>
            <div role="listbox" id="matches" aria-label="Product matches">
              {suggestions.map((p, i) => (
                <button
                  key={p.index}
                  role="option"
                  id={"match-" + i}
                  aria-selected={i === active}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(p)}
                >
                  <span className="thumb">
                    <img
                      src={import.meta.env.BASE_URL + p.index + ".jpg"}
                      alt=""
                    />
                  </span>
                  <span>
                    {p.name}
                    <small>
                      {p.category} · Per {p.size}
                    </small>
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
          </div>
          {term && matches.length > 0 && (
            <button
              className="showResults"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose()}
            >
              Show{" "}
              {matches.length === 1
                ? "1 product"
                : matches.length + " products"}
              <MoveUpRight size={17} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  ChevronDown,
  Check,
  X,
  ExternalLink,
  SlidersHorizontal,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "./style.css";
import { markets, currencies, symbols, rates, catalog } from "./catalog";

const categories = [
  "All products",
  "Groceries",
  "Drinks",
  "Personal care",
  "Snacks",
];
const sortOptions = ["Biggest price gap", "Lowest price", "Name A–Z"];
const filters = [
  "All prices",
  "At least 30% apart",
  "At least 50% apart",
  ...markets.map((m) => "Cheapest in " + m),
];
const normal = (s) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f-]/g, "");
const money = (v, i) =>
  symbols[i] + (Math.round((v + 1e-9) * 100) / 100).toFixed(2);
function Price({ value, currency }) {
  return (
    <b className="amount">
      <span aria-label="Estimated">≈</span>
      {money(value * rates[currency], currency)}
    </b>
  );
}
function Panel({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <section>
        <button
          className="close"
          aria-label="Close"
          onClick={() => ref.current.close()}
        >
          <X size={20} />
        </button>
        {children}
      </section>
    </dialog>
  );
}
function Options({ sort, filter, apply, close }) {
  const [order, changeOrder] = useState(sort),
    [prices, changePrices] = useState(filter);
  return (
    <Panel title="Sort & filter" close={close}>
      <h2>Sort &amp; filter</h2>
      <fieldset>
        <legend>Sort by</legend>
        {sortOptions.map((o, i) => (
          <label key={o}>
            <input
              type="radio"
              name="sort"
              checked={order === i + 1}
              onChange={() => changeOrder(i + 1)}
            />
            {o}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Prices</legend>
        {filters.map((o, i) => (
          <label key={o}>
            <input
              type="radio"
              name="prices"
              checked={prices === i}
              onChange={() => changePrices(i)}
            />
            {i > 2 && <Flag i={i - 3} />}
            {o}
          </label>
        ))}
      </fieldset>
      <div className="actions">
        <button onClick={() => apply(0, 0)}>Reset</button>
        <button onClick={() => apply(order, prices)}>Show products</button>
      </div>
    </Panel>
  );
}
function Flag({ i }) {
  return (
    <img
      className="flag"
      alt=""
      src={import.meta.env.BASE_URL + ["sg", "my", "cn"][i] + ".svg"}
    />
  );
}
function Market({ i }) {
  return (
    <>
      <Flag i={i} />
      {markets[i]}
    </>
  );
}
function Details({ p, close, currency }) {
  const q = encodeURIComponent(p.name);
  const links = [
    ["Shopee SG", "https://shopee.sg/search?keyword=" + q],
    ["Lazada SG", "https://www.lazada.sg/catalog/?q=" + q],
    ["Shopee MY", "https://shopee.com.my/search?keyword=" + q],
    [
      "Taobao",
      "https://s.taobao.com/search?q=" + encodeURIComponent(p.chinese),
    ],
  ];
  return (
    <Panel title={p.name} close={close}>
      <div className="detailHeading">
        <img
          className="detailPic"
          src={import.meta.env.BASE_URL + p.index + ".jpg"}
          alt=""
        />
        <div>
          <h2>{p.name}</h2>
          <small>Per {p.size}</small>
        </div>
      </div>
      {p.offers.map((o, i) => (
        <a
          key={i}
          className={"offer " + (p.best === i ? "best" : "")}
          target="_blank"
          rel="noreferrer"
          href={o.url}
        >
          <div>
            <strong>
              <Market i={i} />
            </strong>
            <small>
              {o.store} <ExternalLink size={14} />
            </small>
          </div>
          <div>
            <Price value={o.sgd} currency={currency} />
            <small>
              {money(o.price, i)} for {o.size}
            </small>
          </div>
        </a>
      ))}
      {p.note && <small className="note">{p.note}</small>}
      <details>
        <summary>
          Other stores <ChevronDown size={17} />
        </summary>
        <div className="links">
          {links.map(([n, u]) => (
            <a key={n} href={u} rel="noreferrer" target="_blank">
              {n} <ExternalLink size={14} />
            </a>
          ))}
        </div>
      </details>
    </Panel>
  );
}
function App() {
  const [options, showOptions] = useState(false);
  const [query, setQuery] = useState(""),
    [cat, setCat] = useState("All products"),
    [currency, setCurrency] = useState(0),
    [sort, setSort] = useState(0),
    [filter, setFilter] = useState(0),
    [savedOnly, setOnly] = useState(false),
    [detail, setDetail] = useState(null);
  const [saved, setSaved] = useState(() =>
    JSON.parse(localStorage.getItem("hopSaved") || "[]"),
  );
  function toggle(id) {
    const next = saved.includes(id)
      ? saved.filter((n) => n !== id)
      : [...saved, id];
    setSaved(next);
    localStorage.setItem("hopSaved", JSON.stringify(next));
  }
  function reset(only = false) {
    setCat("All products");
    setQuery("");
    setOnly(only);
    setFilter(0);
    setSort(0);
    window.scrollTo(0, 0);
  }
  const items = [0, 6, 2, 3, 4, 5, 1, 7]
    .map((i) => catalog[i])
    .filter((p) => {
      const words = normal(
        [p.name, p.keywords, p.chinese, p.category].join(" "),
      );
      return (
        (!savedOnly || saved.includes(p.index)) &&
        (cat === "All products" || cat === p.category) &&
        normal(query.trim())
          .split(/\s+/)
          .every((w) => words.includes(w)) &&
        (!filter ||
          (filter < 3 ? p.gap >= [0, 30, 50][filter] : p.best === filter - 3))
      );
    });
  if (sort)
    items.sort((a, b) =>
      sort === 1
        ? b.gap - a.gap
        : sort === 2
          ? a.low - b.low
          : a.name.localeCompare(b.name),
    );
  return (
    <>
      <header>
        <nav>
          <button className="logo" onClick={() => reset()}>
            <img src={import.meta.env.BASE_URL + "hop.svg"} alt="" />
            PriceHop
          </button>
          <div className="search">
            <Search />
            <input
              placeholder="Search products or brands"
              aria-label="Search products or brands"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                window.scrollTo(0, 0);
              }}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X />
              </button>
            )}
          </div>
          <button
            className="saved"
            aria-pressed={savedOnly}
            onClick={() => reset(!savedOnly)}
          >
            <Heart fill={savedOnly ? "currentColor" : "none"} />
            Saved{saved.length > 0 ? " (" + saved.length + ")" : ""}
          </button>
          <label className="currency">
            <Flag i={currency} />
            {currencies[currency]}
            <ChevronDown size={16} />
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(+e.target.value)}
            >
              {currencies.map((c, i) => (
                <option key={c} value={i}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </nav>
      </header>
      <main>
        <div className="cats" role="group" aria-label="Categories">
          {categories.map((name, i) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={cat === name}
              onClick={() => setCat(name)}
            >
              <span>{name}</span>
              <span className="compact">
                {["All", "Groceries", "Drinks", "Care", "Snacks"][i]}
              </span>
              <i className={"art art" + i} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="toolbar">
          <h1 aria-live="polite">
            {savedOnly
              ? "Saved products"
              : query
                ? "Search results"
                : cat === "All products"
                  ? "Popular products"
                  : cat}
          </h1>
          <button
            className="filters"
            aria-haspopup="dialog"
            onClick={() => showOptions(true)}
          >
            <SlidersHorizontal size={18} />
            Sort &amp; filter
            {(sort > 0 || filter > 0) && (
              <em>{Number(sort > 0) + Number(filter > 0)}</em>
            )}
          </button>
        </div>
        {options && (
          <Options
            sort={sort}
            filter={filter}
            close={() => showOptions(false)}
            apply={(order, prices) => {
              setSort(order);
              setFilter(prices);
              showOptions(false);
            }}
          />
        )}
        <div className="grid">
          {items.map((p) => (
            <article key={p.index}>
              <button className="product" onClick={() => setDetail(p)}>
                <img
                  className="photo"
                  alt=""
                  src={import.meta.env.BASE_URL + p.index + ".jpg"}
                />
                <strong>{p.name}</strong>
                <span className="size">Per {p.size}</span>
                {p.offers.map((o, i) => (
                  <span
                    className={"price " + (i === p.best ? "best" : "")}
                    key={i}
                  >
                    <Market i={i} />
                    {i === p.best && (
                      <Check
                        size={16}
                        strokeWidth={3}
                        aria-label="Lowest price"
                      />
                    )}
                    <Price value={o.sgd} currency={currency} />
                  </span>
                ))}
              </button>
              <button
                className="heart"
                aria-label={"Save " + p.name}
                aria-pressed={saved.includes(p.index)}
                onClick={() => toggle(p.index)}
              >
                <Heart
                  fill={saved.includes(p.index) ? "currentColor" : "none"}
                />
              </button>
            </article>
          ))}
        </div>
        {!items.length && (
          <div className="empty">
            <h2>
              {savedOnly && !saved.length
                ? "No saved products"
                : "No matching products"}
            </h2>
            <button onClick={() => reset()}>Show all products</button>
          </div>
        )}
        <footer>
          December 2026 prices ·{" "}
          <a
            href="https://api.frankfurter.dev/v1/2026-12-18?base=SGD&symbols=MYR,CNY"
            target="_blank"
            rel="noreferrer"
          >
            Exchange rates from 18 Dec
          </a>
        </footer>
      </main>
      {detail && (
        <Details p={detail} close={() => setDetail(null)} currency={currency} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

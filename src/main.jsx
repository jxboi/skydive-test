import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  ChevronDown,
  Check,
  X,
  ArrowUpRight,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "./style.css";
import { markets, currencies, symbols, rates, catalog } from "./catalog";
const categories = ["All", "Groceries", "Drinks", "Personal care", "Snacks"];
const orders = ["Default", "Lowest price", "Biggest price gap"];
const base = import.meta.env.BASE_URL;
const money = (v, i) =>
  symbols[i] + (Math.round((v + 1e-9) * 100) / 100).toFixed(2);
const normal = (s) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f-]/g, "");
const products = [0, 2, 3, 7, 6, 5, 4, 1].map((i) => catalog[i]);
const initial = { query: "", category: 0, market: -1, order: 0 };
function results({ query, category, market, order }, list) {
  const terms = normal(query.trim()).split(/\s+/);
  const items = list.filter(
    (p) =>
      (!category || categories[category] === p.category) &&
      (market < 0 || market === p.best) &&
      terms.every((w) =>
        normal([p.name, p.category, p.chinese, p.keywords].join(" ")).includes(
          w,
        ),
      ),
  );
  if (order)
    items.sort(order === 1 ? (a, b) => a.low - b.low : (a, b) => b.gap - a.gap);
  return items;
}
function Panel({ title, close, kind, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  function dismiss(action) {
    const el = ref.current;
    if (el.classList.contains("leaving")) return;
    el.classList.add("leaving");
    Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
      el.close();
      action?.();
      close();
    });
  }
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={kind}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div className="panel">
        <button className="close" aria-label="Close" onClick={() => dismiss()}>
          <X size={20} />
        </button>
        {children(dismiss)}
      </div>
    </dialog>
  );
}
function Filters({ value, list, apply, close }) {
  const [draft, set] = useState(value);
  const change = (patch) => set((d) => ({ ...d, ...patch }));
  const n = results(draft, list).length;
  return (
    <Panel title="Filters" kind="options" close={close}>
      {(dismiss) => (
        <>
          <h2>Filters</h2>
          <div className="scroll">
            <section>
              <h3>Lowest price in</h3>
              <div className="places">
                {markets.map((m, i) => (
                  <button
                    key={m}
                    aria-pressed={draft.market === i}
                    onClick={() =>
                      change({ market: draft.market === i ? -1 : i })
                    }
                  >
                    <span>
                      <i style={{ backgroundPosition: i * 50 + "% center" }} />
                      <Check size={16} />
                    </span>
                    {m}
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h3>Sort by</h3>
              <div className="switch" style={{ "--selected": draft.order }}>
                {orders.map((o, i) => (
                  <button
                    key={o}
                    aria-pressed={draft.order === i}
                    onClick={() => change({ order: i })}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h3>Category</h3>
              <div className="choices">
                {categories.map((c, i) => (
                  <button
                    key={c}
                    aria-pressed={draft.category === i}
                    onClick={() => change({ category: i })}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="actions">
            <button
              disabled={!draft.order && draft.market < 0 && !draft.category}
              onClick={() => set({ ...initial, query: value.query })}
            >
              Clear all
            </button>
            <button
              className="primary"
              disabled={!n}
              onClick={() => dismiss(() => apply(draft))}
              aria-live="polite"
            >
              <span key={n}>
                {n
                  ? "Show " + n + " product" + (n === 1 ? "" : "s")
                  : "No matches"}
              </span>
            </button>
          </div>
        </>
      )}
    </Panel>
  );
}
function Currency({ currency, onChange, close }) {
  return (
    <Panel title="Currency" kind="currencies" close={close}>
      {(dismiss) => (
        <>
          <h2>Currency</h2>
          <div className="scroll">
            {currencies.map((code, i) => (
              <button
                key={code}
                aria-pressed={i === currency}
                onClick={() => dismiss(() => onChange(i))}
              >
                <b>{code}</b>
                {["Singapore dollar", "Malaysian ringgit", "Chinese yuan"][i]}
                {i === currency && <Check size={20} />}
              </button>
            ))}
            <details>
              <summary>
                Exchange rates
                <ChevronDown size={18} />
              </summary>
              <p>
                S$1 ≈ RM {rates[1]} ≈ ¥{rates[2]}
              </p>
              <a
                href="https://api.frankfurter.dev/v1/2026-12-18?base=SGD&symbols=MYR,CNY"
                target="_blank"
                rel="noreferrer"
              >
                Frankfurter · 18 December 2026 <ArrowUpRight size={16} />
              </a>
            </details>
          </div>
        </>
      )}
    </Panel>
  );
}
function Favourite({ p, saved, toggle }) {
  const on = saved.includes(p.index),
    label = on ? "Remove from favourites" : "Add to favourites";
  return (
    <button
      className="heart"
      title={label}
      aria-label={label + " · " + p.name}
      aria-pressed={on}
      onClick={() => toggle(p.index)}
    >
      <Heart size={21} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
function Amount({ p, i, currency }) {
  return (
    <span className={p.best === i ? "amount best" : "amount"}>
      {p.best === i && (
        <Check size={16} strokeWidth={2.6} aria-label="Lowest price" />
      )}
      <span className="approx" aria-label="Estimated">
        ≈
      </span>
      {money(p.offers[i].sgd * rates[currency], currency)}
    </span>
  );
}
function Details({ p, close, currency, ...favourite }) {
  const [stores, reveal] = useState(false);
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
    <Panel title={p.name} kind="comparison" close={close}>
      {() => (
        <>
          <div className="portrait">
            <img src={base + p.index + ".jpg"} alt="" />
            <Favourite p={p} {...favourite} />
          </div>
          <div className="summary">
            <h2>{p.name}</h2>
            <p>Per {p.size}</p>
            {p.offers.map((o, i) => (
              <a
                key={i}
                className="offer"
                href={o.url}
                target="_blank"
                rel="noreferrer"
              >
                <div>
                  <strong>{markets[i]}</strong>
                  <Amount p={p} i={i} currency={currency} />
                  <ArrowUpRight size={17} />
                </div>
                <div
                  className={"seller " + (stores ? "expanded" : "")}
                  aria-hidden={!stores}
                >
                  <div>
                    <span>{o.store}</span>
                    <span>
                      {money(o.price, i)} · {o.size}
                    </span>
                  </div>
                </div>
              </a>
            ))}
            <button
              className="showStores"
              aria-expanded={stores}
              onClick={() => reveal(!stores)}
            >
              {stores ? "Hide stores" : "Show stores"}
              <ChevronDown size={18} />
            </button>
            {stores && (
              <div className="more">
                {p.note && <small>{p.note}</small>}
                <details>
                  <summary>
                    Search other stores
                    <ChevronDown size={17} />
                  </summary>
                  <div className="links">
                    {links.map(([name, url]) => (
                      <a href={url} key={name} target="_blank" rel="noreferrer">
                        {name}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                </details>
              </div>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}
function Shelf({ items, currency, open, ...favourite }) {
  return (
    <section className="shelf" style={{ "--count": items.length }}>
      <div className="rack">
        <div className="counter" />
        <div className="legend">
          <img src={base + "hare.png"} alt="" />
          {markets.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        {items.map((p) => (
          <article key={p.index} className={"pack" + p.index}>
            <button
              className="product"
              aria-haspopup="dialog"
              onClick={() => open(p)}
            >
              <span className="stage">
                <span className="box">
                  <img src={base + p.index + ".jpg"} alt="" />
                </span>
              </span>
              <span className="label">
                <strong>
                  {p.name}
                  <ChevronRight size={15} />
                </strong>
                <small>Per {p.size}</small>
              </span>
            </button>
            <Favourite p={p} {...favourite} />
            {p.offers.map((o, i) => (
              <a
                className="price"
                key={i}
                href={o.url}
                target="_blank"
                rel="noreferrer"
                aria-label={
                  p.name +
                  ", " +
                  markets[i] +
                  ", estimated " +
                  money(o.sgd * rates[currency], currency) +
                  (p.best === i ? ", lowest price" : "") +
                  ", view store"
                }
              >
                <Amount p={p} i={i} currency={currency} />
              </a>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
function shelfSize() {
  return innerWidth < 720 ? 2 : innerWidth < 1060 ? 3 : 4;
}
function App() {
  const [cols, setCols] = useState(shelfSize);
  useEffect(() => {
    const resize = () => setCols(shelfSize());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const [saved, save] = useState(() =>
    JSON.parse(localStorage.getItem("hopSaved") || "[]"),
  );
  const [currency, setCurrency] = useState(0),
    [panel, open] = useState(null),
    [only, setOnly] = useState(false);
  const [views, setViews] = useState([initial, initial]);
  const view = views[+only],
    { query, category, market, order } = view;
  const update = (patch) =>
    setViews((prev) =>
      prev.map((v, i) => (i === +only ? { ...v, ...patch } : v)),
    );
  const list = only
    ? products.filter((p) => saved.includes(p.index))
    : products;
  const items = results(view, list);
  const close = () => open(null);
  function toggle(i) {
    const next = saved.includes(i)
      ? saved.filter((n) => n !== i)
      : [...saved, i];
    localStorage.setItem("hopSaved", JSON.stringify(next));
    save(next);
  }
  function reset() {
    setViews([initial, initial]);
    setOnly(false);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <header>
        <nav>
          <button className="logo" onClick={reset}>
            <span>PriceHop</span>
          </button>
          <div className="search">
            <Search size={21} />
            <input
              aria-label="Search products or brands"
              placeholder={
                only ? "Search favourites" : "Search products or brands"
              }
              value={query}
              onChange={(e) => {
                update({ query: e.target.value });
                window.scrollTo(0, 0);
              }}
            />
            {query && (
              <button
                aria-label="Clear search"
                onClick={() => update({ query: "" })}
              >
                <X size={18} />
              </button>
            )}
          </div>
          <button
            className="saved"
            aria-label="Favourites"
            aria-pressed={only}
            onClick={() => {
              setOnly(!only);
              window.scrollTo(0, 0);
            }}
          >
            <Heart size={22} fill={only ? "currentColor" : "none"} />
            Favourites{saved.length > 0 && <b>{saved.length}</b>}
          </button>
          <button
            className="currency"
            aria-label={"Currency, " + currencies[currency]}
            aria-haspopup="dialog"
            onClick={() => open("currency")}
          >
            {currencies[currency]}
            <ChevronDown size={16} />
          </button>
        </nav>
      </header>
      <main>
        <div className="intro">
          <h1>
            {only ? (
              <i>Favourites</i>
            ) : query ? (
              <>
                Search <i>results</i>
              </>
            ) : (
              <>
                Everyday <i>essentials</i>
              </>
            )}
          </h1>
          <button
            className="filters"
            aria-haspopup="dialog"
            onClick={() => open("filters")}
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
            {(order > 0 || market >= 0) && <b />}
          </button>
          <div className="cats" role="group" aria-label="Categories">
            {categories.map((c, i) => (
              <button
                key={c}
                aria-pressed={category === i}
                onClick={() => update({ category: i })}
              >
                {c}
              </button>
            ))}
          </div>
          {(order > 0 || market >= 0) && (
            <div className="applied">
              {market >= 0 && (
                <button onClick={() => update({ market: -1 })}>
                  Lowest in {markets[market]}
                  <X size={15} />
                </button>
              )}
              {order > 0 && (
                <button onClick={() => update({ order: 0 })}>
                  {orders[order]}
                  <X size={15} />
                </button>
              )}
            </div>
          )}
        </div>
        {Array.from({ length: Math.ceil(items.length / cols) }, (_, i) => (
          <Shelf
            key={i}
            items={items.slice(i * cols, (i + 1) * cols)}
            {...{ currency, open, saved, toggle }}
          />
        ))}
        {!items.length && (
          <div className="empty">
            <img src={base + "hare.png"} alt="" />
            <h2>
              {!list.length ? "No favourites yet" : "No matching products"}
            </h2>
            <button className="primary" onClick={reset}>
              View all products
            </button>
          </div>
        )}
      </main>
      {panel === "filters" && (
        <Filters value={view} list={list} apply={update} close={close} />
      )}
      {panel === "currency" && (
        <Currency currency={currency} onChange={setCurrency} close={close} />
      )}
      {panel?.name && (
        <Details p={panel} {...{ close, currency, saved, toggle }} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

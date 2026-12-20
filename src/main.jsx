import containFocus from "./containFocus";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Store,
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
import ProductSearch from "./ProductSearch";
import {
  markets,
  currencies,
  symbols,
  rates,
  catalog as products,
} from "./catalog";
const categories = [
  "All",
  "Groceries",
  "Drinks",
  "Personal care",
  "Snacks",
  "Cleaning",
];
const orders = ["Default", "Lowest price", "Biggest price gap"];
const base = import.meta.env.BASE_URL;
const money = (v, i) =>
  symbols[i] + (Math.round((v + 1e-9) * 100) / 100).toFixed(2);
const normal = (s) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f-]/g, "");
const categoryPaths = [
  "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  "M3 10h18l-2 9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM7 10l4-7m6 7-4-7M9 14l.5 3M15 14l-.5 3",
  "M5 7h14l-1.6 13H6.6L5 7Zm-1 0h16M13 7l1-4 4-1M6 12q3-2 6 0t6 0",
  "M5 11h14v8q0 2-2 2H7q-2 0-2-2zM9 11V7h6v4M12 7V3M8 3h8l3 2M9 16h6",
  "M20.7 13A9 9 0 1 1 11 3a5 5 0 0 0 5 5 5 5 0 0 0 4.7 5ZM8 10h.5m4 3h.5m-4 3h.5m6.5 0h.5",
  "M5 3h12v4h-5v4l4 4v6H5v-6l4-5V7H5zM17 5h3M15 8l3 3M6 16h9",
];
function CategoryIcon({ i }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={categoryPaths[i]} />
    </svg>
  );
}
const initial = { query: "", category: 0, market: -1, order: 0 };
function results({ query, category, market, order }, list) {
  const terms = normal(query.trim()).split(/\s+/);
  const items = list.filter(
    (p) =>
      (!category || categories[category] === p.category) &&
      (market < 0 || market === p.best) &&
      terms.every((w) =>
        normal(
          [
            p.name,
            p.category,
            p.chinese,
            p.keywords,
            p.size,
            ...p.offers.map((o) => o?.size),
          ].join(" "),
        )
          .replace(/\s/g, "")
          .includes(w),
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
    el.querySelector(".close").focus({ preventScroll: true });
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
      onKeyDown={containFocus}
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
function selected({ category, market, order }) {
  return [
    ...(market < 0 ? [] : [["market", "Lowest in " + markets[market]]]),
    ...(order ? [["order", orders[order]]] : []),
    ...(category ? [["category", categories[category]]] : []),
  ];
}
function Chips({ view, change }) {
  return (
    <div className="applied">
      {selected(view).map(([key, label]) => (
        <button
          key={key}
          aria-label={"Remove " + label}
          onClick={() => change({ [key]: initial[key] })}
        >
          {label}
          <X size={15} />
        </button>
      ))}
    </div>
  );
}
function Fold({ name, summary, section, setSection, children }) {
  const expanded = section === name;
  return (
    <section>
      <h3>
        <button
          aria-expanded={expanded}
          onClick={() => setSection(expanded ? "" : name)}
        >
          {name}
          <small>{summary}</small>
          <ChevronDown size={17} />
        </button>
      </h3>
      <div className="fold" data-open={expanded} inert={!expanded}>
        <div>
          <div className="inside">{children}</div>
        </div>
      </div>
    </section>
  );
}
function Filters({ value, list, apply, close }) {
  const [section, setSection] = useState("Lowest price in");
  const fold = { section, setSection };
  const [draft, set] = useState(value);
  const change = (patch) => set((d) => ({ ...d, ...patch }));
  const n = results(draft, list).length;
  return (
    <Panel title="Filters" kind="options" close={close}>
      {(dismiss) => (
        <>
          <h2>Filters</h2>
          <div className="scroll">
            <div className="fold chosen" data-open={!!selected(draft).length}>
              <div>
                <div className="inside">
                  <h3>Selected</h3>
                  <Chips view={draft} change={change} />
                </div>
              </div>
            </div>
            <Fold
              {...fold}
              name="Lowest price in"
              summary={markets[draft.market] || "Anywhere"}
            >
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
            </Fold>
            <Fold {...fold} name="Sort by" summary={orders[draft.order]}>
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
            </Fold>
            <Fold
              {...fold}
              name="Category"
              summary={categories[draft.category]}
            >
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
            </Fold>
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
  const [other, expand] = useState(false);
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
          <div className={"portrait pack" + p.index}>
            <img
              src={base + p.index + ".jpg"}
              alt=""
              onLoad={(e) => e.currentTarget.classList.add("loaded")}
            />
            <Favourite p={p} {...favourite} />
          </div>
          <div className="summary">
            <h2>{p.name}</h2>
            <p>Per {p.size}</p>
            {p.offers.map(
              (o, i) =>
                o && (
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
                          {o.regularPrice &&
                            ` (was ${money(o.regularPrice, i)})`}
                        </span>
                      </div>
                    </div>
                  </a>
                ),
            )}
            <button
              className="showStores"
              aria-expanded={stores}
              onClick={() => reveal(!stores)}
            >
              <Store size={18} />
              {stores ? "Hide stores" : "Show stores"}
              <ChevronDown size={18} />
            </button>
            <div className="fold" data-open={stores} inert={!stores}>
              <div>
                <div className="more">
                  <small>
                    19 Dec 2026 snapshot · Prices converted per {p.size}. Check
                    the store for current prices.
                  </small>
                  {p.note && <small>{p.note}</small>}
                  <div className="other">
                    <button
                      className="otherToggle"
                      aria-expanded={other}
                      onClick={() => expand(!other)}
                    >
                      Search other stores
                      <ChevronDown size={17} />
                    </button>
                    <div className="fold" data-open={other} inert={!other}>
                      <div>
                        <div className="links">
                          {links.map(([name, url]) => (
                            <a
                              href={url}
                              key={name}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {name}
                              <ArrowUpRight size={15} />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Panel>
  );
}
function Shelf({ items, currency, open }) {
  return (
    <section
      className={
        "shelf" +
        (items.every((p) => [4, 6].includes(p.index)) ? " lowShelf" : "")
      }
      style={{ "--count": items.length }}
    >
      <div className="rack">
        <div className="counter" />
        <div className="legend">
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
                  <img
                    loading="lazy"
                    src={base + p.index + ".jpg"}
                    alt=""
                    onLoad={(e) => e.currentTarget.classList.add("loaded")}
                  />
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
            {p.offers.map((o, i) =>
              !o ? (
                <span
                  className="price"
                  key={i}
                  title={markets[i] + " · No comparable price"}
                >
                  <span aria-hidden="true">—</span>
                  <span className="visuallyHidden">
                    {markets[i]} · No comparable price
                  </span>
                </span>
              ) : (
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
              ),
            )}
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
            <img src={base + "hop.svg"} alt="" />
            <span>PriceHop</span>
          </button>
          <div className="findGroup">
            <ProductSearch
              key={String(only)}
              query={query}
              only={only}
              find={(text) => results({ ...view, query: text }, list)}
              submit={(text) => {
                update({ query: text });
                window.scrollTo(0, 0);
              }}
              compare={open}
            />
            <button
              className="filters"
              aria-label={
                "Filters" +
                (selected(view).length
                  ? ", " + selected(view).length + " selected"
                  : "")
              }
              aria-haspopup="dialog"
              onClick={() => open("filters")}
            >
              <SlidersHorizontal size={19} />
              <span>Filters</span>
              {selected(view).length > 0 && <b>{selected(view).length}</b>}
            </button>
          </div>
          <button
            className="saved"
            aria-label="Favourites"
            title="Favourites"
            aria-pressed={only}
            onClick={() => {
              setOnly(!only);
              window.scrollTo(0, 0);
            }}
          >
            <Heart size={22} fill={only ? "currentColor" : "none"} />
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
        {selected(view).length > 0 && <Chips view={view} change={update} />}
      </header>
      <main>
        <div className="intro">
          <h1 className={only ? "listTitle" : "visuallyHidden"}>
            {only
              ? "Favourites"
              : query
                ? "Search results"
                : "Everyday essentials"}
          </h1>
          <div className="cats" role="group" aria-label="Categories">
            {categories.map((c, i) => (
              <button
                key={c}
                aria-pressed={category === i}
                onClick={() => update({ category: i })}
              >
                <CategoryIcon i={i} />
                {c}
              </button>
            ))}
          </div>
        </div>
        {Array.from({ length: Math.ceil(items.length / cols) }, (_, i) => (
          <Shelf
            key={items
              .slice(i * cols, (i + 1) * cols)
              .map((p) => p.index)
              .join("-")}
            items={items.slice(i * cols, (i + 1) * cols)}
            {...{ currency, open }}
          />
        ))}
        {!items.length && (
          <div className="empty">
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

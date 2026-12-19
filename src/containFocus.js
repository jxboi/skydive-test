export default function containFocus(e) {
  if (e.key !== "Tab") return;
  const candidates = e.currentTarget.querySelectorAll(
    "button:enabled, input:enabled, a[href], summary",
  );
  const stops = [...candidates].filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest("[inert]") &&
      el.getClientRects().length > 0,
  );
  const index = stops.indexOf(document.activeElement);
  if (index === -1 || (e.shiftKey ? index === 0 : index === stops.length - 1)) {
    e.preventDefault();
    stops[e.shiftKey ? stops.length - 1 : 0]?.focus();
  }
}

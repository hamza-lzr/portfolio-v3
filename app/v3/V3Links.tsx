"use client";

import { useEffect } from "react";

/**
 * Links the homepage text to its drawings, with one set of delegated listeners:
 * - a proof point or tool chip (.v3-key) brings its part of the plate forward: on hover, on focus,
 *   or pinned with a click or tap (aria-pressed);
 * - a role row lights its stretch of the seismograph, and a ledger row lights its tools in the schema.
 * The sketches read the data attributes set here; `v3:focus` lets a still (reduced-motion) sketch redraw.
 */
export function V3Links() {
  useEffect(() => {
    const ac = new AbortController();
    const on = <K extends keyof DocumentEventMap>(type: K, fn: (e: DocumentEventMap[K]) => void) =>
      document.addEventListener(type, fn, { signal: ac.signal });

    const plateOf = (el: Element) => el.closest<HTMLElement>("[data-plate]");
    const notify = (el: HTMLElement) => el.dispatchEvent(new CustomEvent("v3:focus"));

    const show = (key: HTMLElement | null, plate: HTMLElement) => {
      if (key) {
        plate.dataset.focus = key.dataset.key;
        plate.dataset.focusLabel = key.textContent?.trim() ?? "";
      } else {
        delete plate.dataset.focus;
        delete plate.dataset.focusLabel;
      }
      notify(plate);
    };
    /** Back to the pinned key, if any, once the pointer or focus leaves. */
    const settle = (plate: HTMLElement) => show(plate.querySelector<HTMLElement>('.v3-key[aria-pressed="true"]'), plate);

    const keyOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>(".v3-key") : null);

    on("pointerover", e => {
      const key = keyOf(e.target);
      if (key && e.pointerType === "mouse") show(key, plateOf(key)!);
      const row = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-role], [data-row]") : null;
      if (row) light(row, true);
    });
    on("pointerout", e => {
      const key = keyOf(e.target);
      if (key && e.pointerType === "mouse" && !key.contains(e.relatedTarget as Node | null)) settle(plateOf(key)!);
      const row = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-role], [data-row]") : null;
      if (row && !row.contains(e.relatedTarget as Node | null)) light(row, false);
    });
    on("focusin", e => {
      const key = keyOf(e.target);
      if (key) show(key, plateOf(key)!);
      const row = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-role]") : null;
      if (row) light(row, true);
    });
    on("focusout", e => {
      const key = keyOf(e.target);
      if (key) settle(plateOf(key)!);
      const row = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-role]") : null;
      if (row) light(row, false);
    });
    on("click", e => {
      const key = keyOf(e.target);
      if (!key) return;
      const plate = plateOf(key)!, was = key.getAttribute("aria-pressed") === "true";
      plate.querySelectorAll(".v3-key").forEach(k => k.setAttribute("aria-pressed", "false"));
      key.setAttribute("aria-pressed", String(!was));
      settle(plate);
    });

    /** A role row sets the seismograph's lit role; a ledger row sets the schema's lit tool row. */
    function light(row: HTMLElement, on: boolean) {
      const section = row.closest<HTMLElement>("section");
      if (!section) return;
      const name = row.dataset.role !== undefined ? "role" : "row";
      const value = row.dataset[name]!;
      if (on) section.dataset[name] = value;
      else if (section.dataset[name] === value) delete section.dataset[name];
      notify(section);
    }

    return () => ac.abort();
  }, []);

  return null;
}

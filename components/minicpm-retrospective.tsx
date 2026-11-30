"use client";

import { useEffect, useRef } from "react";
import "./minicpm-retrospective.css";

export function MiniCPMRetrospective({ html }: { html: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const content = root.current;
    const viewer = content?.querySelector<HTMLDialogElement>("#chart-viewer");
    const title = viewer?.querySelector("#chart-viewer-title");
    const frame = viewer?.querySelector(".chart-viewer-image");
    const sizeButton = viewer?.querySelector("#chart-viewer-size");
    const closeButton = viewer?.querySelector("#chart-viewer-close");
    if (!content || !viewer || typeof viewer.showModal !== "function" ||
        !title || !frame || !sizeButton || !closeButton) return;

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let opener: HTMLAnchorElement | undefined;

    for (const link of content.querySelectorAll<HTMLAnchorElement>("a[data-chart-title]")) {
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        opener = link;
        title.textContent = link.dataset.chartTitle ?? "";
        const image = new Image();
        image.src = link.href;
        image.alt = link.querySelector("img")?.alt ?? "";
        frame.replaceChildren(image);
        frame.classList.remove("is-original");
        sizeButton.textContent = "查看原尺寸";
        viewer.showModal();
        frame.scrollTo(0, 0);
      }, options);
    }

    sizeButton.addEventListener("click", () => {
      const original = frame.classList.toggle("is-original");
      sizeButton.textContent = original ? "适合窗口" : "查看原尺寸";
      frame.scrollTo(0, 0);
    }, options);
    closeButton.addEventListener("click", () => viewer.close(), options);
    viewer.addEventListener("click", (event) => {
      if (event.target === viewer) viewer.close();
    }, options);
    viewer.addEventListener("close", () => {
      frame.replaceChildren();
      opener?.focus({ preventScroll: true });
    }, options);

    return () => listeners.abort();
  }, [html]);

  // This HTML is the reviewed article body from the repository's content directory.
  return <div ref={root} className="minicpm-retrospective" dangerouslySetInnerHTML={{ __html: html }} />;
}

import { useEffect } from "react";

const SITE_NAME = import.meta.env.VITE_SITE_NAME || "ShopVerse Bangladesh";
const DEFAULT_DESC =
  "ShopVerse Bangladesh — Curated footwear, leather bags, electronics, apparel, and home essentials with nationwide delivery across all 64 districts.";

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export default function PageMeta({ title, description }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    const metaDesc = description || DEFAULT_DESC;

    document.title = fullTitle;
    upsertMeta('meta[name="description"]', "name", "description", metaDesc);
    upsertMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    upsertMeta('meta[property="og:description"]', "property", "og:description", metaDesc);
  }, [title, description]);

  return null;
}

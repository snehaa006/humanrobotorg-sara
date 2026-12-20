import { useEffect } from "react"
import { useLocation } from "react-router"
import { site } from "@/data/site"

function setMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Per-route document title, description, canonical URL and Open Graph tags. */
export function usePageMeta(title: string | undefined, description: string = site.description) {
  const { pathname } = useLocation()

  useEffect(() => {
    const full = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline.replace(/\.$/, "")}`
    document.title = full
    setMeta('meta[name="description"]', "name", "description", description)
    setMeta('meta[property="og:title"]', "property", "og:title", full)
    setMeta('meta[property="og:description"]', "property", "og:description", description)
    setMeta('meta[property="og:url"]', "property", "og:url", site.url + pathname)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement("link")
      canonical.rel = "canonical"
      document.head.appendChild(canonical)
    }
    canonical.href = site.url + pathname
  }, [title, description, pathname])
}

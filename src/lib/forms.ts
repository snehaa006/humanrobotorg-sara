import { site } from "@/data/site"

export type FormKind = "contact" | "report"

export type SubmitResult = { via: "endpoint" | "email" }

const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined

/**
 * Sends a form. With VITE_FORM_ENDPOINT set (Formspree, Basin, a serverless
 * function…), the fields are POSTed there as JSON. Without one, the visitor's
 * email app opens with the message already written, so nothing is lost on a
 * static deploy.
 *
 * `website` is a honeypot: people never see it, bots fill it in.
 */
export async function submitForm(
  kind: FormKind,
  fields: Record<string, string | undefined>,
): Promise<SubmitResult> {
  const { website, ...data } = fields
  if (website) return { via: endpoint ? "endpoint" : "email" }

  if (endpoint) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ form: kind, ...data }),
    })
    if (!res.ok) throw new Error(`The form service answered ${res.status}.`)
    return { via: "endpoint" }
  }

  const subject = kind === "report" ? "Social Robots Landscape report — access request" : `Message from ${data.name ?? "the website"}`
  const body = Object.entries(data)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`)
    .join("\n\n")
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return { via: "email" }
}

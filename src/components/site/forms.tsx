import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Loader2 } from "lucide-react"
import { useId, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { site } from "@/data/site"
import { type FormKind, submitForm } from "@/lib/forms"
import { cn } from "@/lib/utils"

const fieldClass =
  "h-12 rounded-xl border-hairline bg-white px-4 text-[17px] shadow-none placeholder:text-ink-3 focus-visible:border-robot-mid focus-visible:ring-robot-mid/20 md:text-[17px]"

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-[15px] font-medium text-ink">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** Hidden from people, irresistible to bots. */
function Honeypot({ register }: { register: ReturnType<typeof useForm>["register"] }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </label>
    </div>
  )
}

function Done({ title, text, onReset }: { title: string; text: string; onReset: () => void }) {
  return (
    <div role="status" className="flex flex-col items-start gap-3 rounded-card bg-mist p-7">
      <CheckCircle2 className="size-7 text-robot-mid" />
      <p className="text-subtitle">{title}</p>
      <p className="text-ink-2">{text}</p>
      <button type="button" onClick={onReset} className="text-[15px] text-robot hover:underline">
        Send another
      </button>
    </div>
  )
}

function useSubmit(kind: FormKind) {
  const [state, setState] = useState<"idle" | "sent" | "drafted">("idle")
  const send = async (values: Record<string, string | undefined>) => {
    try {
      const { via } = await submitForm(kind, values)
      setState(via === "email" ? "drafted" : "sent")
      if (via === "endpoint") toast.success(kind === "report" ? "You’re on the list" : "Message sent")
    } catch (err) {
      toast.error("That didn’t go through", {
        description: `${err instanceof Error ? err.message : "The form service didn’t respond."} Write to ${site.email} instead.`,
      })
    }
  }
  return { state, setState, send }
}

const reportSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email: z.email("Enter an email address like name@company.com."),
  website: z.string().optional(),
})

export function ReportSignupForm({ className }: { className?: string }) {
  const id = useId()
  const { state, setState, send } = useSubmit("report")
  const form = useForm<z.infer<typeof reportSchema>>({ resolver: zodResolver(reportSchema) })
  const { errors, isSubmitting } = form.formState

  if (state !== "idle")
    return (
      <Done
        title={state === "sent" ? "You’re on the list." : "Your email is ready to send."}
        text={
          state === "sent"
            ? "We’ll send the full report to your inbox when it’s released."
            : `Your email app opened with the request written. Send it and we’ll reply from ${site.email}.`
        }
        onReset={() => {
          form.reset()
          setState("idle")
        }}
      />
    )

  return (
    <form noValidate onSubmit={form.handleSubmit(send)} className={cn("relative grid gap-5", className)}>
      <Field id={`${id}-name`} label="Name" error={errors.name?.message}>
        <Input
          id={`${id}-name`}
          autoComplete="name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
          className={fieldClass}
          {...form.register("name")}
        />
      </Field>
      <Field id={`${id}-email`} label="Work email" error={errors.email?.message}>
        <Input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${id}-email-error` : undefined}
          className={fieldClass}
          {...form.register("email")}
        />
      </Field>
      <Honeypot register={form.register as never} />
      <Button type="submit" variant="ink" size="pill-lg" disabled={isSubmitting} className="mt-1 justify-self-start">
        {isSubmitting && <Loader2 className="animate-spin" />}
        Get the report
      </Button>
    </form>
  )
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email: z.email("Enter an email address like name@company.com."),
  organization: z.string().optional(),
  message: z.string().trim().min(10, "Add a line or two so we know how to help."),
  website: z.string().optional(),
})

export function ContactForm({ className }: { className?: string }) {
  const id = useId()
  const { state, setState, send } = useSubmit("contact")
  const form = useForm<z.infer<typeof contactSchema>>({ resolver: zodResolver(contactSchema) })
  const { errors, isSubmitting } = form.formState

  if (state !== "idle")
    return (
      <Done
        title={state === "sent" ? "Message sent." : "Your email is ready to send."}
        text={
          state === "sent"
            ? `Thanks for writing. We’ll reply from ${site.email}.`
            : `Your email app opened with your message written. Send it and we’ll reply from ${site.email}.`
        }
        onReset={() => {
          form.reset()
          setState("idle")
        }}
      />
    )

  return (
    <form noValidate onSubmit={form.handleSubmit(send)} className={cn("relative grid gap-5", className)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Name" error={errors.name?.message}>
          <Input
            id={`${id}-name`}
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            className={fieldClass}
            {...form.register("name")}
          />
        </Field>
        <Field id={`${id}-email`} label="Email" error={errors.email?.message}>
          <Input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
            className={fieldClass}
            {...form.register("email")}
          />
        </Field>
      </div>
      <Field id={`${id}-org`} label="Organization (optional)">
        <Input id={`${id}-org`} autoComplete="organization" className={fieldClass} {...form.register("organization")} />
      </Field>
      <Field
        id={`${id}-message`}
        label="How can we help?"
        error={errors.message?.message}
        hint="A few lines about what brought you here is plenty."
      >
        <Textarea
          id={`${id}-message`}
          rows={5}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id}-message-error` : `${id}-message-hint`}
          className={cn(fieldClass, "h-auto min-h-36 py-3")}
          {...form.register("message")}
        />
      </Field>
      <Honeypot register={form.register as never} />
      <Button type="submit" variant="human" size="pill-lg" disabled={isSubmitting} className="mt-1 justify-self-start">
        {isSubmitting && <Loader2 className="animate-spin" />}
        Send message
      </Button>
    </form>
  )
}

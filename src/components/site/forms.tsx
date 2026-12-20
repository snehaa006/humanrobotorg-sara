import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useId, useState, type ReactNode } from "react"
import { useForm, type UseFormRegister } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { EASE } from "@/components/site/motion"
import { site } from "@/data/site"
import { type FormKind, submitForm } from "@/lib/forms"
import { cn } from "@/lib/utils"

function Field({
  id,
  label,
  optional,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  optional?: boolean
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
        {optional ? <span className="font-normal text-ink-2"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="m-0 mb-2 text-[13px] leading-[1.45] text-ink-2">
          {hint}
        </p>
      ) : null}
      {children}
      <AnimatePresence>
        {error ? (
          <motion.p
            id={`${id}-error`}
            role="alert"
            className="m-0 mt-1.5 text-[13px] text-coral-text"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** Hidden from people, irresistible to bots. */
function Honeypot({ register }: { register: UseFormRegister<{ website?: string }> }) {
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
    <motion.div
      role="status"
      className="flex flex-col items-start gap-3 rounded-soft border border-rule-strong bg-white p-7"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <motion.span
        className="flex h-10 w-10 items-center justify-center rounded-full bg-teal text-white"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.15 }}
      >
        <Check className="size-5" />
      </motion.span>
      <p className="m-0 text-[20px] font-semibold">{title}</p>
      <p className="m-0 text-[15px] leading-[1.55] text-ink-2">{text}</p>
      <button type="button" onClick={onReset} className="link text-[14px]">
        Send another
      </button>
    </motion.div>
  )
}

function useSubmit(kind: FormKind) {
  const [state, setState] = useState<"idle" | "sent" | "drafted">("idle")
  const send = async (values: Record<string, string | undefined>) => {
    try {
      const { via } = await submitForm(kind, values)
      setState(via === "email" ? "drafted" : "sent")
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
    <form noValidate onSubmit={form.handleSubmit(send)} className={cn("relative flex flex-col gap-4", className)}>
      <Field id={`${id}-name`} label="Name" error={errors.name?.message}>
        <input
          id={`${id}-name`}
          autoComplete="name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
          className="field"
          {...form.register("name")}
        />
      </Field>
      <Field id={`${id}-email`} label="Email" error={errors.email?.message}>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${id}-email-error` : undefined}
          className="field"
          {...form.register("email")}
        />
      </Field>
      <Honeypot register={form.register as never} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={isSubmitting} className="pill-coral">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Sign up for full access
        </button>
      </div>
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
    <form noValidate onSubmit={form.handleSubmit(send)} className={cn("relative flex flex-col gap-4", className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Name" error={errors.name?.message}>
          <input
            id={`${id}-name`}
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            className="field"
            {...form.register("name")}
          />
        </Field>
        <Field id={`${id}-email`} label="Email" error={errors.email?.message}>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
            className="field"
            {...form.register("email")}
          />
        </Field>
      </div>
      <Field id={`${id}-org`} label="Organization" optional>
        <input id={`${id}-org`} autoComplete="organization" className="field" {...form.register("organization")} />
      </Field>
      <Field
        id={`${id}-message`}
        label="How can we help?"
        error={errors.message?.message}
        hint="Robotics team, researcher, investor, press or simply curious: a question or a few lines about what brought you here is plenty."
      >
        <textarea
          id={`${id}-message`}
          rows={6}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id}-message-error` : `${id}-message-hint`}
          className="field min-h-[160px] resize-y"
          {...form.register("message")}
        />
      </Field>
      <Honeypot register={form.register as never} />
      <div>
        <button type="submit" disabled={isSubmitting} className="pill-coral">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
          Send message
        </button>
      </div>
    </form>
  )
}

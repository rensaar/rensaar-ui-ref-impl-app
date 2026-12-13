"use client";

import { useActionState, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Field,
  Icon,
  Input,
  Textarea,
  Toast,
} from "@rensaar/ui";
import { Send } from "lucide-react";
import { sendReminder, type ReminderState } from "@/app/(app)/invoices/actions";

const idle: ReminderState = { status: "idle" };

/**
 * The dialog flow: a form in a Dialog, posted to a Server Action with
 * useActionState. Errors come back per field; on success the dialog closes
 * and a toast confirms. The button is disabled while it sends.
 */
export function ReminderDialog({ id, client }: { id: string; client: string }) {
  const [open, setOpen] = useState(false);
  // React to the result where it arrives, in the action, not in an effect.
  const [state, formAction, pending] = useActionState(
    async (previous: ReminderState, form: FormData) => {
      const next = await sendReminder(previous, form);
      if (next.status === "sent") setOpen(false);
      return next;
    },
    idle,
  );

  const errors = state.status === "error" ? state.errors : {};
  const fields =
    state.status === "error" ? state.fields : { email: "", message: "" };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <Icon icon={Send} size="button" />
            Send reminder
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>
            Remind {client} about {id}
          </DialogTitle>
          <DialogDescription>
            The client receives a copy of the invoice by email, with your
            message.
          </DialogDescription>
          <form action={formAction} className="grid gap-4" noValidate>
            <input type="hidden" name="id" value={id} />
            {errors.form ? (
              <Alert
                tone="error"
                title="The reminder was not sent."
                role="alert"
              >
                {errors.form}
              </Alert>
            ) : null}
            <Field label="Send to" required error={errors.email}>
              <Input
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={fields.email}
                placeholder="accounts@example.com"
              />
            </Field>
            <Field
              label="Message"
              required
              error={errors.message}
              help="Say what is due and by when."
            >
              <Textarea name="message" rows={4} defaultValue={fields.message} />
            </Field>
            <DialogActions>
              <DialogClose asChild>
                <Button type="button">Cancel</Button>
              </DialogClose>
              <Button type="submit" variant="primary" disabled={pending}>
                {pending ? "Sending…" : "Send reminder"}
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
      {state.status === "sent" ? (
        <Toast key={state.at} tone="success" defaultOpen>
          The reminder has been sent to {state.to}.
        </Toast>
      ) : null}
    </>
  );
}

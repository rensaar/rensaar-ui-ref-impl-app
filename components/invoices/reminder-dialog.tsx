"use client";

import { useActionState, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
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
import { fill, messages } from "@/lib/messages";

const text = messages.reminder;

const idle: ReminderState = { status: "idle" };

/**
 * The dialog flow: a form in a Dialog, posted to a Server Action with
 * useActionState. Errors come back per field; on success the dialog closes
 * and a toast confirms. The button shows that it is sending and ignores
 * further presses.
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
            <Icon icon={Send} />
            {text.send}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{fill(text.title, { client, id })}</DialogTitle>
            <DialogDescription>{text.detail}</DialogDescription>
          </DialogHeader>
          <form action={formAction} noValidate>
            <DialogBody>
              <input type="hidden" name="id" value={id} />
              {errors.form ? (
                <Alert tone="danger" title={text.notSent} role="alert">
                  {errors.form}
                </Alert>
              ) : null}
              <Field label={text.email} required error={errors.email}>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={fields.email}
                  placeholder={text.emailExample}
                />
              </Field>
              <Field
                label={text.message}
                required
                error={errors.message}
                help={text.messageHelp}
              >
                <Textarea
                  name="message"
                  rows={4}
                  defaultValue={fields.message}
                />
              </Field>
            </DialogBody>
            <DialogActions>
              <DialogClose asChild>
                <Button type="button">{text.cancel}</Button>
              </DialogClose>
              <Button type="submit" variant="primary" loading={pending}>
                {text.send}
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
      {state.status === "sent" ? (
        <Toast key={state.at} tone="success" defaultOpen description={state.to}>
          {text.sent}
        </Toast>
      ) : null}
    </>
  );
}

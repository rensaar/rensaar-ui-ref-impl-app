"use client";

import { useActionState, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  DateRangePicker,
  DropZone,
  Field,
  FileItem,
  FileList,
  Input,
  MultiCombobox,
  NumberInput,
  Radio,
  RadioGroup,
  Segment,
  SegmentedControl,
  Select,
  Stepper,
  Switch,
  Textarea,
} from "@rensaar/ui";
import {
  createInvoice,
  type CreateInvoiceState,
} from "@/app/(app)/invoices/actions";
import type { NewInvoiceField } from "@/lib/validation/invoice";

const STEPS = [
  { label: "Client and work", hint: "Who and what" },
  { label: "Amount and tax", hint: "How much" },
  { label: "Dates and delivery", hint: "When and to whom" },
] as const;

/** Which step holds each field, so a server error can open the right step. */
const STEP_OF: Record<NewInvoiceField | "form", number> = {
  client: 0,
  project: 0,
  description: 0,
  amount: 1,
  gstRate: 1,
  supply: 1,
  reverseCharge: 1,
  billing: 2,
  due: 2,
  periodStart: 2,
  periodEnd: 2,
  notify: 2,
  attachments: 2,
  emailCopy: 2,
  form: 0,
};

const NOTIFY = [
  { value: "accounts", label: "Accounts team" },
  { value: "pm", label: "Project manager" },
  { value: "director", label: "Director" },
  { value: "client-finance", label: "Client finance" },
];

const iso = (d: Date) =>
  `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const one = (v: string | string[] | undefined) =>
  typeof v === "string" ? v : undefined;

const empty: CreateInvoiceState = { errors: {}, fields: {} };

/**
 * Every field type the library has, in one form posted to a Server Action.
 * The server validates everything (Zod for shape, the domain for rules) and
 * sends errors back by field. The steps are sections of one <form>, so
 * nothing is lost moving between them.
 */
export function NewInvoiceForm({ clients }: { clients: string[] }) {
  const [step, setStep] = useState(0);
  const [state, formAction, pending] = useActionState(
    async (previous: CreateInvoiceState, form: FormData) => {
      const next = await createInvoice(previous, form);
      // Open the step holding the first error.
      const first = Object.keys(next.errors)[0] as
        NewInvoiceField | "form" | undefined;
      if (first) setStep(STEP_OF[first]);
      return next;
    },
    empty,
  );
  const f = state.fields;
  const e = state.errors;

  // Controlled fields: their values live in React state, which a failed
  // submit keeps (React resets only the uncontrolled inputs, to the
  // defaultValues below), and reach the form through hidden inputs.
  // TODO(finding 3): pass `name` to the library components instead.
  const [client, setClient] = useState<string | null>(null);
  const [notify, setNotify] = useState<string[]>([]);
  const [due, setDue] = useState<Date | null>(null);
  const [period, setPeriod] = useState<{ from?: Date; to?: Date } | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  const count = Object.keys(e).length;

  return (
    <form action={formAction} noValidate className="grid max-w-tablet gap-6">
      <Stepper
        aria-label="New invoice"
        steps={STEPS}
        current={step}
        onStepSelect={setStep}
      />

      {count > 0 ? (
        <Alert tone="error" title="Check the invoice." role="alert">
          {e.form ??
            `${String(count)} ${count === 1 ? "field needs" : "fields need"} a change.`}
        </Alert>
      ) : null}

      <fieldset hidden={step !== 0} className="m-0 grid gap-4 border-0 p-0">
        <legend className="sr-only">{STEPS[0].label}</legend>
        <Field
          label="Client"
          required
          error={e.client}
          help="Start typing to find a client."
        >
          <Combobox
            options={clients.map((c) => ({ value: c, label: c }))}
            value={client}
            onValueChange={setClient}
          />
        </Field>
        <input type="hidden" name="client" value={client ?? ""} />
        <Field label="Project" required error={e.project}>
          <Input
            name="project"
            defaultValue={one(f.project)}
            autoComplete="off"
          />
        </Field>
        <Field
          label="Description"
          error={e.description}
          help="Shown on the invoice under the project."
        >
          <Textarea
            name="description"
            rows={3}
            defaultValue={one(f.description)}
          />
        </Field>
      </fieldset>

      <fieldset hidden={step !== 1} className="m-0 grid gap-4 border-0 p-0">
        <legend className="sr-only">{STEPS[1].label}</legend>
        <Field label="Amount before tax" required error={e.amount}>
          <NumberInput
            name="amount"
            unit="₹"
            unitPosition="start"
            min={0}
            fractionDigits={2}
            defaultValue={
              one(f.amount)
                ? Number(one(f.amount)!.replace(/[₹,\s]/g, "")) || null
                : null
            }
          />
        </Field>
        <Field label="GST rate" required error={e.gstRate}>
          <Select name="gstRate" defaultValue={one(f.gstRate) ?? "18"}>
            <option value="0">0%</option>
            <option value="5">5%</option>
            <option value="12">12%</option>
            <option value="18">18%</option>
          </Select>
        </Field>
        <RadioGroup
          label="Type of supply"
          name="supply"
          defaultValue={one(f.supply) ?? "intra"}
          error={e.supply}
          help="Within the state: CGST and SGST. Between states: IGST."
        >
          <Radio value="intra">Within the state</Radio>
          <Radio value="inter">Between states</Radio>
        </RadioGroup>
        <Checkbox
          name="reverseCharge"
          defaultChecked={f.reverseCharge === "on"}
        >
          Tax payable on reverse charge
        </Checkbox>
      </fieldset>

      <fieldset hidden={step !== 2} className="m-0 grid gap-4 border-0 p-0">
        <legend className="sr-only">{STEPS[2].label}</legend>
        <SegmentedControl
          label="Billing"
          name="billing"
          defaultValue={one(f.billing) ?? "milestone"}
          error={e.billing}
        >
          <Segment value="milestone">Milestone</Segment>
          <Segment value="monthly">Monthly</Segment>
          <Segment value="one-off">One-off</Segment>
        </SegmentedControl>
        <Field label="Due date" required error={e.due}>
          <DatePicker value={due} onValueChange={setDue} />
        </Field>
        <input type="hidden" name="due" value={due ? iso(due) : ""} />
        <Field
          label="Service period"
          required
          error={e.periodStart ?? e.periodEnd}
        >
          <DateRangePicker
            value={period?.from ? { from: period.from, to: period.to } : null}
            onValueChange={(r) => setPeriod(r ?? null)}
          />
        </Field>
        <input
          type="hidden"
          name="periodStart"
          value={period?.from ? iso(period.from) : ""}
        />
        <input
          type="hidden"
          name="periodEnd"
          value={period?.to ? iso(period.to) : ""}
        />
        <Field label="Also notify" error={e.notify} help="Up to four people.">
          <MultiCombobox
            options={NOTIFY}
            values={notify}
            onValuesChange={setNotify}
          />
        </Field>
        {notify.map((n) => (
          <input key={n} type="hidden" name="notify" value={n} />
        ))}
        <div className="grid gap-2">
          <DropZone
            title="Attach supporting files"
            hint="PDF or images, up to 10 files. (A demo: only their names are kept.)"
            accept="application/pdf,image/*"
            multiple
            onFiles={(added) =>
              setFiles((now) => [...now, ...added].slice(0, 10))
            }
          />
          {files.length ? (
            <FileList aria-label="Attached files">
              {files.map((file, i) => (
                <FileItem
                  key={`${file.name}-${String(i)}`}
                  name={file.name}
                  size={file.size}
                  status="done"
                  action={
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        setFiles((now) => now.filter((_, j) => j !== i))
                      }
                    >
                      Remove
                    </Button>
                  }
                />
              ))}
            </FileList>
          ) : null}
          {files.map((file, i) => (
            <input
              key={`${file.name}-${String(i)}`}
              type="hidden"
              name="attachments"
              value={file.name}
            />
          ))}
        </div>
        <Switch name="emailCopy" defaultChecked={f.emailCopy === "on"}>
          Email me a copy
        </Switch>
      </fieldset>

      {/* Phones: full-width buttons, the primary on top. */}
      <div className="flex flex-col-reverse gap-2 tablet:flex-row *:w-full tablet:*:w-auto">
        {step > 0 ? (
          <Button type="button" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        ) : null}
        {step < STEPS.length - 1 ? (
          // Distinct keys: if React reused this <button> for "Save draft",
          // its type would turn to "submit" during the click and submit the
          // form from the "Next" press.
          <Button
            key="next"
            type="button"
            variant="primary"
            onClick={() => setStep(step + 1)}
          >
            Next
          </Button>
        ) : (
          <Button
            key="submit"
            type="submit"
            variant="primary"
            disabled={pending}
          >
            {pending ? "Saving…" : "Save draft"}
          </Button>
        )}
      </div>
    </form>
  );
}

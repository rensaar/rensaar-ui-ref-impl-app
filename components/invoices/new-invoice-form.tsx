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
  Icon,
  Input,
  MultiSelect,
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
import { X } from "lucide-react";
import {
  createInvoice,
  type CreateInvoiceState,
} from "@/app/(app)/invoices/actions";
import { fill, messages, plural } from "@/lib/messages";
import type { NewInvoiceField } from "@/lib/validation/invoice";

const text = messages.newInvoice;

const STEPS = [
  { label: text.steps.client, hint: text.steps.clientHint },
  { label: text.steps.amount, hint: text.steps.amountHint },
  { label: text.steps.delivery, hint: text.steps.deliveryHint },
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

const GST_RATES = ["0", "5", "12", "18"] as const;

const NOTIFY = [
  { value: "accounts", label: text.notifyAccounts },
  { value: "pm", label: text.notifyProjectManager },
  { value: "director", label: text.notifyDirector },
  { value: "client-finance", label: text.notifyClientFinance },
];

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
  // defaultValues below). With `name`, each library component adds its own
  // hidden input: the option value, or the date as YYYY-MM-DD.
  const [client, setClient] = useState<string | null>(null);
  const [notify, setNotify] = useState<string[]>([]);
  const [due, setDue] = useState<Date | null>(null);
  const [period, setPeriod] = useState<{ from?: Date; to?: Date } | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  const count = Object.keys(e).length;

  return (
    <form action={formAction} noValidate className="grid max-w-tablet gap-6">
      <Stepper
        aria-label={messages.nav.newInvoice}
        steps={STEPS}
        current={step}
        onStepSelect={setStep}
      />

      {count > 0 ? (
        <Alert tone="danger" title={text.check} role="alert">
          {e.form ?? plural(text.fieldsToChange, count)}
        </Alert>
      ) : null}

      <fieldset hidden={step !== 0} className="m-0 grid gap-4 border-0 p-0">
        <legend className="sr-only">{STEPS[0].label}</legend>
        <Field
          label={text.client}
          required
          error={e.client}
          help={text.clientHelp}
        >
          <Combobox
            name="client"
            options={clients.map((c) => ({ value: c, label: c }))}
            value={client}
            onValueChange={setClient}
          />
        </Field>
        <Field label={text.project} required error={e.project}>
          <Input
            name="project"
            defaultValue={one(f.project)}
            autoComplete="off"
          />
        </Field>
        <Field
          label={text.description}
          error={e.description}
          help={text.descriptionHelp}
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
        <Field label={text.amount} required error={e.amount}>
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
        <Field label={text.gstRate} required error={e.gstRate}>
          <Select name="gstRate" defaultValue={one(f.gstRate) ?? "18"}>
            {GST_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {fill(text.percent, { rate })}
              </option>
            ))}
          </Select>
        </Field>
        <RadioGroup
          label={text.supply}
          name="supply"
          defaultValue={one(f.supply) ?? "intra"}
          error={e.supply}
          help={text.supplyHelp}
        >
          <Radio value="intra">{text.supplyIntra}</Radio>
          <Radio value="inter">{text.supplyInter}</Radio>
        </RadioGroup>
        <Checkbox
          name="reverseCharge"
          defaultChecked={f.reverseCharge === "on"}
        >
          {text.reverseCharge}
        </Checkbox>
      </fieldset>

      <fieldset hidden={step !== 2} className="m-0 grid gap-4 border-0 p-0">
        <legend className="sr-only">{STEPS[2].label}</legend>
        <SegmentedControl
          label={text.billing}
          name="billing"
          defaultValue={one(f.billing) ?? "milestone"}
          error={e.billing}
        >
          <Segment value="milestone">{text.billingMilestone}</Segment>
          <Segment value="monthly">{text.billingMonthly}</Segment>
          <Segment value="one-off">{text.billingOneOff}</Segment>
        </SegmentedControl>
        <Field label={text.due} required error={e.due}>
          <DatePicker name="due" value={due} onValueChange={setDue} />
        </Field>
        <Field
          label={text.period}
          required
          error={e.periodStart ?? e.periodEnd}
        >
          <DateRangePicker
            startName="periodStart"
            endName="periodEnd"
            value={period?.from ? { from: period.from, to: period.to } : null}
            onValueChange={(r) => setPeriod(r ?? null)}
          />
        </Field>
        <Field label={text.notify} error={e.notify} help={text.notifyHelp}>
          <MultiSelect
            name="notify"
            options={NOTIFY}
            values={notify}
            onValuesChange={setNotify}
          />
        </Field>
        <div className="grid gap-2">
          <DropZone
            buttonLabel={text.attach}
            hint={text.attachHint}
            accept="application/pdf,image/*"
            multiple
            onFiles={(added) =>
              setFiles((now) => [...now, ...added].slice(0, 10))
            }
          />
          {files.length ? (
            <FileList aria-label={text.attached}>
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
                      size="sm"
                      iconOnly
                      aria-label={fill(text.removeFile, { file: file.name })}
                      onClick={() =>
                        setFiles((now) => now.filter((_, j) => j !== i))
                      }
                    >
                      <Icon icon={X} />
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
          {text.emailCopy}
        </Switch>
      </fieldset>

      {/* Phones: full-width buttons, the primary on top. */}
      <div className="flex flex-col-reverse gap-2 tablet:flex-row *:w-full tablet:*:w-auto">
        {step > 0 ? (
          <Button type="button" onClick={() => setStep(step - 1)}>
            {text.back}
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
            {text.next}
          </Button>
        ) : (
          <Button
            key="submit"
            type="submit"
            variant="primary"
            loading={pending}
          >
            {text.save}
          </Button>
        )}
      </div>
    </form>
  );
}

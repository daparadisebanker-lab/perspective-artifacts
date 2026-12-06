"use client";

import { useActionState, useId } from "react";

import { joinWaitlist } from "@/app/actions/waitlist";
import type { WaitlistField, WaitlistState } from "@/lib/waitlist";

import { LENS_OPTIONS, PRACTICE_OPTIONS } from "./content";

const INITIAL: WaitlistState = { status: "idle" };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, INITIAL);
  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" ? state.values : {};
  // Remount the fields after each answer so they show what was sent back.
  const attempt = state.status === "invalid" ? JSON.stringify(values) : state.status;

  return (
    <form action={action} noValidate className="flex flex-col gap-8" key={attempt}>
      <div className="grid gap-8 md:grid-cols-3">
        <TextField name="name" label="Name" autoComplete="name" errors={errors} values={values} />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          errors={errors}
          values={values}
        />
        <TextField
          name="city"
          label="City"
          autoComplete="address-level2"
          errors={errors}
          values={values}
        />
      </div>

      <Choice
        name="practices"
        legend="How many serious practices do you run?"
        options={PRACTICE_OPTIONS}
        errors={errors}
        values={values}
      />
      <Choice
        name="lens"
        legend="Which lens would you choose?"
        options={LENS_OPTIONS}
        errors={errors}
        values={values}
      />

      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-base leading-relaxed">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={values.consent === "on"}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            className="accent-ink mt-1.5 h-4 w-4 shrink-0"
          />
          <span>Write to me about the founding cohort. My details are used for nothing else.</span>
        </label>
        <FieldError id="consent-error" message={errors.consent} />
      </div>

      <div className="flex flex-col items-start gap-4">
        <button
          type="submit"
          disabled={pending}
          className="bg-ink text-ivory px-6 py-3.5 text-base font-medium disabled:opacity-60"
        >
          {pending ? "Sending…" : "Join the founding waitlist"}
        </button>
        <p role="status" aria-live="polite" className="text-ink-soft text-base">
          {state.status === "closed"
            ? "The founding waitlist is not open yet. Nothing you entered was kept."
            : null}
        </p>
      </div>
    </form>
  );
}

interface FieldProps {
  name: WaitlistField;
  errors: Partial<Record<WaitlistField, string>>;
  values: Partial<Record<WaitlistField, string>>;
}

function TextField({
  name,
  label,
  type = "text",
  autoComplete,
  errors,
  values,
}: FieldProps & { label: string; type?: string; autoComplete: string }) {
  const id = useId();
  const error = errors[name];
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label text-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        defaultValue={values[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="border-ink placeholder:text-muted border-0 border-b bg-transparent py-2 text-lg focus:outline-none focus-visible:border-b-2"
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function Choice({
  name,
  legend,
  options,
  errors,
  values,
}: FieldProps & { legend: string; options: readonly { value: string; label: string }[] }) {
  const error = errors[name];
  const errorId = `${name}-error`;
  return (
    <fieldset
      className="flex flex-col gap-3"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="font-display mb-3 text-2xl">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {options.map((option) => (
          <label
            key={option.value}
            className="border-stone has-[:checked]:border-ink has-[:checked]:bg-ivory has-[:focus-visible]:outline-ink flex cursor-pointer items-center gap-3 border px-4 py-3 text-base has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={values[name] === option.value}
              className="accent-ink h-4 w-4"
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="text-oxblood text-sm">
      {message}
    </p>
  );
}

"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string };
export function Field({ label, hint, error, id, ...props }: FieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const description = [props["aria-describedby"], hint ? `${fieldId}-hint` : undefined, error ? `${fieldId}-error` : undefined].filter(Boolean).join(" ") || undefined;
  return <div className="field"><label htmlFor={fieldId}>{label}</label><input {...props} id={fieldId} aria-describedby={description} aria-invalid={error ? true : props["aria-invalid"]} />{hint && <small id={`${fieldId}-hint`}>{hint}</small>}{error && <p id={`${fieldId}-error`} className="field-error">{error}</p>}</div>;
}
export function TextArea({ label, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return <div className="field"><label htmlFor={fieldId}>{label}</label><textarea rows={4} {...props} id={fieldId} /></div>;
}
export function Notice({ children }: { children: ReactNode }) {
  return <div className="demo-notice">{children}</div>;
}

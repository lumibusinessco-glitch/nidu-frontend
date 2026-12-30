"use client";

import { useId, useRef, type ReactNode } from "react";

type InfoDialogProps = {
  label: string;
  title: string;
  description: string;
  closeLabel: string;
  backLabel: string;
  className?: string;
  children?: ReactNode;
};

export function InfoDialog({
  label,
  title,
  description,
  closeLabel,
  backLabel,
  className = "button",
  children,
}: InfoDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef("");
  const id = useId();

  function openDialog() {
    previousOverflow.current = document.body.style.overflow;
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    close.current?.focus();
  }

  function onClose() {
    document.body.style.overflow = previousOverflow.current;
    trigger.current?.focus();
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={className}
        onClick={openDialog}
        aria-haspopup="dialog"
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        className="info-dialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onClose={onClose}
      >
        <button
          ref={close}
          type="button"
          className="dialog-close"
          aria-label={closeLabel}
          onClick={() => dialog.current?.close()}
        >
          <span aria-hidden="true">×</span>
        </button>
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-description`}>{description}</p>
        {children}
        <button
          type="button"
          className="button dialog-back"
          onClick={() => dialog.current?.close()}
        >
          {backLabel}
        </button>
      </dialog>
    </>
  );
}

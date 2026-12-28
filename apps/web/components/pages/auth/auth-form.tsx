"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface AuthFormProps {
  submitLabel: string;
  children: ReactNode;
}

/**
 * The fields and submit button of an auth page. Accounts are not connected
 * yet, so submitting only says so and sends nothing.
 */
export function AuthForm({ submitLabel, children }: AuthFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);

  return (
    // "post" keeps passwords out of the address if this is sent before React loads.
    <form
      method="post"
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        setIsSubmitted(true);
      }}
    >
      {children}
      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {isSubmitted &&
          "Accounts aren't ready yet, so nothing was sent. You can play without one."}
      </p>
    </form>
  );
}

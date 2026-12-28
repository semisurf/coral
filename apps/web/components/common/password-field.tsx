"use client";

import { useState, type ComponentProps } from "react";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";

/** A password input that can show what was typed. */
export function PasswordField(
  props: Omit<ComponentProps<typeof FormField>, "type">,
) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="grid gap-2">
      <FormField {...props} type={isVisible ? "text" : "password"} />
      <Button
        type="button"
        variant="link"
        className="h-auto justify-self-start px-0 py-1.5"
        onClick={() => setIsVisible(!isVisible)}
      >
        {isVisible ? "Hide password" : "Show password"}
      </Button>
    </div>
  );
}

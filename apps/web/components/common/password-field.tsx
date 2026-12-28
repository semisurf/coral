"use client";

import { useState, type ComponentProps } from "react";
import { FormField } from "@/components/common/form-field";

/** A password input that can show what was typed. */
export function PasswordField(
  props: Omit<ComponentProps<typeof FormField>, "type">,
) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="grid gap-3">
      <FormField {...props} type={isVisible ? "text" : "password"} />
      <label className="flex w-fit items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isVisible}
          onChange={(event) => setIsVisible(event.target.checked)}
          className="size-4 accent-primary"
        />
        Show password
      </label>
    </div>
  );
}

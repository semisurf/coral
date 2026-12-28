import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormFieldProps extends Omit<ComponentProps<typeof Input>, "id"> {
  label: string;
  hint?: string;
  /** What is wrong with the value. Takes the place of the hint. */
  error?: string;
}

/** An input with its label and an optional hint or error. */
export function FormField({
  label,
  hint,
  error,
  ...inputProps
}: FormFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-describedby={note ? noteId : undefined}
        aria-invalid={error ? true : undefined}
        {...inputProps}
      />
      {note && (
        <p
          id={noteId}
          className={
            error ? "text-sm text-destructive" : "text-sm text-muted-foreground"
          }
        >
          {note}
        </p>
      )}
    </div>
  );
}

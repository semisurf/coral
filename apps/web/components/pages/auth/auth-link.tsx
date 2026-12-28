import type { ComponentProps } from "react";
import Link from "next/link";

/** A text link between the auth pages. */
export function AuthLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="inline-block py-1.5 font-medium text-primary underline underline-offset-4"
    />
  );
}

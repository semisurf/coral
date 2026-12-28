import { ChevronDown } from "lucide-react";
import { signOut } from "@/lib/auth/actions";

interface AccountMenuProps {
  email?: string;
  userId?: string;
  worldId?: string;
}

/** Who is signed in, with their IDs and a way to sign out. */
export function AccountMenu({ email, userId, worldId }: AccountMenuProps) {
  const details = [
    { label: "Email", value: email },
    { label: "User ID", value: userId },
    { label: "World ID", value: worldId },
  ];

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 py-2 underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
        Account
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="absolute right-0 z-10 max-sm:-right-20 mt-3 grid w-64 gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-lg">
        <dl className="grid gap-3">
          {details.map(
            ({ label, value }) =>
              value && (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium break-all">{value}</dd>
                </div>
              ),
          )}
        </dl>
        <form action={signOut}>
          <button
            type="submit"
            className="cursor-pointer font-medium text-primary underline underline-offset-4"
          >
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}

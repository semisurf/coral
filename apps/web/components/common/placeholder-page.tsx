import Link from "next/link";

/** Page for a section that is not built yet. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <Link className="underline" href="/">
        Back to Coral
      </Link>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p>This section is under development.</p>
    </main>
  );
}

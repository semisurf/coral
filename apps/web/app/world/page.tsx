import Link from "next/link";

export default function WorldPage() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <Link className="underline" href="/">
        Back to Coral
      </Link>
      <h1 className="text-3xl font-bold">World</h1>
      <p>This section is under development.</p>
    </main>
  );
}

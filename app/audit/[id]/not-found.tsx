import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <p className="font-display text-2xl font-semibold text-ink">We couldn&apos;t find that audit.</p>
        <p className="mt-2 text-ink-soft">It may have expired or the link is off.</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-ink text-paper px-5 py-2.5 font-display font-semibold">
          Run a new audit
        </Link>
      </div>
    </main>
  );
}

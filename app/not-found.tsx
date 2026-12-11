import Link from "next/link";
import TerrainField from "@/app/lib/components/lab/TerrainField";

export default function NotFound() {
  return (
    <section className="grid min-h-[70vh] items-center gap-10 px-6 py-16 sm:px-8 lg:grid-cols-2 lg:px-12">
      <div className="max-w-[var(--measure-body)]">
        <h1 className="m-0 font-display text-[length:var(--size-display-lg)] font-bold tracking-[var(--track-display-lg)] text-fg">
          Route not found.
        </h1>
        <p className="mt-5 text-[length:var(--text-lead)] leading-[var(--leading-lead)] text-dim">
          This part of the site does not exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center border border-border px-4 text-[length:var(--text-meta)] font-medium text-dim no-underline transition-[color,border-color,scale] duration-[120ms] ease-[var(--ease-press)] hover:border-accent hover:text-fg active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Back home
        </Link>
      </div>
      <TerrainField
        text="404"
        introS={1.4}
        className="block h-56 w-full lg:h-80"
      />
    </section>
  );
}

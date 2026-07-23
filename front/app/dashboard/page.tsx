export default function DashboardPage() {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h2 className="font-display text-3xl tracking-tight text-[var(--color-ink)]">
          No document selected
        </h2>
        <p className="mt-3 text-[var(--color-ink)]/65">
          Select a document from the sidebar, or create a new one to start writing.
        </p>
      </div>
    </div>
  );
}

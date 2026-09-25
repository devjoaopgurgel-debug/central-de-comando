export default function SetupPasswordLoading() {
  return (
    <main className="bg-canvas grid min-h-screen place-items-center p-4 sm:p-6">
      <section
        aria-live="polite"
        className="rounded-dialog border-line bg-surface shadow-overlay w-full max-w-md border p-6 sm:p-8"
      >
        <p className="text-accent text-xs font-extrabold tracking-[0.14em] uppercase">
          NEXO | Rede Rubens
        </p>
        <h1 className="text-ink mt-3 text-2xl font-semibold tracking-tight">
          Validando link
        </h1>
        <p className="text-ink-muted mt-2 text-sm leading-6">
          Aguarde enquanto confirmamos seu primeiro acesso.
        </p>
      </section>
    </main>
  );
}

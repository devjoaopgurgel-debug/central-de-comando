import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-canvas grid min-h-screen place-items-center px-6 text-center">
      <section className="rounded-dialog border-line bg-surface shadow-low border p-8">
        <p className="text-primary font-mono text-sm">404</p>
        <h1 className="text-ink mt-3 text-3xl font-semibold">
          Página não encontrada
        </h1>
        <Link
          className="text-primary mt-6 inline-block text-sm font-semibold underline underline-offset-4"
          href="/"
        >
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}

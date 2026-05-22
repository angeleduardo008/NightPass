import Link from 'next/link';

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-[#111118] text-white flex items-center justify-center px-4">
      <section className="max-w-md w-full text-center bg-[#1a1a24] rounded-2xl p-8 border border-[#c9a84c]">
        <h1 className="text-3xl font-bold text-[#c9a84c] mb-4">
          Registro exitoso
        </h1>

        <p className="text-gray-300 mb-6">
          Tu entrada fue generada correctamente. Revisa tu correo electrónico
          para encontrar tu ticket QR.
        </p>

        <Link
          href="/"
          className="inline-block w-full bg-[#c9a84c] text-black py-3 rounded-xl font-bold"
        >
          Volver al inicio
        </Link>
      </section>
    </main>
  );
}
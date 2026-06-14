import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="max-w-md rounded-2xl bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-bold text-slate-500">404</p>
        <h1 className="mt-2 text-2xl font-black text-slate-950">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-slate-600">
          Tool yang kamu cari tidak tersedia di alamat ini.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-xl bg-slate-950 px-5 py-3 font-bold text-white"
        >
          Kembali
        </Link>
      </section>
    </main>
  );
}

import Link from "next/link";

export default function InviteNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#fffaf2] px-6 text-center text-[#2e322a]">
      <p className="text-xs font-medium tracking-[0.3em] text-[#8a6f4e] uppercase">Venio</p>
      <h1 className="mt-4 font-serif text-4xl font-semibold text-[#2e322a]">Запрошення не знайдено</h1>
      <p className="mt-3 max-w-sm text-[#74766c]">
        Можливо, посилання скопійовано не повністю або організатори його оновили. Зверніться, будь ласка, до них.
      </p>
      <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-full border border-[#b59a76] px-6 text-sm font-medium text-[#6f5638]">
        Що таке Venio?
      </Link>
    </main>
  );
}

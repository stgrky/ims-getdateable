import Link from "next/link";

export default function NotFound() {
  return (
    <main className="on-navy flex flex-1 flex-col items-start justify-center bg-navy px-5 py-24 text-white sm:px-[12vw]">
      <p aria-hidden className="font-display text-7xl text-orange sm:text-9xl">( )</p>
      <h1 className="display-1 mt-8">There&apos;s nothing in here.</h1>
      <p className="mt-6 max-w-lg text-lg text-white/85">
        That page doesn&apos;t exist or has moved. The episodes are all still where they should be.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/podcast" className="btn btn-orange">Browse episodes</Link>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </main>
  );
}

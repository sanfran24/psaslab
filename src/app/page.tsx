"use client";

import { useRef, useState } from "react";

export default function Home() {
  const formRef = useRef<HTMLFormElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center gap-8 py-10 px-6 sm:items-start">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">PSA 10 Slab Generator</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Upload a PFP and we will generate a PSA-style slab.
        </p>

        <form
          ref={formRef}
          className="flex w-full flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setIsLoading(true);
            setImageUrl(null);
            try {
              const form = formRef.current!;
              const data = new FormData(form);
              const res = await fetch("/api/generate", {
                method: "POST",
                body: data,
              });
              if (!res.ok) {
                const j = await res.json().catch(() => ({}));
                throw new Error(j.error || `Request failed: ${res.status}`);
              }
              const out = (await res.json()) as { images?: string[] };
              setImageUrl(out.images?.[0] || null);
            } catch (err: any) {
              setError(err?.message || "Something went wrong");
            } finally {
              setIsLoading(false);
            }
          }}
       >
          <div className="flex flex-col gap-2">
            <label className="text-sm text-zinc-700 dark:text-zinc-300">Image</label>
            <input
              name="image"
              type="file"
              accept="image/*"
              required
              className="rounded border border-zinc-300 p-2 text-sm dark:border-zinc-700"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-700 dark:text-zinc-300">Title</label>
              <input name="title" placeholder="POKÉMON" className="rounded border border-zinc-300 p-2 text-sm dark:border-zinc-700" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-700 dark:text-zinc-300">Serial</label>
              <input name="serial" placeholder="1/1" className="rounded border border-zinc-300 p-2 text-sm dark:border-zinc-700" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-700 dark:text-zinc-300">Cert #</label>
              <input name="certNumber" placeholder="00000000" className="rounded border border-zinc-300 p-2 text-sm dark:border-zinc-700" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-zinc-700 dark:text-zinc-300">Strength</label>
            <input name="strength" type="range" min={0} max={1} step={0.05} defaultValue={0.6} className="w-48" />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {isLoading ? "Generating…" : "Generate Slab"}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>

        {imageUrl && (
          <div className="w-full">
            <div className="mb-2 text-sm text-zinc-700 dark:text-zinc-300">Result</div>
            <img src={imageUrl} alt="Generated slab" className="w-full rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900" />
            <div className="mt-3 flex gap-3">
              <a
                href={imageUrl}
                download
                className="rounded-md border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
              >
                Download
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(imageUrl)}
                className="rounded-md border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
              >
                Copy image URL
              </button>
            </div>
        </div>
        )}
      </main>
    </div>
  );
}

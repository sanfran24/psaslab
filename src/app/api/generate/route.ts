import { NextResponse } from "next/server";
import { z } from "zod";
import { getReplicateClient, defaultModel } from "@/lib/replicate";
import { buildSlabPrompt } from "@/lib/prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  title: z.string().max(64).optional(),
  serial: z.string().max(16).optional(),
  certNumber: z.string().max(32).optional(),
  strength: z.number().min(0).max(1).optional(),
});

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (contentType.startsWith("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("image");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Missing image" }, { status: 400 });
      }
      const fields = schema.parse({
        title: form.get("title")?.toString(),
        serial: form.get("serial")?.toString(),
        certNumber: form.get("certNumber")?.toString(),
        strength: form.get("strength") ? Number(form.get("strength")) : undefined,
      });

      const replicate = getReplicateClient();

      const arrayBuffer = await file.arrayBuffer();
      const blob = new Blob([arrayBuffer], { type: (file as File).type || "image/png" });
      // @ts-expect-error - replicate SDK accepts Blob
      const uploaded = await replicate.files.upload(blob, { filename: (file as any).name || "image.png" });

      const prompt = buildSlabPrompt({
        title: fields.title,
        certNumber: fields.certNumber,
        serial: fields.serial,
      });

      const strength = fields.strength ?? 0.6;

      const output = (await replicate.run(defaultModel, {
        input: {
          prompt,
          image: uploaded.serve_url,
          strength,
        },
      })) as unknown;

      const images: string[] = normalizeOutputToUrls(output);
      return NextResponse.json({ images });
    } else {
      const body = await req.json().catch(() => null);
      if (!body?.image) {
        return NextResponse.json({ error: "Expected multipart/form-data or JSON with image URL" }, { status: 400 });
      }
      const fields = schema.parse({
        title: body.title,
        serial: body.serial,
        certNumber: body.certNumber,
        strength: body.strength,
      });

      const replicate = getReplicateClient();
      const prompt = buildSlabPrompt({
        title: fields.title,
        certNumber: fields.certNumber,
        serial: fields.serial,
      });

      const output = (await replicate.run(defaultModel, {
        input: {
          prompt,
          image: body.image,
          strength: fields.strength ?? 0.6,
        },
      })) as unknown;

      const images: string[] = normalizeOutputToUrls(output);
      return NextResponse.json({ images });
    }
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message ?? "Unexpected error" }, { status: 500 });
  }
}

function normalizeOutputToUrls(output: unknown): string[] {
  if (Array.isArray(output)) {
    return output.filter((x) => typeof x === "string") as string[];
  }
  if (typeof output === "string") return [output];
  if (output && typeof output === "object" && "output" in (output as any)) {
    const o = (output as any).output;
    if (Array.isArray(o)) return o.filter((x: any) => typeof x === "string");
    if (typeof o === "string") return [o];
  }
  return [];
}

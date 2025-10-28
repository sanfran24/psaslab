export type SlabPromptOptions = {
  title?: string;
  certNumber?: string;
  serial?: string; // like 1/1
};

export function buildSlabPrompt(opts: SlabPromptOptions = {}): string {
  const title = opts.title?.trim() || "POKÉMON";
  const cert = opts.certNumber?.trim() || "00000000";
  const serial = opts.serial?.trim() || "1/1";

  return [
    "Create a hyper-realistic photo of a PSA slab (plastic graded holder) displayed on a clean white background.",
    "Insert the provided portrait image as the card art, proportioned like a trading card with minimal cropping.",
    "Use an authentic PSA-style top label: left side shows the title '" + title + "' and a small '" + serial + "' directly beneath.",
    "Right side of the label shows the grade 'GEM MT' with numeric '10' large, and a certification number '" + cert + "' below.",
    "Keep the PSA label typography balanced with even padding inside a red-bordered label. Do not add any extra logos or fantasy text on the card art itself.",
    "The slab plastic should be glossy and slightly reflective with subtle shadows; the entire slab must be fully visible.",
    "Photo-realistic studio lighting, high detail, accurate proportions, no watermarks, no captions, no extra text.",
  ].join(" ");
}

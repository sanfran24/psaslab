import Replicate from "replicate";

let client: Replicate | null = null;

export function getReplicateClient(): Replicate {
  if (client) return client;
  const apiToken = process.env.REPLICATE_API_TOKEN;
  if (!apiToken) {
    throw new Error("Missing REPLICATE_API_TOKEN. Set it in .env.local");
  }
  client = new Replicate({ auth: apiToken });
  return client;
}

export const defaultModel = process.env.REPLICATE_MODEL || "black-forest-labs/flux-1.1-pro";

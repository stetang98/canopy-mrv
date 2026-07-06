import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";

type JsonLike =
  | string
  | number
  | boolean
  | null
  | JsonLike[]
  | { [key: string]: JsonLike | undefined };

export function canonicalize(value: unknown): string {
  return JSON.stringify(normalize(value as JsonLike));
}

export function hashCanonical(value: unknown): string {
  return `sha256:${bytesToHex(sha256(new TextEncoder().encode(canonicalize(value))))}`;
}

function normalize(value: JsonLike | undefined): JsonLike {
  if (value === undefined) {
    return null;
  }

  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalize(item));
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([, nested]) => nested !== undefined)
      .sort(([left], [right]) => compareKeys(left, right))
      .map(([key, nested]) => [key, normalize(nested)])
  );
}

function compareKeys(left: string, right: string): number {
  if (left < right) {
    return -1;
  }

  if (left > right) {
    return 1;
  }

  return 0;
}

import { chicagoHilalAdapter } from "./chicago-hilal.js";
import { ummAlQuraAdapter } from "./umm-al-qura.js";
import type { CommitteeAdapter } from "../types.js";

export const OSS_ADAPTERS: CommitteeAdapter[] = [
  chicagoHilalAdapter,
  ummAlQuraAdapter,
];

export const ALL_ADAPTERS: CommitteeAdapter[] = [...OSS_ADAPTERS];

export function getAdapter(slug: string): CommitteeAdapter | undefined {
  return ALL_ADAPTERS.find((a) => a.meta.slug === slug);
}

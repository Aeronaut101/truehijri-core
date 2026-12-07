import { generateUmmAlQuraMonths } from "../hijri-math";
import type { CommitteeAdapter, LunarMonthRecord } from "../types";
import { OSS_COMMITTEES } from "./registry";

export const ummAlQuraAdapter: CommitteeAdapter = {
  metadata: OSS_COMMITTEES[1],
  async fetchRecentMonths(): Promise<LunarMonthRecord[]> {
    // 3+ full years of deterministic Umm al-Qura months (2023-06-01 through 2027-06-30)
    return generateUmmAlQuraMonths("2023-06-01", "2027-06-30");
  },
};

import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysIso,
  diffDaysIso,
  computePollingWindow,
  computeHijriDateFromAnchor,
  OssHilalEngine,
  parseChicagoHilalPosts,
  ummAlQuraAdapter,
} from "../src/index.js";

test("Hijri date math and 29th-night polling window", () => {
  assert.equal(addDaysIso("2026-11-11", 26), "2026-12-07");
  assert.equal(diffDaysIso("2026-11-11", "2026-12-07"), 26);

  const hijri = computeHijriDateFromAnchor(
    {
      hijriYear: 1448,
      hijriMonth: 6,
      gregorianStart: "2026-11-11",
      sightingStatus: "sighted",
    },
    "2026-12-07",
    false,
  );
  assert.equal(hijri?.day, 27);
  assert.equal(hijri?.monthName, "Jumada al-Thani");

  const poll = computePollingWindow("2026-12-09", "2026-12-09T18:30:00Z", "America/Chicago");
  assert.ok(["pre_window", "active_29th", "dormant", "overdue_alert"].includes(poll.windowState));
});

test("Chicago Hilal WP JSON parser extracts verified sightings", () => {
  const records = parseChicagoHilalPosts([
    {
      title: { rendered: "Jumada al-Thani 1448" },
      content: { rendered: "<p>The moon was sighted. Wednesday, November 11, 2026 is the 1st of Jumada al-Thani 1448.</p>" },
      link: "https://chicagohilal.org/2026/11/jumada-al-thani-1448/",
      date: "2026-11-10T22:00:00",
    },
  ]);
  assert.equal(records.length, 1);
  assert.equal(records[0].hijriYear, 1448);
  assert.equal(records[0].hijriMonth, 6);
  assert.equal(records[0].gregorianStart, "2026-11-11");
});

test("Umm al-Qura deterministic adapter produces valid 1448 AH anchor", async () => {
  const months = await ummAlQuraAdapter.fetchHistory(6);
  assert.ok(months.length >= 6);
  assert.equal(months[0].sightingStatus, "calculated");
});

test("No-silent-fallback contract when physical sighting is overdue", async () => {
  const engine = new OssHilalEngine();
  const res = await engine.getCurrentDate("chicago-hilal", {
    date: "2099-01-01",
    afterMaghrib: false,
    includeCalculatedReference: true,
  });
  assert.equal(res.fallbackUsed, false);
  assert.equal(res.hijriDate, null);
  assert.equal(res.monthStatus.sightingStatus, "pending_announcement");
});

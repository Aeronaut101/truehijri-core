# hilal-core (MIT)

Open-source sunnah moon-sighting Hijri calendar engine, adapter framework, and per-committee 29th-night polling scheduler.

## Features
- **Zero-database live engine** serving verified current Hijri dates and 29th/30th month status.
- **Two flagship OSS sources included:**
  - `chicago-hilal` — Chicago Hilal Committee (physical sighting via official WP JSON feed)
  - `umm-al-qura` — Saudi Umm al-Qura deterministic calculated baseline
- **Strict No-Silent-Fallback Contract:** If a physical sighting committee has not announced by its cutoff, responses return `sightingStatus: "pending_announcement"` and `fallbackUsed: false` rather than silently substituting calculated Saudi dates.
- **29th-Night Polling Window Math:** Calculates dormant, pre-window, active 29th-night, and overdue states per committee timezone.

## Quick Start
```bash
npm install
npm test
```

## Endpoints (Express Router)
- `GET /health`
- `GET /sources`
- `GET /current?source=chicago-hilal&afterMaghrib=false&includeCalculatedReference=true`

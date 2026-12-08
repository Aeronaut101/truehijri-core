<p align="left">
  <img src="assets/truehijri-logo.svg" width="72" height="72" alt="TrueHijri Logo" />
</p>

# TrueHijri Core (MIT)

**Open-source Sunnah moon-sighting Hijri calendar engine & zero-database live API.**

## Why TrueHijri?

Other Hijri calendar services rely on pre-calculated astronomical tables and force users to manually tweak `+1` / `-1` day offsets whenever their local committee declares a 29-day or 30-day lunar month. **TrueHijri** follows the **Sunnah moonsighting method** directly from official regional moonsighting committees—delivering the **true** verified Hijri date automatically, with **zero silent fallbacks** (`fallbackUsed: false`).

## Included Open-Source Sources (2 Flagship Committees)

- `chicago-hilal` — **Chicago Hilal Committee** (North America, verified physical sighting via official WordPress JSON feed)
- `umm-al-qura` — **Umm al-Qura** (Saudi Arabia deterministic reference for explicit side-by-side comparison)

Looking for **9 regional committees** (including Pakistan MORA Ruet-e-Hilal, Palestine Dar al-Ifta, Indonesia Kemenag/MABIMS, UK, Australia, and Canada), multi-year PostgreSQL history, and batch business ledger conversion? See **TrueHijri Cloud API** and the live [TrueHijri Demo Web App](https://github.com/Aeronaut101/truehijri-demo-web).

## Endpoints (`/api/oss/v1/*`)

- `GET /api/oss/v1/health`
- `GET /api/oss/v1/sources`
- `GET /api/oss/v1/current?source=chicago-hilal&includeCalculatedReference=true`

## License

MIT — Built for the **BuildGood** hackathon.

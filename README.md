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

Looking for **16 regional committees** (including Pakistan MORA Ruet-e-Hilal, Palestine Dar al-Ifta, Indonesia Kemenag/MABIMS, UK, Australia, and Canada), multi-year PostgreSQL history, and batch business ledger conversion? See **TrueHijri Cloud API** and the live [TrueHijri Demo Web App](https://github.com/Aeronaut101/truehijri-demo-web).

## Endpoints (`/api/oss/v1/*`)

- `GET /api/oss/v1/health`
- `GET /api/oss/v1/sources`
- `GET /api/oss/v1/current?source=chicago-hilal&includeCalculatedReference=true`

## Supported `source` Identifiers

Pass any exact slug below as `?source=<slug>` (GET) or `"source": "<slug>"` (POST):

| `source` Slug | Committee / Authority | Region | Tier |
| :--- | :--- | :--- | :--- |
| `chicago-hilal` | Chicago Hilal Committee | North America (US) | **Free OSS** |
| `umm-al-qura` | Umm al-Qura (Reference Baseline) | Saudi Arabia | **Free OSS** |
| `toronto-hilal` | Hilal Committee of Metropolitan Toronto | Canada | Premium |
| `new-crescent-uk` | New Crescent Society | United Kingdom | Premium |
| `wifaqul-ulama-uk` | Wifaqul Ulama UK | United Kingdom | Premium |
| `moonsighting-australia` | Moonsighting Australia | Australia | Premium |
| `indonesia-bmkg` | Kemenag RI / BMKG (MABIMS) | Indonesia / SE Asia | Premium |
| `pakistan-ruet` | Central Ruet-e-Hilal Committee (MORA) | Pakistan | Premium |
| `palestine-darifta` | Dar al-Ifta al-Filastiniyah | Palestine / Jerusalem | Premium |
| `morocco-habous` | Ministry of Habous & Islamic Affairs | Morocco (Africa) | Premium |
| `south-africa-wifaq` | Wifaqul Ulama South Africa | South Africa (Africa) | Premium |
| `germany-zmd` | Zentralrat der Muslime (islam.de) | Germany / Central Europe | Premium |
| `chc-usa` | Central Hilal Committee of North America | United States | Premium |
| `egypt-darifta` | Dar al-Ifta al-Misriyyah | Egypt (Africa) | Premium |
| `jordan-aliftaa` | General Iftaa Department | Jordan (Middle East) | Premium |
| `malaysia-jakim` | JAKIM e-Solat Official Calendar | Malaysia (SE Asia) | Premium |

## Developer Documentation

Interactive multi-language API documentation (TypeScript, Python, Java, Go, C#, cURL) and a live playground are built directly into the [TrueHijri Demo Web App](https://github.com/Aeronaut101/truehijri-demo-web) at `/docs` (and automatically load on any `developers.<your-domain>` custom subdomain once deployed).

## License

MIT — Built for the **BuildGood** hackathon.

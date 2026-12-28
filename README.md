# Arnav's Nuvio Providers

A curated, high-speed collection of streaming providers for the **Nuvio** app — maintained by **Arnav**.

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
![Providers](https://img.shields.io/badge/Providers-11%20Active-brightgreen)

---

## Quick Start (Nuvio App)

1. Open **Nuvio** → **Settings** → **Plugins**
2. Add the repository URL:
   ```text
   https://raw.githubusercontent.com/Arnav-repo/nuvio-providers/refs/heads/main
   ```
3. Refresh the plugin list and enable the providers you want.

---

## Available Providers

| Provider | Types | Formats | Languages | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **HDPlay4u** | Movie, TV | `m3u8` | EN, HI, TA, TE | Priority multi-audio HLS streams |
| **NetOut** | Movie, TV | `m3u8` | EN, HI | Fast multi-server HLS streams |
| **4KHDHub** | Movie, TV | `mkv` | EN | High-quality direct links |
| **HDHub4u** | Movie, TV | `mkv`, `mp4` | EN, HI | Dual-audio & fast download servers |
| **HiCine** | Movie, TV | `mkv`, `mp4` | EN, HI | Direct R2 & FSL streams |
| **MoviesDrive** | Movie, TV | `mkv`, `mp4` | EN, HI | HubCloud & Google Drive extraction |
| **VegaMovies** | Movie, TV | `mkv`, `mp4` | EN, HI | Dual-audio movies & web series |
| **RogMovies** | Movie, TV | `mkv`, `mp4` | HI, EN | Bollywood & Indian movies/series |
| **StreamFlix** | Movie, TV | `mkv` | EN, HI | Direct API links |
| **Castle** | Movie, TV | `mp4`, `m3u8` | EN, HI, TA, TE, ML, KN | Multi-language streaming |
| **ShowBox** | Movie, TV | `mp4`, `mkv` | EN | Requires UI token in Scraper Settings |

---

## Project Structure

```text
nuvio-providers/
├── src/                # Multi-file provider sources (ES modules + async/await)
├── providers/          # Compiled Hermes-compatible provider bundles
├── manifest.json       # Active provider registry
├── build.js            # esbuild bundler & ES2016 transpiler
├── DOCUMENTATION.md    # Full developer & API guide
└── package.json
```

---

## Development & Building

> See [DOCUMENTATION.md](DOCUMENTATION.md) for the full Provider API, settings schema, and subtitle guide.

```bash
# Install dependencies
npm install

# Build all providers in src/
node build.js

# Build specific provider(s)
node build.js hdplay4u netout

# Transpile a single-file provider in providers/
node build.js --transpile myprovider.js
```

### Quick Test

```bash
node -e "require('./providers/hdplay4u.js').getStreams('19995', 'movie').then(console.log)"
```

---

## License

Licensed under the **GNU General Public License v3.0** ([LICENSE](LICENSE)).

## Disclaimer

- No media files or streams are hosted by this repository.
- All providers index publicly available third-party sources.
- Users are responsible for complying with their local laws.

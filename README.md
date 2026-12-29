# Electric Gnome — Modular Solar for Southeast Wisconsin

Official website for **Electric Gnome**, a Southeast Wisconsin modular solar, off-grid EV charging, and expandable battery systems installer serving Milwaukee, Waukesha, Racine, Kenosha, Ozaukee, Washington, and Walworth counties.

## Core Philosophy

- **Start anywhere, keep everything**: Begin with a rolling dolly power cart or an off-grid EV solar charger and snap your exact same 48V batteries, panels, and racking into a whole-home system later.
- **Choose your battery certification track**: Pick **UL 9540 certified batteries** if you plan to interconnect with We Energies later, or **off-grid non-certified LiFePO4 batteries** for maximum kWh per dollar when staying independent.
- **Beat turnkey lock-in**: Open-standard 48V modular architecture with transparent pricing, no 25-year dealer-fee traps, and battery-native backup power from Day 1.
- **Built for SE Wisconsin reality**: Engineered around rising We Energies rates, AI data center grid demand growth, Focus on Energy rebates (up to $2,400), Wisconsin sales/property tax exemptions, and cutting fossil fuel reliance.

## Run Locally

Requires [Node.js](https://nodejs.org/) 18+ (tested on Node 22).

```bash
git clone https://github.com/Code-Milker/electric-gnome.git
cd electric-gnome
npm install
npm run dev
```

Then open the local URL printed in your terminal (default: `http://localhost:5173`).

### Build & Run Production Server

```bash
npm run build
npm start
```

## Project Structure

- `index.html` — Page structure, semantic sections, SEO metadata
- `server.js` — Node.js Express server serving the Vite production build (`dist/`) on `$PORT`
- `src/data/catalog.js` — Modular tiers, hardware carry-forward map, certified vs. off-grid battery tracks, SE Wisconsin utility & rebate constants (edit pricing and specs here)
- `src/lib/firebase.js` — Firebase Web SDK client setup, Google Sign-In helper, and structured Firestore error handling
- `src/styles/` — Handcrafted Vanilla CSS design system (`tokens.css`, `base.css`, `sections.css`)
- `src/components/` — Interactive tier upgrade explorer, battery track comparator, SE Wisconsin savings calculator, subtle fractal ambient overlay, and saved build sheet planner
- `src/assets/images/` — Bespoke techne-fractal Electric Gnome woodland illustrations
- `firestore.rules` & `firebase-blueprint.json` — Owner-scoped Firestore security rules and data model schema

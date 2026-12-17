# ContentOps marketplace logo

## Files

| File | Use |
|------|-----|
| `content-ops-marketplace-logo.svg` | Source (vector) |
| Export **160×160 PNG** for [Strapi Market submit](https://community.strapi.io/submit/plugin) |

## Quick export to PNG (160×160)

### Option A — Browser (no tools)

1. Open `content-ops-marketplace-logo.svg` in **Chrome** or **Edge** (drag file into browser).
2. Right-click → **Save image as…** (or screenshot the square only).
3. Or use an online converter: search “SVG to PNG 160x160” and upload the SVG.

### Option B — Inkscape / Figma

- Export at **160×160 px**, PNG, transparent or solid background (Market allows JPG/PNG; solid is fine).

### Option C — npm (if you have sharp installed globally)

```bash
npx sharp-cli -i docs/content-ops-marketplace-logo.svg -o docs/content-ops-marketplace-logo-160.png resize 160 160
```

## Strapi Market

- Format: **PNG or JPG**
- Recommended size: **~160×160 px**
- Upload on the plugin submission form.
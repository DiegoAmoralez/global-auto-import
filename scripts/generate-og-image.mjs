import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const heroPath = join(root, "src/assets/hero.jpg");
const logoPath = join(root, "src/assets/logo.jpg");
const publicDir = join(root, "public");

const WIDTH = 1200;
const HEIGHT = 630;
const LOGO_SIZE = 108;

const roundedLogo = await sharp(readFileSync(logoPath))
  .resize(LOGO_SIZE, LOGO_SIZE, { fit: "cover", position: "centre" })
  .composite([
    {
      input: Buffer.from(
        `<svg width="${LOGO_SIZE}" height="${LOGO_SIZE}"><rect width="${LOGO_SIZE}" height="${LOGO_SIZE}" rx="24" fill="#fff"/></svg>`,
      ),
      blend: "dest-in",
    },
  ])
  .png()
  .toBuffer();

const logoLeft = 96;
const logoTop = Math.round(HEIGHT / 2 - LOGO_SIZE / 2 - 84);
const textX = logoLeft + LOGO_SIZE + 40;

const overlaySvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="heroOverlay" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000" stop-opacity="0.92" />
      <stop offset="45%" stop-color="#000" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#000" stop-opacity="0.55" />
    </linearGradient>
    <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000" stop-opacity="0.75" />
    </linearGradient>
    <radialGradient id="goldGlow" cx="22%" cy="42%" r="48%">
      <stop offset="0%" stop-color="#E8C04A" stop-opacity="0.24" />
      <stop offset="55%" stop-color="#C8920F" stop-opacity="0.07" />
      <stop offset="100%" stop-color="#050505" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="goldBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F0D060" />
      <stop offset="50%" stop-color="#DFAF2A" />
      <stop offset="100%" stop-color="#B8860B" />
    </linearGradient>
    <linearGradient id="goldText" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F5D76E" />
      <stop offset="100%" stop-color="#C8920F" />
    </linearGradient>
  </defs>

  <!-- No opaque base fill — hero photo must remain visible under gradients -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#goldGlow)" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#heroOverlay)" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bottomFade)" />
  <rect y="0" width="${WIDTH}" height="4" fill="url(#goldBar)" />

  <text x="${textX}" y="${logoTop + 58}" fill="#FAF8F5" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="700" letter-spacing="-0.5">PKMOTORS</text>
  <text x="${textX}" y="${logoTop + 108}" fill="url(#goldText)" font-family="Arial, Helvetica, sans-serif" font-size="42" font-weight="700" letter-spacing="0.5">лучшие авто</text>

  <rect x="${textX}" y="${logoTop + 126}" width="360" height="3" rx="1.5" fill="url(#goldBar)" />

  <text x="${textX}" y="${logoTop + 172}" fill="#FAF8F5" fill-opacity="0.78" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="500">
    Импорт новых и б/у авто под ключ
  </text>
  <text x="${textX}" y="${logoTop + 210}" fill="#FAF8F5" fill-opacity="0.52" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="600" letter-spacing="2.2">
    КОРЕЯ · КИТАЙ · США · ЕВРОПА · ОАЭ
  </text>

  <text x="96" y="598" fill="#FAF8F5" fill-opacity="0.38" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="600" letter-spacing="1.8">PKMOTORS.BY</text>
</svg>
`;

const logoFrameSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <linearGradient id="goldBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F0D060" />
      <stop offset="50%" stop-color="#DFAF2A" />
      <stop offset="100%" stop-color="#B8860B" />
    </linearGradient>
  </defs>
  <rect x="${logoLeft - 4}" y="${logoTop - 4}" width="${LOGO_SIZE + 8}" height="${LOGO_SIZE + 8}" rx="26" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5" />
  <rect x="${logoLeft - 2}" y="${logoTop - 2}" width="${LOGO_SIZE + 4}" height="${LOGO_SIZE + 4}" rx="24" fill="none" stroke="url(#goldBar)" stroke-opacity="0.65" stroke-width="1.5" />
</svg>
`;

const heroPhoto = await sharp(readFileSync(heroPath))
  .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
  .jpeg({ quality: 88 })
  .toBuffer();

const pngBuffer = await sharp(heroPhoto)
  .composite([
    { input: Buffer.from(overlaySvg), top: 0, left: 0 },
    { input: roundedLogo, left: logoLeft, top: logoTop },
    { input: Buffer.from(logoFrameSvg), top: 0, left: 0 },
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();

writeFileSync(join(publicDir, "og-image.png"), pngBuffer);
writeFileSync(join(publicDir, "og-image.jpg"), await sharp(pngBuffer).jpeg({ quality: 90 }).toBuffer());
writeFileSync(join(publicDir, "og-image.svg"), overlaySvg.trim());

console.log("Generated public/og-image.png, .jpg, .svg");

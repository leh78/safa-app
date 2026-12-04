import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const ICONS_DIR = path.join(PUBLIC_DIR, 'icons');
const SOURCE_IMAGE = process.argv[2] || path.join(PUBLIC_DIR, 'logo.png');
const BG_COLOR = { r: 247, g: 245, b: 240, alpha: 1 }; // #f7f5f0 Safa warm linen

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function renderIcon(trimmedBuffer, size, { paddingRatio = 0.12, transparent = false, removeAlpha = false } = {}) {
  const innerSize = Math.max(1, Math.round(size * (1 - paddingRatio * 2)));
  const resized = await sharp(trimmedBuffer)
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .png()
    .toBuffer();

  let pipeline = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: transparent ? { r: 0, g: 0, b: 0, alpha: 0 } : BG_COLOR
    }
  }).composite([{ input: resized, gravity: 'center' }]);

  if (removeAlpha) {
    pipeline = pipeline.flatten({ background: BG_COLOR }).removeAlpha();
  }

  return pipeline.png({ quality: 95 }).toBuffer();
}

async function main() {
  await ensureDir(PUBLIC_DIR);
  await ensureDir(ICONS_DIR);

  // Save a master trimmed buffer of the artwork so the hands + Tasbih fill icons crisply
  const trimmedBuffer = await sharp(SOURCE_IMAGE).trim().png().toBuffer();

  // 1. Header & master public/logo.png (transparent background, 512x512)
  const headerLogo = await renderIcon(trimmedBuffer, 512, {
    paddingRatio: 0.08,
    transparent: true
  });
  await fs.writeFile(path.join(PUBLIC_DIR, 'logo.png'), headerLogo);

  // 2. Favicons
  for (const size of [16, 32]) {
    const buf = await renderIcon(trimmedBuffer, size, {
      paddingRatio: 0.08,
      transparent: true
    });
    await fs.writeFile(path.join(PUBLIC_DIR, `favicon-${size}x${size}.png`), buf);
  }

  // 3. Standard PWA / Home screen sizes (opaque warm background)
  const pwaSizes = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512, 1024];
  for (const size of pwaSizes) {
    const buf = await renderIcon(trimmedBuffer, size, {
      paddingRatio: 0.12,
      transparent: false
    });
    await fs.writeFile(path.join(ICONS_DIR, `icon-${size}x${size}.png`), buf);
  }

  // 4. Maskable PWA / Android adaptive icons (20% safe zone padding)
  for (const size of [192, 512]) {
    const buf = await renderIcon(trimmedBuffer, size, {
      paddingRatio: 0.2,
      transparent: false
    });
    await fs.writeFile(path.join(ICONS_DIR, `maskable-icon-${size}x${size}.png`), buf);
  }

  // 5. iOS Apple Touch Icons (opaque RGB, no alpha channel)
  const appleSizes = [120, 152, 167, 180];
  for (const size of appleSizes) {
    const buf = await renderIcon(trimmedBuffer, size, {
      paddingRatio: 0.12,
      transparent: false,
      removeAlpha: true
    });
    await fs.writeFile(path.join(ICONS_DIR, `apple-touch-icon-${size}x${size}.png`), buf);
    if (size === 180) {
      await fs.writeFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), buf);
    }
  }

  // 6. Native Capacitor iOS App Store icon (1024x1024 opaque RGB without alpha)
  const iosAppIconPath = path.join(
    ROOT_DIR,
    'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'
  );
  try {
    await fs.access(path.dirname(iosAppIconPath));
    const iosBuf = await renderIcon(trimmedBuffer, 1024, {
      paddingRatio: 0.12,
      transparent: false,
      removeAlpha: true
    });
    await fs.writeFile(iosAppIconPath, iosBuf);
  } catch {
    // Skip if iOS folder not present
  }

  // 7. Native Capacitor Android mipmap launcher icons
  const androidDensities = [
    { folder: 'mipmap-mdpi', launcher: 48, foreground: 108 },
    { folder: 'mipmap-hdpi', launcher: 72, foreground: 162 },
    { folder: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
    { folder: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
    { folder: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 }
  ];

  const androidResDir = path.join(ROOT_DIR, 'android/app/src/main/res');
  try {
    await fs.access(androidResDir);
    for (const { folder, launcher, foreground } of androidDensities) {
      const targetDir = path.join(androidResDir, folder);
      const launcherBuf = await renderIcon(trimmedBuffer, launcher, {
        paddingRatio: 0.12,
        transparent: false
      });
      const fgBuf = await renderIcon(trimmedBuffer, foreground, {
        paddingRatio: 0.24,
        transparent: true
      });
      await fs.writeFile(path.join(targetDir, 'ic_launcher.png'), launcherBuf);
      await fs.writeFile(path.join(targetDir, 'ic_launcher_round.png'), launcherBuf);
      await fs.writeFile(path.join(targetDir, 'ic_launcher_foreground.png'), fgBuf);
    }

    const bgXmlPath = path.join(androidResDir, 'values/ic_launcher_background.xml');
    const bgXml = `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#F7F5F0</color>\n</resources>\n`;
    await fs.writeFile(bgXmlPath, bgXml, 'utf8');
  } catch {
    // Skip if Android folder not present
  }

  console.log('Successfully generated public/logo.png and all PWA, iOS, and Android icons.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

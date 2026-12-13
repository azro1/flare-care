import fs from "fs";
import path from "path";

const mobileRoot = path.join(__dirname, "..");
const resRoot = path.join(mobileRoot, "android", "app", "src", "main", "res");
const PUTTY = "#FFF8F7";
const SPLASH_IMAGE = "./assets/putty logo/new pallettes & assest/rosewood clay/rosewood-clay-flarecare-launch-light.png";
const SAND_SPLASH_IMAGE = "./assets/putty logo/new pallettes & assest/rosewood clay/rosewood-clay-flarecare-launch-dark.png";
/** Dark page. Used only as the dark launch splash background. */
const DARK_PAGE = "#151311";
/** On-screen width. The picture is 4× this, so the phone does not stretch a small file. */
const SPLASH_WIDTH = 183;
const SPLASH_PNG = { width: 732, height: 580 } as const;

/** Near-black: every channel at or under 40. #151311 matches. #023c69 does not. */
function isNearBlack(hex: string): boolean {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return Math.max(r, g, b) <= 0x28;
}

function hexesIn(text: string): string[] {
  return text.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g) ?? [];
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function read(rel: string): string {
  return fs.readFileSync(path.join(mobileRoot, rel), "utf8");
}

function pngSize(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const splashConfigFiles = [
  "app.json",
  "app.config.js",
  "android/app/src/main/res/values/styles.xml",
  "android/app/src/main/AndroidManifest.xml",
  "android/app/src/main/java/com/flarecare/mobile/MainActivity.kt",
];

test("the launch path has no near-black color and one putty splash", () => {
  const configSource = read("app.config.js");
  const appJson = JSON.parse(read("app.json"));
  const splash = appJson.expo.splash;
  const colors = read("android/app/src/main/res/values/colors.xml");
  const styles = read("android/app/src/main/res/values/styles.xml");
  const launch = read("android/app/src/main/res/drawable/ic_launcher_background.xml");
  const resolved = require("../app.config.js")();

  expect(splash).toEqual({
    image: SPLASH_IMAGE,
    resizeMode: "contain",
    backgroundColor: PUTTY,
    imageWidth: SPLASH_WIDTH,
  });
  expect(splash.dark).toEqual({
    image: SAND_SPLASH_IMAGE,
    resizeMode: "contain",
    backgroundColor: DARK_PAGE,
    imageWidth: SPLASH_WIDTH,
  });
  expect(resolved.expo.splash.image).toBe(SPLASH_IMAGE);
  expect(resolved.expo.splash.imageWidth).toBe(SPLASH_WIDTH);
  expect(resolved.expo.splash.resizeMode).toBe("contain");
  expect(resolved.expo.splash.backgroundColor).toBe(PUTTY);
  expect(configSource).not.toContain("withNoLaunchSplash");
  expect(configSource).not.toContain("withPlainAndroidLaunch");
  expect(configSource).not.toContain("flarecare-splash");

  expect(colors).toContain(`<color name="splashscreen_background">${PUTTY}</color>`);
  expect(styles.match(/Theme\.App\.SplashScreen/g)).toHaveLength(1);
  expect(styles).toContain('<item name="android:windowBackground">@drawable/ic_launcher_background</item>');
  expect(styles).toContain('<item name="android:windowSplashScreenAnimatedIcon">@drawable/splashscreen_logo</item>');
  expect(launch).toContain('android:drawable="@color/splashscreen_background"');
  expect(launch).toContain('android:src="@drawable/splashscreen_logo"');

  const nightColors = read("android/app/src/main/res/values-night/colors.xml");
  expect(nightColors).toContain(`<color name="splashscreen_background">${DARK_PAGE}</color>`);
  const nightLogo = path.join(resRoot, "drawable-night", "splashscreen_logo.png");
  expect(fs.existsSync(nightLogo)).toBe(true);
  expect(pngSize(nightLogo)).toEqual({ width: SPLASH_WIDTH, height: 145 });
  const logos = walk(resRoot).filter((file) => file.endsWith("splashscreen_logo.png"));
  expect(logos.length).toBeGreaterThan(0);

  const launchFiles = [
    path.join(mobileRoot, "app.config.js"),
    path.join(mobileRoot, "app.json"),
    ...walk(resRoot).filter((file) => file.endsWith(".xml")),
  ];
  const hits: string[] = [];
  for (const file of launchFiles) {
    for (const hex of hexesIn(fs.readFileSync(file, "utf8"))) {
      if (isNearBlack(hex) && hex.toLowerCase() !== DARK_PAGE) hits.push(`${path.relative(mobileRoot, file)} ${hex}`);
    }
  }
  expect(hits).toEqual([]);
});

test("the splash picture is the 732 by 580 file at the current on-screen size", () => {
  const appJson = JSON.parse(read("app.json"));
  const resolved = require("../app.config.js")();
  const file = path.join(mobileRoot, "assets", "putty logo", "new pallettes & assest", "rosewood clay", "rosewood-clay-flarecare-launch-light.png");
  const sand = path.join(mobileRoot, "assets", "putty logo", "new pallettes & assest", "rosewood clay", "rosewood-clay-flarecare-launch-dark.png");

  expect(fs.existsSync(file)).toBe(true);
  expect(pngSize(file)).toEqual(SPLASH_PNG);
  expect(fs.existsSync(sand)).toBe(true);
  expect(pngSize(sand)).toEqual(SPLASH_PNG);
  expect(appJson.expo.splash.image).toBe(SPLASH_IMAGE);
  expect(resolved.expo.splash.image).toBe(SPLASH_IMAGE);
  expect(appJson.expo.splash.imageWidth).toBe(SPLASH_WIDTH);
  expect(resolved.expo.splash.imageWidth).toBe(SPLASH_WIDTH);
  expect((SPLASH_WIDTH * SPLASH_PNG.height) / SPLASH_PNG.width).toBe(145);
});

test("the old flarecare-splash picture is gone and unreferenced", () => {
  expect(fs.existsSync(path.join(mobileRoot, "assets", "putty logo", "flarecare-splash"))).toBe(false);

  for (const rel of splashConfigFiles) {
    expect(read(rel)).not.toContain("flarecare-splash");
  }

  const drawableHits = walk(resRoot).filter((file) => {
    const rel = path.relative(resRoot, file);
    return rel.includes("flarecare-splash") || fs.readFileSync(file, "utf8").includes("flarecare-splash");
  });
  expect(drawableHits).toEqual([]);
});

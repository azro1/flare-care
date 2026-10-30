import { dashboardSnapshotByUserId } from "./dashboardSnapshotCache";

/** Same fixed point the old home greeting used. */
const WEATHER_LAT = 51.5074;
const WEATHER_LON = -0.1278;

export type WeatherMeta = {
  city: string;
  temp: number | null;
  desc: string;
  icon?: string | null;
};

let cachedWeather: WeatherMeta | null = null;

export function getCachedWeather(userId?: string): WeatherMeta | null {
  if (userId) {
    const saved = dashboardSnapshotByUserId[userId]?.weatherMeta;
    if (saved) return saved;
  }
  return cachedWeather;
}

function rememberWeather(meta: WeatherMeta | null) {
  cachedWeather = meta;
}

export function storeWeatherOnSnapshot(userId: string, meta: WeatherMeta) {
  const snap = dashboardSnapshotByUserId[userId];
  if (!snap) return;
  snap.weatherMeta = meta;
  snap.weather = "Connected";
}

/** City, description, temperature, and icon. Null when the fetch fails. */
export async function fetchWeatherMeta(): Promise<WeatherMeta | null> {
  try {
    const apiBase =
      process.env.EXPO_PUBLIC_API_BASE_URL ||
      (process.env.EXPO_PUBLIC_SUPABASE_URL ? `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1` : "") ||
      process.env.EXPO_PUBLIC_WEB_API_BASE_URL ||
      "";
    if (!apiBase || !apiBase.includes("/functions/v1")) return cachedWeather;
    const weatherRes = await fetch(`${apiBase}/weather?lat=${WEATHER_LAT}&lon=${WEATHER_LON}`);
    if (!weatherRes.ok) return cachedWeather;
    const weatherJson = await weatherRes.json();
    if (!weatherJson?.city || weatherJson?.temp == null) return cachedWeather;
    const meta: WeatherMeta = {
      city: weatherJson.city,
      temp: weatherJson.temp,
      desc: weatherJson.desc ?? weatherJson.main ?? "Weather",
      icon: weatherJson.icon ?? null,
    };
    rememberWeather(meta);
    return meta;
  } catch {
    return cachedWeather;
  }
}

// GET /api/weather?k=<destination key> (v1.23): the weather now at both ends of a destination hero's line, Colombo and
// the destination's city (its geo in the site data). From MET Norway's Locationforecast: free, also for business use,
// under CC BY 4.0 (credited in the site's footer), and asking for an identifying User-Agent. Each place is fetched at
// most every 30 minutes (the host's cache), so the page "checks for real updates" without loading MET Norway.
// The visitor's browser talks only to this site; MET Norway gets nothing about the visitor, only a city's coordinates.
// Answers {from: {t, kind}, to: {t, kind}} or an error; the page then keeps the typical weather for the month.
const TTL = 1800, API = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': status === 200 ? 'public, max-age=600' : 'no-store'}});

// The places come from the site's own data (index.html › #site-data), read at most every 10 minutes.
let places = null, placesAt = 0;
async function sitePlaces(env, url) {
  if (places && Date.now() - placesAt < 600000) return places;
  const home = new Request(new URL('/', url));
  const res = env.ASSETS ? await env.ASSETS.fetch(home) : await fetch(home);
  const m = (await res.text()).match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no site data');
  const data = JSON.parse(m[1]);
  places = {home: data.home, dests: Object.fromEntries(data.destinations.filter(d => d.geo).map(d => [d.key, d.geo]))};
  placesAt = Date.now();
  return places;
}
// MET Norway's symbol codes, in the page's few kinds of weather.
export function kindOf(code) {
  const night = /_night$/.test(code || ''), c = String(code || '').replace(/_(day|night|polartwilight)$/, '');
  if (/thunder/.test(c)) return 'thunder';
  if (/snow|sleet/.test(c)) return 'snow';
  if (/rain|drizzle/.test(c)) return 'rain';
  if (c === 'fog') return 'fog';
  if (c === 'cloudy') return 'cloud';
  if (c === 'partlycloudy') return 'partly';
  if (c === 'clearsky' || c === 'fair') return night ? 'moon' : 'sun';
  return null;
}
async function now(place, ua, env, waitUntil) {
  const url = `${env.WEATHER_API || API}?lat=${(+place.lat).toFixed(4)}&lon=${(+place.lon).toFixed(4)}`;
  const cache = globalThis.caches && caches.default, key = new Request(url);
  let r = cache && await cache.match(key);
  if (!r) {
    const live = await fetch(url, {headers: {'User-Agent': ua, Accept: 'application/json'}});
    if (!live.ok) throw new Error('MET Norway answered ' + live.status);
    r = new Response(await live.text(), {headers: {'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL}`}});
    if (cache) waitUntil(cache.put(key, r.clone()));
  }
  const ts = (await r.json()).properties.timeseries[0], d = ts.data;
  const code = ((d.next_1_hours || d.next_6_hours || {}).summary || {}).symbol_code;
  const t = d.instant.details.air_temperature, kind = kindOf(code);
  if (typeof t !== 'number' || !kind) throw new Error('no reading');
  return {t: Math.round(t), kind, at: ts.time};
}
export async function onRequestGet({request, env, waitUntil}) {
  const url = new URL(request.url), k = url.searchParams.get('k') || '';
  if (!/^[a-z]{2,12}$/.test(k)) return json({error: 'Unknown destination.'}, 400);
  let p; try { p = await sitePlaces(env, url); } catch { return json({error: 'The weather is not available right now.'}, 503); }
  const g = p.dests[k];
  if (!g || !p.home) return json({error: 'Unknown destination.'}, 404);
  // MET Norway asks each site to name itself and give a way to reach it: the site's own address.
  const ua = `edventure-site/1.0 ${url.origin}`, wait = waitUntil || (() => {});
  try {
    const [from, to] = await Promise.all([now(p.home, ua, env, wait), now(g, ua, env, wait)]);
    return json({from, to, source: 'MET Norway'});
  } catch { return json({error: 'The weather is not available right now.'}, 503); }
}

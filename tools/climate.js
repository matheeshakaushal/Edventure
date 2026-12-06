#!/usr/bin/env node
/* edventure typical weather (v1.23). Fetches NASA POWER's long-term climate averages for Colombo (site.json › home)
   and each destination's city (its geo), and writes them into content/ as `climate`:
     node tools/climate.js [key ...]
   Each month is [average °C, rain mm a day, cloud %]. Only the average is used: NASA's "max" and "min" are the
   month's extremes, and its grid squares over coasts and islands (Malta, Singapore) narrow the daily range. The
   destination hero shows this month's average and its weather where live weather isn't available. Run it again after changing a destination's city. Needs power.larc.nasa.gov.
   Data: NASA Langley Research Center (LaRC) POWER Project, funded through the NASA Earth Science/Applied Science
   Program (public, credited in the site's footer). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'content/destinations');
const only = process.argv.slice(2);
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const API = (lat, lon) => `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,PRECTOTCORR,CLOUD_AMT&community=RE&latitude=${lat}&longitude=${lon}&format=JSON`;

async function climate(geo) {
  for (let tries = 0; ; tries++) {
    try {
      const r = await fetch(API(geo.lat, geo.lon), {headers: {'User-Agent': 'edventure-site-build/1.0'}});
      if (!r.ok) throw new Error('NASA POWER answered ' + r.status);
      const p = (await r.json()).properties.parameter;
      return {
        city: geo.city, source: 'NASA POWER climatology (MERRA-2)', fetched: new Date().toISOString().slice(0, 10),
        months: MONTHS.map(m => [Math.round(p.T2M[m]), Math.round(p.PRECTOTCORR[m] * 10) / 10, Math.round(p.CLOUD_AMT[m])])
      };
    } catch (e) { if (tries >= 2) throw e; await new Promise(r => setTimeout(r, 2000 * (tries + 1))); }
  }
}
// Writes a field into a content file, keeping its key order (after `after`, or at the end).
function write(file, key, value, after) {
  const raw = fs.readFileSync(file, 'utf8'), d = JSON.parse(raw), out = {};
  for (const [k, v] of Object.entries(d)) { if (k === key) continue; out[k] = v; if (k === after) out[key] = value; }
  if (!(key in out)) out[key] = value;
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
}

(async () => {
  const sitePath = path.join(ROOT, 'content/site.json'), site = JSON.parse(fs.readFileSync(sitePath, 'utf8'));
  if (!only.length || only.includes('home')) {
    const c = await climate(site.home);
    const home = Object.assign({}, site.home, {climate: c});
    write(sitePath, 'home', home, 'contact');
    console.log('home', site.home.city, c.months[new Date().getMonth()]);
  }
  for (const f of fs.readdirSync(DIR).sort()) {
    const file = path.join(DIR, f), d = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!d.geo || (only.length && !only.includes(d.key))) continue;
    const c = await climate(d.geo);
    write(file, 'climate', c, 'geo');
    console.log(d.key.padEnd(7), d.geo.city.padEnd(14), JSON.stringify(c.months[new Date().getMonth()]));
  }
})().catch(e => { console.error('Could not fetch the climate data:', e.message); process.exit(1); });

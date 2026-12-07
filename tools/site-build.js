/* edventure site build, shared (v1.18)
   Turns content (the files in content/) into the generated parts of the site: the hero scenes, the site data
   (#site-data), the meta description, the footer's destination links, section text (data-c), switched-off sections
   (data-c-off), guides.json (each destination's student guide, fetched only when its page opens, v1.21), robots.txt
   and sitemap.xml. No file access here, so the same code runs in Node (tools/build.js) and
   in the browser (the hosted admin, which builds index.html into each draft it saves). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./content-rules.js'));
  else root.EdvSiteBuild = factory(root.EdvRules);
})(typeof self !== 'undefined' ? self : this, function (rules) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  // The owner's logo (v1.23), written by tools/logo.js: never edit it by hand. Its lettering takes currentColor (the
  // .wordmark's --logo-ink: black on light, white on dark); the two marks keep their own colours.
  /* logo:start */ const LOGO = {"viewBox":"0 0 3954 1137","body":"<g fill=\"currentColor\"><g transform=\"translate(0.000000,1137.000000) scale(0.250000,-0.250000)\" fill=\"currentColor\"><path d=\"M3315 4389 c-2 -1 -3 -234 -3 -517 0 -284 -1 -516 -3 -518 -2 -1 -11\n10 -21 25 -71 109 -205 202 -358 249 -23 7 -64 15 -96 20 -18 2 -40 5 -50 7\n-24 3 -168 4 -198 0 -70 -8 -130 -20 -176 -36 -7 -2 -17 -5 -24 -7 -7 -2 -19\n-6 -28 -10 -9 -3 -20 -8 -24 -10 -64 -25 -159 -85 -214 -133 -118 -103 -209\n-242 -254 -387 -4 -12 -8 -26 -10 -30 -10 -26 -29 -118 -37 -180 -6 -42 -8\n-266 -2 -294 1 -5 3 -20 5 -32 4 -32 17 -98 26 -130 14 -49 15 -52 20 -66 59\n-167 151 -302 272 -399 67 -54 93 -70 201 -122 58 -28 176 -55 269 -61 24 -2\n126 -2 144 0 9 1 29 3 44 4 28 3 59 9 104 21 145 38 304 145 390 262 15 21 25\n27 26 17 0 -2 2 -17 4 -32 1 -15 3 -37 5 -48 1 -11 2 -24 3 -28 2 -13 6 -50 8\n-74 1 -12 3 -26 4 -32 1 -5 2 -17 4 -26 1 -9 4 -17 5 -19 2 -2 75 -3 163 -2\nl160 1 0 1294 0 1294 -178 1 c-98 1 -180 0 -181 -2z m-497 -1051 c31 -3 77\n-12 109 -22 14 -5 25 -9 54 -22 7 -3 16 -6 19 -8 3 -1 10 -4 14 -7 125 -79\n188 -152 244 -285 37 -87 56 -221 48 -340 -6 -102 -29 -197 -60 -259 -4 -5 -6\n-12 -6 -14 0 -7 -41 -74 -62 -102 -61 -79 -130 -131 -232 -173 -74 -30 -234\n-43 -314 -25 -179 42 -299 135 -382 297 -9 18 -18 38 -19 43 -1 5 -6 19 -11\n31 -44 117 -51 319 -15 460 9 39 15 56 22 69 3 5 5 12 5 15 0 7 27 63 45 91\n56 92 130 159 221 201 15 7 31 15 35 16 24 13 97 30 137 34 13 1 24 3 24 3 2\n2 94 0 124 -3z\"/><path d=\"M9371 4067 c-2 -5 -7 -35 -9 -67 -3 -32 -7 -64 -8 -72 -1 -8 -4 -36\n-6 -62 -2 -26 -5 -53 -6 -60 -1 -7 -3 -23 -4 -36 -1 -13 -4 -40 -6 -60 -3 -20\n-5 -49 -7 -64 -1 -15 -2 -29 -3 -29 -1 -1 -69 -1 -153 -1 -122 0 -153 -1 -157\n-5 -3 -4 -4 -50 -3 -151 l1 -146 154 -1 c84 -1 155 -2 157 -4 2 -2 3 -236 3\n-521 0 -605 -1 -579 46 -711 34 -95 137 -199 226 -229 6 -2 18 -6 27 -10 28\n-10 77 -23 113 -29 35 -6 417 -13 438 -7 10 2 10 2 10 148 0 124 -1 147 -6\n152 -5 5 -23 6 -103 6 -251 0 -316 19 -360 102 -30 57 -30 60 -30 610 l1 490\n255 1 c200 1 255 2 255 6 1 75 0 293 -2 295 -2 1 -115 2 -253 3 -138 0 -252 1\n-254 1 -2 0 -3 101 -3 224 0 123 -1 226 -2 230 -5 11 -304 9 -311 -3z\"/><path d=\"M772 3653 c-89 -12 -204 -40 -243 -61 -4 -2 -23 -11 -43 -20 -132\n-61 -255 -169 -334 -294 -26 -40 -26 -40 -48 -86 -12 -23 -22 -45 -24 -49 -10\n-18 -38 -105 -48 -147 -14 -60 -16 -70 -20 -104 -2 -19 -6 -40 -8 -48 -5 -18\n-5 -270 0 -280 2 -4 6 -24 8 -44 2 -20 6 -45 8 -55 3 -11 7 -31 11 -45 3 -14\n8 -34 11 -44 18 -56 24 -72 33 -92 5 -12 12 -28 16 -36 3 -8 7 -17 9 -20 2 -3\n8 -15 14 -26 6 -11 12 -24 15 -28 71 -114 130 -181 219 -248 22 -17 41 -30 42\n-30 1 0 10 -5 19 -12 21 -14 100 -55 115 -60 6 -2 20 -7 32 -12 12 -5 27 -10\n34 -12 55 -16 73 -20 108 -27 37 -8 72 -12 112 -15 23 -2 137 -2 156 0 9 1 29\n3 44 4 47 4 102 16 176 38 37 11 123 50 156 72 9 5 18 11 20 12 62 31 187 156\n244 244 15 24 62 116 62 122 0 3 3 10 6 17 15 32 23 69 13 69 -54 1 -352 0\n-353 -1 0 0 -7 -14 -14 -29 -28 -58 -74 -115 -124 -155 -21 -16 -78 -51 -85\n-51 -2 0 -9 -3 -14 -6 -69 -36 -246 -46 -347 -20 -165 42 -302 177 -359 350\n-20 61 -40 178 -32 191 3 4 144 5 691 6 l688 1 5 26 c14 76 2 284 -23 382 -12\n45 -17 61 -34 107 -83 218 -293 423 -488 475 -7 2 -16 5 -22 7 -25 10 -104 27\n-146 31 -15 2 -32 4 -36 5 -23 4 -184 3 -222 -2z m194 -301 c172 -20 316 -128\n384 -290 12 -28 28 -90 32 -122 7 -63 7 -59 -3 -62 -16 -3 -1008 -2 -1014 2\n-5 2 -5 9 1 40 47 260 245 430 506 436 25 0 47 1 48 2 1 1 4 1 8 0 3 -2 20 -4\n38 -6z\"/><path d=\"M6184 3653 c-89 -12 -204 -40 -243 -61 -4 -2 -23 -11 -43 -20 -132\n-61 -255 -169 -334 -294 -26 -40 -26 -40 -48 -86 -12 -23 -22 -45 -24 -49 -25\n-47 -60 -181 -73 -281 -8 -55 -7 -270 1 -322 8 -59 23 -128 34 -164 18 -56 24\n-72 33 -92 5 -12 12 -28 16 -36 3 -8 7 -17 9 -20 2 -3 8 -15 14 -26 6 -11 12\n-24 15 -28 71 -114 130 -181 219 -248 22 -17 41 -30 42 -30 1 0 10 -5 19 -12\n21 -14 100 -55 115 -60 6 -2 20 -7 32 -12 12 -5 27 -10 34 -12 55 -16 73 -20\n108 -27 37 -8 72 -12 112 -15 23 -2 137 -2 156 0 9 1 29 3 44 4 47 4 102 16\n176 38 37 11 123 50 156 72 9 5 18 11 20 12 62 31 187 156 244 244 15 24 62\n116 62 122 0 3 3 10 6 17 15 32 23 69 13 69 -54 1 -352 0 -353 -1 0 0 -7 -14\n-14 -29 -28 -58 -74 -115 -124 -155 -21 -16 -78 -51 -85 -51 -2 0 -9 -3 -14\n-6 -69 -36 -246 -46 -347 -20 -165 42 -302 177 -359 350 -20 61 -40 178 -32\n191 3 4 144 5 691 6 l688 1 5 26 c14 76 2 284 -23 382 -12 45 -17 61 -34 107\n-83 218 -293 423 -488 475 -7 2 -16 5 -22 7 -25 10 -104 27 -146 31 -15 2 -32\n4 -36 5 -23 4 -184 3 -222 -2z m194 -301 c172 -20 316 -128 384 -290 12 -28\n28 -90 32 -122 7 -63 7 -59 -3 -62 -16 -3 -1008 -2 -1014 2 -5 2 -5 9 1 40 47\n260 245 430 506 436 25 0 47 1 48 2 1 1 4 1 8 0 3 -2 20 -4 38 -6z\"/><path d=\"M8179 3658 c0 -1 -13 -2 -27 -4 -51 -4 -85 -11 -146 -30 -38 -11\n-109 -44 -137 -63 -7 -5 -14 -9 -15 -9 -2 0 -14 -8 -27 -19 -69 -52 -114 -100\n-160 -170 -16 -24 -30 -42 -31 -40 -2 2 -4 28 -6 59 -3 60 -3 70 -7 122 -2 19\n-4 49 -5 68 -1 26 -3 35 -9 39 -7 5 -314 6 -319 1 -1 -2 -3 -1389 -2 -1807 0\n-5 344 -8 358 -3 5 3 6 53 6 507 0 499 1 570 8 593 2 7 5 20 6 30 4 27 20 84\n32 110 92 210 259 317 478 307 204 -9 339 -125 386 -331 15 -68 15 -83 17\n-652 0 -306 2 -558 3 -561 1 -4 40 -5 181 -4 l179 1 1 542 c2 688 -1 742 -51\n882 -5 13 -10 29 -12 36 -7 21 -49 103 -69 132 -45 69 -117 137 -181 172 -84\n47 -156 70 -264 86 -31 4 -183 10 -187 6z\"/><path d=\"M13096 3653 c-63 -8 -118 -20 -158 -34 -7 -2 -18 -5 -25 -7 -8 -2\n-16 -5 -18 -8 -3 -2 -8 -4 -11 -4 -8 0 -98 -44 -123 -61 -88 -58 -178 -154\n-217 -232 -14 -26 -18 -22 -22 25 -1 19 -3 42 -4 52 -1 10 -3 32 -4 50 -1 18\n-3 38 -4 46 -3 33 -6 76 -8 100 -1 18 -4 28 -9 31 -7 5 -314 6 -319 1 -1 -2\n-3 -1389 -2 -1807 0 -5 344 -8 358 -3 5 3 6 50 6 479 0 263 1 492 2 511 5 86\n28 171 65 240 70 129 188 208 351 234 20 4 41 7 46 8 6 1 56 3 112 4 56 1 103\n3 104 5 1 1 2 85 3 187 1 186 1 186 -8 188 -14 3 -68 1 -115 -5z\"/><path d=\"M13924 3653 c-89 -12 -204 -40 -243 -61 -4 -2 -23 -11 -43 -20 -132\n-61 -255 -169 -334 -294 -26 -40 -26 -40 -48 -86 -12 -23 -22 -45 -24 -49 -25\n-47 -60 -181 -73 -281 -8 -55 -7 -270 1 -322 8 -59 23 -128 34 -164 18 -56 24\n-72 33 -92 5 -12 12 -28 16 -36 3 -8 7 -17 9 -20 2 -3 8 -15 14 -26 6 -11 12\n-24 15 -28 71 -114 130 -181 219 -248 22 -17 41 -30 42 -30 1 0 10 -5 19 -12\n21 -14 100 -55 115 -60 6 -2 20 -7 32 -12 12 -5 27 -10 34 -12 55 -16 73 -20\n108 -27 37 -8 72 -12 112 -15 23 -2 137 -2 156 0 9 1 29 3 44 4 47 4 102 16\n176 38 37 11 123 50 156 72 9 5 18 11 20 12 62 31 187 156 244 244 15 24 62\n116 62 122 0 3 3 10 6 17 15 32 23 69 13 69 -54 1 -352 0 -353 -1 0 0 -7 -14\n-14 -29 -28 -58 -74 -115 -124 -155 -21 -16 -78 -51 -85 -51 -2 0 -9 -3 -14\n-6 -69 -36 -246 -46 -347 -20 -165 42 -302 177 -359 350 -20 61 -40 178 -32\n191 3 4 144 5 691 6 l688 1 5 26 c14 76 2 284 -23 382 -12 45 -17 61 -34 107\n-83 218 -293 423 -488 475 -7 2 -16 5 -22 7 -25 10 -104 27 -146 31 -15 2 -32\n4 -36 5 -23 4 -184 3 -222 -2z m194 -301 c172 -20 316 -128 384 -290 12 -28\n28 -90 32 -122 7 -63 7 -59 -3 -62 -16 -3 -1008 -2 -1014 2 -5 2 -5 9 1 40 47\n260 245 430 506 436 25 0 47 1 48 2 1 1 4 1 8 0 3 -2 20 -4 38 -6z\"/><path d=\"M3731 3613 c-8 -2 -9 -6 -3 -16 2 -4 6 -14 9 -23 3 -9 9 -23 12 -32\n3 -9 9 -23 12 -32 3 -9 9 -23 12 -32 3 -9 9 -23 12 -32 3 -9 9 -24 13 -34 4\n-10 9 -25 12 -33 4 -8 9 -23 12 -32 4 -9 10 -24 13 -33 3 -9 9 -23 12 -32 3\n-9 9 -23 12 -32 3 -9 9 -23 12 -32 3 -9 8 -23 11 -31 4 -8 9 -23 12 -32 4 -9\n9 -23 12 -31 3 -8 8 -22 12 -32 4 -10 10 -25 13 -34 3 -9 8 -21 11 -28 3 -7 9\n-24 14 -38 14 -40 20 -55 24 -63 2 -4 6 -16 10 -27 4 -11 12 -33 19 -50 6 -16\n14 -37 17 -45 3 -8 9 -23 12 -32 4 -9 9 -24 12 -32 4 -8 9 -23 12 -32 10 -26\n18 -48 24 -63 6 -18 15 -41 24 -64 4 -10 10 -25 13 -34 3 -9 9 -23 12 -32 3\n-9 8 -22 11 -30 6 -18 15 -41 24 -64 4 -10 9 -25 12 -33 8 -21 17 -45 24 -62\n3 -8 11 -30 18 -49 23 -61 25 -66 30 -78 3 -7 9 -24 14 -38 14 -40 20 -55 24\n-63 2 -4 6 -15 10 -24 10 -27 18 -48 24 -64 3 -8 8 -23 12 -32 3 -9 9 -25 12\n-34 9 -22 17 -45 24 -64 14 -38 19 -50 26 -66 l8 -17 212 0 212 0 8 17 c4 9\n10 25 14 34 14 38 18 50 24 64 3 8 8 23 12 33 4 10 9 25 12 33 4 8 9 22 12 31\n3 9 9 23 12 32 3 9 9 23 12 32 3 9 9 23 12 32 3 9 9 23 12 32 3 9 8 23 12 31\n3 8 8 23 12 33 4 10 9 25 12 33 4 8 9 22 12 31 3 9 9 23 12 32 3 9 9 23 12 32\n3 9 8 23 12 31 3 8 8 23 12 32 3 9 8 24 12 32 3 8 8 23 12 32 3 9 9 24 12 33\n3 9 9 24 12 33 4 9 9 24 12 32 8 19 16 42 24 64 4 9 9 23 12 31 3 8 8 21 11\n30 3 9 9 23 12 32 3 9 9 23 12 32 3 9 9 24 13 33 8 22 16 45 24 64 3 8 8 23\n12 32 3 9 8 24 12 32 3 8 8 22 11 31 3 9 9 23 12 32 3 9 9 24 13 33 3 9 9 24\n12 33 3 9 9 23 12 32 3 9 9 23 12 32 3 9 9 24 12 33 4 9 9 23 12 31 3 8 8 22\n12 32 9 23 18 46 24 64 3 8 8 22 12 31 3 9 8 24 12 32 3 8 8 23 12 32 3 9 8\n24 12 32 3 8 8 23 12 32 3 9 9 24 12 33 3 9 9 23 12 32 3 9 9 23 12 32 3 9 9\n23 12 31 3 8 9 25 14 36 14 35 25 33 -178 33 -199 0 -185 3 -198 -34 -4 -13\n-12 -34 -16 -46 -5 -12 -10 -27 -12 -34 -2 -7 -7 -22 -12 -34 -5 -12 -13 -35\n-18 -50 -21 -62 -34 -97 -42 -118 -5 -12 -10 -28 -12 -35 -2 -7 -5 -15 -7 -18\n-2 -3 -5 -9 -6 -15 -1 -5 -9 -28 -17 -50 -8 -22 -16 -45 -18 -52 -2 -7 -7 -22\n-12 -34 -8 -22 -23 -62 -42 -118 -5 -15 -13 -38 -18 -50 -5 -12 -13 -35 -18\n-50 -5 -15 -16 -46 -24 -68 -8 -22 -16 -44 -17 -50 -1 -5 -4 -12 -6 -15 -2 -3\n-5 -11 -7 -18 -3 -11 -19 -57 -39 -109 -3 -9 -7 -21 -9 -28 -2 -7 -7 -22 -12\n-34 -8 -22 -23 -62 -42 -118 -5 -15 -13 -38 -18 -50 -5 -12 -10 -28 -12 -35\n-2 -7 -5 -15 -7 -18 -2 -3 -5 -9 -6 -15 -1 -5 -9 -28 -17 -50 -8 -22 -16 -44\n-17 -50 -1 -5 -5 -14 -8 -18 -3 -4 -5 -12 -5 -16 0 -26 -18 -27 -24 -1 -2 7\n-7 23 -12 35 -5 12 -10 27 -12 34 -2 7 -10 30 -18 52 -32 89 -39 109 -42 120\n-2 7 -7 22 -12 34 -5 12 -10 27 -12 34 -2 7 -6 20 -10 30 -16 41 -47 131 -50\n143 -2 7 -5 15 -7 18 -2 3 -5 10 -6 15 -1 6 -12 36 -23 68 -12 32 -22 63 -23\n68 -1 6 -4 12 -6 15 -2 3 -5 11 -7 18 -2 7 -7 23 -12 35 -5 12 -10 27 -12 34\n-2 7 -10 30 -18 52 -8 22 -18 52 -22 66 -5 14 -11 30 -13 34 -2 4 -6 13 -7 20\n-2 7 -7 22 -12 34 -5 12 -10 27 -12 34 -3 11 -10 31 -42 120 -8 22 -16 45 -18\n52 -2 7 -7 22 -12 34 -5 12 -10 27 -12 34 -2 7 -10 30 -18 52 -33 93 -39 109\n-42 122 -6 24 0 24 -198 23 -99 0 -183 -1 -187 -2z\"/><path d=\"M10307 3613 c-4 -1 -7 -4 -7 -6 -1 -166 1 -1167 2 -1181 6 -82 14\n-127 42 -232 2 -7 7 -22 12 -34 5 -12 10 -25 11 -29 17 -57 93 -164 154 -218\n60 -53 165 -110 231 -125 8 -2 19 -5 26 -7 54 -19 153 -27 276 -24 30 1 123\n18 168 31 146 42 312 172 364 287 15 32 18 23 24 -93 0 -7 2 -29 3 -50 7 -91\n8 -107 7 -116 0 -5 2 -11 5 -13 9 -5 323 -4 323 2 1 418 -1 1805 -2 1807 -5 4\n-346 4 -354 0 -8 -4 -8 -17 -8 -527 0 -536 0 -540 -10 -595 -37 -191 -143\n-326 -312 -396 -91 -38 -278 -37 -352 1 -5 2 -16 8 -26 12 -46 20 -93 58 -126\n102 -17 21 -54 89 -54 98 0 3 -2 11 -6 18 -13 32 -23 77 -30 133 -2 15 -4 280\n-4 589 0 541 0 561 -7 565 -8 4 -336 5 -350 1z\"/><path d=\"M11497 1413 c-10 -2 -10 -2 -10 -39 0 -12 0 -24 1 -26 0 -2 25 -4 59\n-5 l59 -1 1 -510 c0 -280 2 -510 3 -512 5 -4 72 -3 75 1 4 6 4 1091 0 1091\n-26 1 -181 2 -188 1z\"/><path d=\"M12999 1411 c-6 -4 -9 -1076 -3 -1087 5 -9 54 -9 60 0 2 3 4 40 3 85\n0 43 0 80 2 81 1 1 7 -6 13 -17 71 -122 179 -183 322 -182 244 3 411 228 370\n500 -24 158 -132 292 -262 325 -9 2 -24 6 -33 9 -32 8 -136 6 -175 -4 -85 -23\n-170 -84 -199 -143 -7 -14 -16 -22 -22 -22 -1 0 -1 102 -1 226 0 124 -1 227\n-3 228 -3 4 -67 5 -72 1z m444 -361 c130 -26 219 -128 241 -276 8 -54 2 -152\n-12 -177 -2 -5 -4 -11 -4 -15 0 -10 -28 -67 -46 -93 -141 -197 -455 -149 -535\n83 -13 38 -21 166 -13 214 0 4 2 17 4 28 3 21 24 80 32 90 3 3 6 9 7 12 10 25\n66 78 108 101 62 35 146 47 218 33z\"/><path d=\"M14749 1413 c-10 -2 -10 -2 -10 -39 0 -12 0 -24 1 -26 0 -2 25 -4 59\n-5 l59 -1 1 -510 c0 -280 2 -510 3 -512 5 -4 72 -3 75 1 4 6 4 1091 0 1091\n-26 1 -181 2 -188 1z\"/><path d=\"M10852 1120 c-156 -27 -278 -152 -304 -316 -3 -14 -5 -30 -6 -36 -4\n-20 -2 -124 2 -134 2 -6 4 -15 4 -21 0 -26 31 -106 57 -149 134 -218 457 -232\n597 -26 13 19 24 33 25 32 3 -3 2 -126 -1 -146 -1 -8 -3 -23 -4 -34 -4 -32\n-18 -77 -30 -98 -2 -3 -6 -10 -8 -14 -7 -17 -55 -59 -76 -68 -3 -2 -11 -5 -18\n-8 -18 -8 -53 -17 -76 -20 -11 -1 -26 -3 -34 -4 -18 -3 -115 -3 -142 0 -11 1\n-33 3 -48 4 -15 1 -35 3 -44 4 -65 9 -62 11 -61 -38 1 -28 6 -31 70 -36 26 -2\n54 -5 63 -7 21 -3 147 -3 168 0 9 2 30 4 46 6 171 21 256 114 275 297 4 38 4\n786 0 790 -2 2 -40 4 -58 2 -4 0 -5 -20 -5 -86 0 -70 -1 -86 -5 -86 -4 0 -7 5\n-8 11 -1 6 -8 20 -16 31 -51 79 -136 136 -221 148 -11 2 -24 4 -30 5 -27 4\n-78 2 -112 -3z m138 -74 c125 -24 210 -110 236 -238 8 -41 7 -152 -3 -199 -22\n-115 -101 -199 -215 -230 -40 -11 -118 -11 -158 -1 -291 74 -308 551 -24 659\n14 6 30 9 65 13 6 1 10 2 11 3 3 3 60 -1 88 -7z\"/><path d=\"M12306 1125 c0 0 -8 -2 -18 -3 -58 -7 -82 -14 -131 -37 -118 -56\n-196 -163 -219 -299 -6 -32 -8 -113 -5 -136 1 -4 3 -17 5 -28 16 -112 94 -229\n188 -281 75 -42 121 -54 208 -54 127 -1 216 33 294 113 29 28 80 100 80 110 0\n3 3 10 6 17 38 75 47 188 23 289 -30 130 -145 258 -259 288 -59 16 -83 20\n-129 21 -23 1 -42 1 -43 0z m86 -79 c26 -2 55 -10 78 -20 7 -3 15 -6 18 -8 64\n-27 130 -106 158 -189 25 -75 24 -202 -2 -254 -2 -4 -6 -14 -10 -23 -28 -84\n-123 -163 -218 -183 -100 -21 -209 3 -281 62 -34 28 -87 97 -87 113 0 3 -2 10\n-5 15 -32 61 -37 188 -11 267 53 158 185 239 360 220z\"/><path d=\"M14154 1113 c0 0 -12 -2 -26 -3 -68 -5 -82 -7 -87 -13 -10 -13 -4\n-78 7 -71 13 8 236 14 283 8 75 -10 133 -66 143 -137 6 -46 9 -103 5 -107 -1\n-1 -65 -2 -141 -2 -154 0 -237 -9 -256 -28 -2 -2 -6 -4 -10 -4 -20 0 -85 -57\n-103 -92 -38 -70 -37 -174 2 -245 14 -25 66 -75 91 -87 11 -5 25 -11 30 -14\n57 -28 199 -28 256 0 6 3 19 9 30 15 37 17 106 94 106 117 0 3 3 6 6 6 5 0 6\n-10 6 -65 0 -36 1 -67 3 -69 5 -8 53 -5 57 3 3 4 4 116 3 296 -1 289 -1 289\n-11 319 -31 100 -92 149 -210 168 -23 4 -181 8 -184 5z m326 -398 c6 -134 -8\n-206 -51 -264 -75 -101 -268 -116 -356 -28 -71 70 -63 200 16 256 25 17 46 27\n73 33 13 3 26 5 28 6 14 4 290 2 290 -3z\"/><path d=\"M10239 429 c-9 -2 -11 -15 -10 -68 0 -53 -5 -50 61 -48 l44 1 0 55\nc0 30 -1 56 -3 57 -2 3 -80 5 -92 3z\"/></g><g transform=\"translate(0.000000,1137.000000) scale(0.250000,-0.250000)\" fill=\"#B8D656\"><path d=\"M15600 4540 c-3 -2 -70 -4 -148 -6 -78 -1 -150 -3 -160 -3 -10 -1\n-37 -3 -60 -5 -83 -5 -98 -6 -110 -8 -7 -1 -26 -3 -44 -4 -18 -1 -46 -4 -64\n-6 -18 -3 -43 -5 -56 -7 -13 -1 -54 -6 -90 -12 -153 -23 -210 -33 -298 -56\n-65 -16 -81 -23 -61 -27 5 0 33 -7 63 -14 91 -20 144 -31 214 -42 22 -3 50 -8\n62 -10 12 -2 41 -6 64 -8 23 -3 43 -5 44 -6 1 -1 25 -3 52 -6 28 -3 55 -5 62\n-6 14 -2 47 -5 92 -8 18 -2 38 -3 46 -4 8 -1 34 -2 58 -4 24 -1 59 -3 78 -4\n40 -3 127 -6 177 -7 19 -1 35 -2 37 -3 1 -2 3 -36 4 -76 2 -70 5 -151 8 -186\n1 -9 2 -33 4 -54 3 -58 7 -93 11 -132 2 -10 4 -30 5 -44 1 -14 3 -32 4 -40 1\n-8 4 -28 6 -46 5 -45 11 -87 18 -122 3 -17 6 -34 6 -40 0 -5 3 -21 6 -35 3\n-15 8 -42 12 -61 9 -45 18 -86 24 -108 3 -10 6 -24 8 -32 2 -16 12 -32 16 -27\n1 1 4 11 6 21 2 11 8 38 13 60 5 22 13 55 17 74 3 19 8 43 11 53 2 11 5 30 7\n42 2 13 8 55 13 93 10 66 20 147 26 196 1 12 3 27 3 34 2 12 8 88 12 144 1 18\n4 76 7 130 2 54 5 120 6 146 1 26 3 96 4 154 2 106 2 106 -9 111 -11 5 -196 7\n-206 1z\"/></g><g transform=\"translate(0.000000,1137.000000) scale(0.250000,-0.250000)\" fill=\"#ED1C24\"><path d=\"M15018 4113 c0 0 -21 -2 -46 -3 -25 -1 -64 -2 -86 -4 -22 -1 -58 -3\n-80 -4 -22 -2 -46 -3 -54 -4 -8 0 -30 -2 -50 -4 -46 -3 -108 -9 -126 -12 -8\n-1 -27 -2 -42 -4 -15 -1 -33 -3 -40 -4 -7 -1 -21 -3 -32 -4 -54 -7 -172 -26\n-234 -38 -40 -7 -55 -11 -122 -26 -15 -4 -35 -8 -44 -9 -23 -4 -22 -11 3 -18\n44 -13 107 -27 159 -37 19 -4 43 -8 53 -11 11 -2 30 -5 44 -7 14 -2 49 -7 79\n-12 30 -4 70 -10 90 -12 20 -2 42 -5 50 -6 15 -2 32 -4 76 -8 48 -4 66 -6 99\n-8 38 -2 96 -6 119 -8 35 -3 112 -6 184 -8 41 -1 76 -3 77 -4 3 -2 5 -29 7\n-82 2 -60 5 -128 8 -178 2 -22 3 -46 4 -54 2 -43 9 -115 12 -138 0 -4 2 -22 4\n-40 5 -58 31 -238 44 -302 3 -14 8 -41 12 -60 4 -19 12 -56 18 -84 7 -27 12\n-54 13 -59 7 -64 62 177 89 393 18 147 25 209 28 254 1 17 3 44 4 60 1 17 3\n48 4 70 2 22 3 51 4 64 6 98 10 403 6 408 -3 2 -331 5 -334 3z\"/></g></g>"}; /* logo:end */
  const logoSymbol = () => `<svg class="logo-defs" width="0" height="0" aria-hidden="true" focusable="false"><symbol id="edv-logo" viewBox="${LOGO.viewBox}">${LOGO.body}</symbol></svg>`;
  const logoInline = (cls = 'logo') => `<svg class="${cls}" viewBox="${LOGO.viewBox}" aria-hidden="true" focusable="false">${LOGO.body}</svg>`;

/* The functions below sit at the left margin on purpose: their template literals are the page markup. */
/* ---------- Hero scenes (markup identical to the hand-written v1.17 hero) ---------- */
function sceneStyle(d) {
  const h = d.hero, l = h.landscape, v = [];
  if (l.placeholder) v.push(`--ph-day:${l.placeholder}`);
  if (l.night && l.placeholderNight) v.push(`--ph-night:${l.placeholderNight}`);
  if (h.mobileFocus) v.push(`--scene-mobile:${h.mobileFocus}`);
  if (h.accent) v.push(`--scene-accent:${h.accent}`);
  return v.length ? ` style="${esc(v.join(';'))}"` : '';
}
function scene(d, first) {
  const h = d.hero, l = h.landscape, s = h.students, k = d.key;
  const load = first ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const img = `<img src="assets/${l.file}-1600w.webp" srcset="assets/${l.file}-1600w.webp 1600w, assets/${l.file}-2048w.webp 2048w" sizes="100vw" width="${l.w}" height="${l.h}" alt="${esc(l.alt)}" ${load}>`;
  const land = l.night
    ? `<picture class="scene-landscape">
            <source data-dark media="not all" srcset="assets/${l.night}-1600w.webp 1600w, assets/${l.night}-2048w.webp 2048w" sizes="100vw">
            ${img}
          </picture>`
    : `<div class="scene-landscape">${img}</div>`;
  const second = h.secondary.type === 'link'
    ? `<a class="button scene-secondary" href="${esc(h.secondary.href)}">${esc(h.secondary.label)}</a>`
    : `<button class="button scene-secondary" type="button" data-tool="${h.secondary.tool}">${esc(h.secondary.label)}</button>`;
  return `        <article class="destination-scene" id="scene-panel-${k}" data-destination="${k}"${first ? ' data-load="true"' : ''} aria-labelledby="scene-${k}"${sceneStyle(d)}>
          ${land}
          <div class="scene-masthead">
            <h2 class="scene-title" id="scene-${k}">${esc(h.title)}</h2>
            <p class="scene-city">${esc(h.cityLine)}</p>
            <p class="scene-summary">${esc(h.summary)}</p>
          </div>
          <div class="scene-students"><img src="assets/${s.file}.webp" srcset="assets/${s.file}.webp ${s.w}w, assets/${s.file}-${s.large || 1536}w.webp ${s.large || 1536}w" sizes="(orientation: portrait) min(150vw, 1536px), (min-aspect-ratio: 17/10) and (min-height: 521px) min(140svh, 112vw, 1536px), min(121.1svh, 112vw, 1536px)" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" ${first ? 'decoding="async"' : 'loading="lazy" decoding="async"'}></div>
          <div class="scene-shade" aria-hidden="true"></div>
          <div class="scene-copy">
            <div class="actions"><a class="button scene-primary" href="#country/${k}">Explore destination</a>${second}</div>
          </div>
        </article>
`;
}

/* ---------- Site data for app.js ---------- */
function runtime(content) {
  const all = content.destinations;
  const europe = all.find(d => d.key === 'europe');
  const dest = d => {
    const landscape = d.hero?.landscape || d.pageHeader || (rules.isEuropean(d) ? (europe?.hero?.landscape || europe?.pageHeader) : null) || null;
    const f = d.facts;
    return {
      key: d.key, kind: d.kind, group: d.group, name: d.name, short: d.short, the: d.article ? d.article + ' ' : '',
      show: d.show, desc: d.menuQuestion, intro: d.intro, cities: d.cities.join(' · '),
      currency: d.currency.label, currencyCode: d.currency.code, ask: d.askBeforeApply, visa: d.visa,
      official: d.official.map(({label, url, kind}) => ({label, url, kind})),
      facts: {ug: f.ug.text, pg: f.pg.text, intakes: f.intakes.text, ugShort: f.ug.short, pgShort: f.pg.short, ugY: f.ug.years, pgY: f.pg.years, main: f.intakes.main, some: f.intakes.some},
      page: d.page || {}, landscape: landscape && {file: landscape.file, night: landscape.night || null, w: landscape.w, h: landscape.h},
      glance: d.glance && d.glance.light && d.glance.dark ? d.glance : null,
      life: d.life && d.life.light && d.life.dark ? d.life : null, family: d.family && d.family.light && d.family.dark ? d.family : null,
      menu: d.menu && d.menu.light && d.menu.dark ? d.menu : null,
      gallery: d.gallery, seoTitle: d.seo.title,
      // The hero line (v1.23): the city it measures to and its typical weather by month ([°C, rain mm a day, cloud %]).
      geo: d.geo ? {city: d.geo.city, lat: d.geo.lat, lon: d.geo.lon, months: d.climate && d.climate.city === d.geo.city ? d.climate.months : null, tz: (d.guide && d.guide.timeZone) || null} : null
    };
  };
  const live = rules.live(content);
  // European countries follow Europe in every list, in their own order.
  const ordered = live.filter(d => !rules.isEuropean(d)).flatMap(d => d.key === 'europe' ? [d, ...live.filter(rules.isEuropean)] : [d]);
  if (!live.some(d => d.key === 'europe')) ordered.push(...live.filter(rules.isEuropean));
  const st = content.stories, sec = content.site.sections;
  return {
    v: 1,
    seoTitle: content.site.seo.title,
    contact: content.site.contact,
    home: (h => h ? {name: h.name, city: h.city, lat: h.lat, lon: h.lon, months: h.climate ? h.climate.months : null} : null)(content.site.home),
    destinations: ordered.map(dest),
    paused: all.filter(d => d.status === 'paused').map(d => ({key: d.key, name: d.name, the: d.article ? d.article + ' ' : ''})),
    off: Object.keys(sec).filter(id => sec[id].show === false),
    paths: content.site.paths, how: content.site.how, parents: content.site.parents,
    faq: content.faq, tools: content.tools,
    stories: {showSamples: st.showSamples, real: st.real.filter(s => s.consent && s.name && s.quote), samples: st.samples}
  };
}

/* ---------- Text pieces ---------- */
// More than six names would make a long description: name five, then count the rest.
const list = all => {
  const names = all.length > 6 ? [...all.slice(0, 5), `${all.length - 5} more destinations`] : all;
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};
function metaDescription(content) {
  const names = rules.live(content).filter(d => !rules.isEuropean(d) && d.show.page).map(d => `${d.article ? d.article + ' ' : ''}${d.short}`);
  return content.site.seo.description.replace('{destinations}', list(names));
}
// European countries are listed on the Europe page, so the footer names them only when Europe is not in the menu.
function footerLinks(data) {
  const europeListed = data.destinations.some(d => d.key === 'europe' && d.show.menu);
  const list = data.destinations.filter(d => d.show.menu && !(europeListed && d.group === 'europe')).map(d => `<a href="#country/${d.key}">${esc(d.name)}</a>`);
  // More than eight: two columns, filled down the first, then the second (v1.23, the owner's request).
  return list.length > 8 ? `<div class="foot-cols" style="--rows:${Math.ceil(list.length / 2)}">${list.join('')}</div>` : list.join('');
}
function sectionText(sec, part) {
  if (part === 'heading') return sec.accent ? `${esc(sec.heading)} <span class="accent">${esc(sec.accent)}</span>` : esc(sec.heading);
  return esc(sec[part] || '');
}

/* ---------- Writing index.html ---------- */
/* Business details (decision 51): in Book a consultation and the footer, only what the owner has filled in. Social
   pages come from Marketing and SEO (site.json › marketing.social), where search engines read them too. */
const CONTACT_ICON = {
  phone: '<path d="M5 4h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  facebook: '<path d="M14 8h2.5V4.5H14a3.5 3.5 0 0 0-3.5 3.5v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.8c0-.5.3-.8.8-.8Z"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8h.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.5 2.3-2.5s2.2.9 2.2 2.5v3"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
  tiktok: '<path d="M14 3.5v11a3.5 3.5 0 1 1-3.5-3.5M14 3.5c.5 2.6 2.3 4.2 5 4.5"/>',
  x: '<path d="M4.5 4h4.2l10.8 16h-4.2ZM19.5 4l-6.6 7.4M4.5 20l6.6-7.4"/>'
};
const SOCIAL_NAME = {facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok', x: 'X'};
const cicon = k => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${CONTACT_ICON[k]}</svg>`;
function contactItems(b) {
  const B = rules.business, out = B.phones(b).map(p => `<li>${cicon('phone')}<a href="tel:${esc(B.tel(p))}">${esc(p)}</a></li>`);
  if (b.email) out.push(`<li>${cicon('mail')}<a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>`);
  if (b.address) out.push(`<li>${cicon('pin')}${b.mapUrl ? `<a href="${esc(b.mapUrl)}" rel="noopener">${esc(b.address)}</a>` : `<span>${esc(b.address)}</span>`}</li>`);
  return out.join('');
}
function bookContact(content) {
  const b = content.site.business;
  return rules.business.any(b) ? `<ul class="contact-list book-contact" role="list" aria-label="Contact edventure">${contactItems(b)}</ul>` : '';
}
function footerContact(content) {
  const b = content.site.business || {}, m = content.site.marketing || {}, B = rules.business;
  const social = Object.keys(rules.SOCIAL).filter(k => m.social && m.social[k]);
  const hours = B.hoursLines(b), hol = B.holidays(b);
  if (!B.any(b) && !social.length && !hours.length) return '';
  return `<div class="foot-contact"><h2>Contact</h2>${B.any(b) ? `<ul class="contact-list" role="list">${contactItems(b)}</ul>` : ''}`
    + (hours.length ? `<p class="foot-hours">${cicon('clock')}<span><span class="sr-only">Opening hours: </span>${hours.map(esc).join('<br>')}</span></p>` : '')
    + (hol.length ? `<p class="foot-holiday" data-holidays="${esc(JSON.stringify(hol))}" hidden></p>` : '')
    + (social.length ? `<p class="foot-social">${social.map(k => `<a href="${esc(m.social[k])}" rel="noopener" aria-label="edventure on ${SOCIAL_NAME[k]}">${cicon(k)}</a>`).join('')}</p>` : '')
    + '</div>';
}
function between(html, name, inner) {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`index.html is missing the build:${name} markers`);
  return html.replace(re, (m, a, b) => a + inner + b);
}
function renderIndex(html, content) {
  const data = runtime(content);
  const scenes = rules.heroScenes(content);
  html = between(html, 'logo', logoSymbol());
  html = between(html, 'hero', '\n' + scenes.map((d, i) => scene(d, i === 0)).join('') + '        ');
  // "</" never appears inside the JSON, so it cannot close the script element early.
  html = between(html, 'data', `\n<script type="application/json" id="site-data">${JSON.stringify(data).replace(/<\//g, '<\\/')}</script>\n`);
  html = between(html, 'footer-destinations', footerLinks(data));
  html = between(html, 'book-contact', bookContact(content));
  html = between(html, 'footer-contact', footerContact(content));
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + esc(metaDescription(content)) + b);
  html = html.replace(/(<title>)[^<]*(<\/title>)/, (m, a, b) => a + esc(content.site.seo.title) + b);
  html = between(html, 'head', headTags(content, null));
  const sec = content.site.sections;
  html = html.replace(/(<(p|h2)\b[^>]*\bdata-c="(\w+)\.(eyebrow|heading|lede)"[^>]*>)([\s\S]*?)(<\/\2>)/g,
    (m, open, tag, id, part, inner, close) => sec[id] ? open + sectionText(sec[id], part) + close : m);
  html = html.replace(/(<(?:section|a|li)\b[^>]*\bdata-c-off="(\w+)")(?: data-off)?/g,
    (m, open, id) => open + (sec[id] && sec[id].show === false ? ' data-off' : ''));
  return html;
}
function robots(content) {
  const domain = content.site.seo.domain;
  return `User-agent: *\nDisallow: /admin/\nDisallow: /content/\nDisallow: /tools/\n${domain ? `Sitemap: https://${domain}/sitemap.xml\n` : ''}`;
}
function sitemap(content) {
  const domain = content.site.seo.domain;
  if (!domain) return null;
  const pages = ['', ...Object.values(pathsOf(content)).map(sl => sl + '/'), 'privacy'];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>https://${domain}/${p}</loc></url>`).join('\n')}\n</urlset>\n`;
}

// The student guides of the destinations visitors can open, kept out of index.html so the home page stays light.
// The owner's check dates and sources stay in content/.
function guides(content) {
  const out = {};
  for (const d of rules.live(content)) {
    if (!d.show.page || !d.guide) continue;
    const {checkedOn, source, ...g} = d.guide;
    const keep = Object.fromEntries(Object.entries(g).filter(([, v]) => Array.isArray(v) ? v.length : v));
    if (Object.keys(keep).length) out[d.key] = keep;
  }
  return JSON.stringify({v: 1, guides: out}) + '\n';
}

/* ---------- Search engines, sharing and marketing (v1.22) ----------
   The page head: its canonical address, Open Graph and X (Twitter) cards, structured data (schema.org), the
   owner's verification codes and, when a tracking ID is set, the settings track.js reads. Every value comes from
   checked content (IDs must match their exact format in content-rules.js) and is escaped. */
const SHARE_W = 1200, SHARE_H = 630;
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
const plain = t => String(t).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '$1');
function destDescription(d) {
  return (d.seo && d.seo.description) || `Study in ${d.article ? d.article + ' ' : ''}${d.name} from Sri Lanka: how to apply, typical course lengths and intakes, costs to plan, work rules and the official visa pages.`;
}
function headTags(content, d, opts = {}) {
  const site = content.site, m = site.marketing || {}, domain = site.seo.domain;
  const url = domain ? `https://${domain}/${d ? rules.slugOf(d) + '/' : ''}` : '';
  const abs = p => domain ? `https://${domain}/${p}` : p;
  const title = d ? (d.seo.title || `Study in ${d.article ? d.article + ' ' : ''}${d.name} from Sri Lanka | edventure`) : site.seo.title;
  const desc = d ? destDescription(d) : metaDescription(content);
  const image = abs((d && opts.shareImage && opts.shareImage(d)) || 'assets/og/edventure.jpg');
  const out = [];
  if (url) out.push(`<link rel="canonical" href="${esc(url)}">`);
  out.push(`<meta property="og:type" content="website">`, `<meta property="og:site_name" content="edventure">`, `<meta property="og:locale" content="en_GB">`,
    `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`);
  if (url) out.push(`<meta property="og:url" content="${esc(url)}">`);
  out.push(`<meta property="og:image" content="${esc(image)}">`, `<meta property="og:image:width" content="${SHARE_W}">`, `<meta property="og:image:height" content="${SHARE_H}">`,
    `<meta property="og:image:alt" content="${esc(d ? `Study in ${d.article ? d.article + ' ' : ''}${d.name}, with edventure` : 'edventure: plan your study abroad journey from Sri Lanka')}">`,
    `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${esc(image)}">`);
  for (const [k, v] of Object.entries(rules.VERIFY)) if (m.verify && m.verify[k] && v.re.test(m.verify[k])) out.push(`<meta name="${v.meta}" content="${esc(m.verify[k])}">`);
  // Structured data. The organisation is named by its brand: the legal name stays in the footer (CLAUDE.md).
  const social = Object.keys(rules.SOCIAL).map(k => m.social && m.social[k]).filter(Boolean);
  const org = {'@type': 'Organization', name: 'edventure', description: metaDescription(content), areaServed: {'@type': 'Country', name: 'Sri Lanka'}, address: {'@type': 'PostalAddress', addressCountry: 'LK'}};
  if (domain) Object.assign(org, {'@id': `https://${domain}/#organization`, url: `https://${domain}/`, logo: `https://${domain}/assets/logo/edventure-logo.png`});
  if (social.length) org.sameAs = social;
  const c = site.contact || {};
  const bz = site.business || {}, B = rules.business, phone = B.phones(bz)[0], email = bz.email || c.email;
  if (bz.address) org.address.streetAddress = bz.address;
  if (email || phone || c.whatsapp) org.contactPoint = Object.assign({'@type': 'ContactPoint', contactType: 'customer service', areaServed: 'LK', availableLanguage: ['en', 'si', 'ta']}, email ? {email} : {},
    phone ? {telephone: B.tel(phone)} : c.whatsapp ? {telephone: '+' + String(c.whatsapp).replace(/\D/g, '')} : {},
    B.hoursLines(bz).length ? {hoursAvailable: B.DAYS.filter(([k]) => bz.hours[k] && bz.hours[k].open && bz.hours[k].close && bz.hours[k].open < bz.hours[k].close).map(([k, name]) => ({'@type': 'OpeningHoursSpecification', dayOfWeek: name, opens: bz.hours[k].open, closes: bz.hours[k].close}))} : {});
  const graph = [org];
  const faq = list => ({'@type': 'FAQPage', mainEntity: list.map(f => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: plain([].concat(f.a).join(' '))}}))});
  if (!d) {
    graph.push(Object.assign({'@type': 'WebSite', name: 'edventure', inLanguage: 'en'}, domain ? {'@id': `https://${domain}/#website`, url: `https://${domain}/`, publisher: {'@id': `https://${domain}/#organization`}} : {}));
    if (content.faq && content.faq.length) graph.push(faq(content.faq));
  } else {
    if (domain) graph.push({'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Home', item: `https://${domain}/`}, {'@type': 'ListItem', position: 2, name: `Study in ${d.name}`, item: url}]});
    if (d.guide && d.guide.faq && d.guide.faq.length) graph.push(faq(d.guide.faq));
  }
  out.push(`<script type="application/ld+json">${json({'@context': 'https://schema.org', '@graph': graph})}</script>`);
  // Marketing tags: their settings, and track.js, which runs them only on the live address and after consent.
  if (rules.tracking(m)) {
    const cfg = {domain: domain || '', consent: m.consent !== false, text: m.consentText || ''};
    for (const [k, t] of Object.entries(rules.TRACKERS)) if (m[k] && t.re.test(m[k])) cfg[k] = m[k];
    out.push(`<script type="application/json" id="edv-track">${json(cfg)}</script>`, `<script src="track.js" defer></script>`);
  }
  return '\n' + out.join('\n') + '\n';
}

/* ---------- Pages for the host (v1.22) ----------
   tools/dist.js writes one page per destination at /<slug>/ (study-in-japan): its own title, description,
   canonical address, sharing cards and structured data, so search engines can find and list each destination.
   The page is the site itself, opened on that destination (window.EDV_ROUTE), with <base href="/"> so its files and
   links resolve from the root. The home page and these pages share window.EDV_PATHS, so links use clean addresses. */
function pathsOf(content) {
  return Object.fromEntries(runtime(content).destinations.filter(d => d.show.page).map(d => [d.key, rules.slugOf(content.destinations.find(x => x.key === d.key))]));
}
function withPaths(html, content) {
  const paths = pathsOf(content);
  // <base href="/">: files and links resolve from the root, whichever address the page shows (it changes in place).
  return html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/">\n<script>window.EDV_PATHS=${json(paths)};</script>`)
    // The hero's and the footer's links, written as #country/<key>, take the clean addresses too.
    .replace(/href="#country\/([a-z]+)"/g, (m, k) => paths[k] ? `href="/${paths[k]}/"` : m);
}
function landingPages(indexHtml, content, opts = {}) {
  const out = {}, data = runtime(content), base = withPaths(indexHtml, content);
  for (const r of data.destinations.filter(x => x.show.page)) {
    const d = content.destinations.find(x => x.key === r.key), L = r.landscape;
    const title = d.seo.title || `Study in ${d.article ? d.article + ' ' : ''}${d.name} from Sri Lanka | edventure`;
    let html = base.replace('<base href="/">', `<base href="/">\n<script>window.EDV_ROUTE=${json('country/' + d.key)};</script>`);
    html = html.replace(/(<title>)[^<]*(<\/title>)/, (x, a, b) => a + esc(title) + b);
    html = html.replace(/(<meta name="description" content=")[^"]*(")/, (x, a, b) => a + esc(destDescription(d)) + b);
    html = between(html, 'head', headTags(content, d, opts));
    // Its header photo first; the home hero's first scene waits (lazy) until someone opens the home page.
    if (L) html = html.replace('<!-- build:head -->', `<link rel="preload" as="image" href="assets/${L.file}-1600w.webp" imagesrcset="assets/${L.file}-1600w.webp 1600w, assets/${L.file}-2048w.webp 2048w" imagesizes="100vw" fetchpriority="high">\n<!-- build:head -->`);
    html = html.replace(/fetchpriority="high" decoding="async"/g, 'loading="lazy" decoding="async"')
      .replace(/(<div class="scene-students"><img )(?![^>]*loading=)/g, '$1loading="lazy" ');
    out[`${rules.slugOf(d)}/index.html`] = html;
  }
  return out;
}
function notFound(content) {
  const dests = runtime(content).destinations.filter(d => d.show.page && d.group !== 'europe');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found | edventure</title>
<link rel="preload" href="/assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/assets/logo/edventure-mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script>(function(){try{var t=localStorage.getItem('evtheme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();</script>
</head>
<body>
<main class="section not-found">
  <div class="wrap">
    <a class="wordmark" href="/" aria-label="edventure home">${logoInline()}</a>
    <svg class="nf-route" viewBox="0 0 240 90" width="240" height="90" aria-hidden="true" focusable="false"><path d="M12 72 C 70 66, 92 24, 228 20" stroke-dasharray="4 8"/><circle class="nf-from" cx="12" cy="72" r="7"/><circle class="nf-to" cx="228" cy="20" r="7"/></svg>
    <p class="eyebrow">Page not found</p>
    <h1>This route doesn’t lead anywhere.</h1>
    <p class="lede">The page may have moved, or the address may have a typing error. Start again from the home page, or choose a destination.</p>
    <div class="actions"><a class="button" href="/">Go to the home page</a><a class="button button-quiet" href="/#book">Book a consultation</a></div>
    <ul class="nf-links" role="list">${dests.map(d => `<li><a class="text-link" href="/${esc(rules.slugOf(content.destinations.find(x => x.key === d.key)))}/">Study in ${esc(d.the + d.name)}</a></li>`).join('')}</ul>
  </div>
</main>
</body>
</html>
`;
}

/* ---------- The privacy notice (v1.22, privacy.html) ----------
   Built from how the site actually works, so it stays true when the owner changes a setting: what the booking form
   collects, where requests go (contact settings), which tracking tools are set (marketing), what stays in the
   browser. The owner sets who to write to, how long requests are kept and an optional note (site.json › privacy).
   The company's legal name appears only in the page's footer, as on the home page. Relative links: it works at the
   site's root on a computer, on the host (served as /privacy) and in the demo. */
const TOOL_INFO = {
  gtm: ['Google Tag Manager', 'Google', 'Loads and manages the measuring tools below.'],
  ga4: ['Google Analytics', 'Google', 'Counts visits and which pages and destinations people read, so we know what helps.'],
  googleAds: ['Google Ads', 'Google', 'Tells us which adverts led to a consultation request, without saying who you are.'],
  metaPixel: ['Meta Pixel', 'Meta (Facebook and Instagram)', 'Measures our Facebook and Instagram adverts, and lets us show them to people who visited.'],
  tiktokPixel: ['TikTok Pixel', 'TikTok', 'Measures our TikTok adverts.'],
  linkedin: ['LinkedIn Insight Tag', 'LinkedIn', 'Measures our LinkedIn adverts.'],
  clarity: ['Microsoft Clarity', 'Microsoft', 'Shows how pages are used (clicks and scrolling, as heatmaps and recordings). What you type is hidden.']
};
function privacyPage(content) {
  const site = content.site, pv = site.privacy || {}, c = site.contact || {}, m = site.marketing || {};
  const email = pv.email || c.email, months = pv.retentionMonths || 24;
  const tools = Object.keys(TOOL_INFO).filter(k => m[k] && rules.TRACKERS[k].re.test(m[k]));
  const asks = m.consent !== false;
  const date = pv.updated ? new Date(pv.updated + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) : '';
  const contactLine = email
    ? `Write to <a href="mailto:${esc(email)}">${esc(email)}</a>${pv.phone ? ` or call ${esc(pv.phone)}` : ''}${pv.address ? `, or by post to ${esc(pv.address)}` : ''}.`
    : 'use the booking form on our home page and tell us your request is about your details.';
  const routes = [];
  if (c.collect) routes.push('Your request is kept with our website host, Cloudflare, where only we can read it. Cloudflare’s servers may be outside Sri Lanka.');
  if (c.endpoint) routes.push('Your request is sent to the service we use to receive requests.');
  if (c.whatsapp) routes.push('If the form hands your request to WhatsApp, it is sent through WhatsApp (Meta) when you press send there.');
  if (c.email) routes.push('If the form hands your request to your email app, it is sent from your own email account when you press send.');
  if (!routes.length) routes.push('At the moment the booking form sends nothing: it shows you a summary to keep, and says so.');
  const row = (name, what, kept) => `<tr><th scope="row"><code>${name}</code></th><td>${what}</td><td>${kept}</td></tr>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Privacy notice | edventure</title>
<meta name="description" content="How edventure uses the details you share when you book a consultation, the cookies the site uses, and how to ask us to see, correct or delete your details.">
${site.seo.domain ? `<link rel="canonical" href="https://${esc(site.seo.domain)}/privacy">\n` : ''}<link rel="icon" href="assets/logo/edventure-mark.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
<script>(function(){try{var t=localStorage.getItem('evtheme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();</script>
</head>
<body>
<a class="skip" href="#privacy-main">Skip to content</a>
<header class="legal-top"><div class="wrap"><a class="wordmark" href="./" aria-label="edventure home">${logoInline()}</a><a class="text-link" href="./#book">Book a consultation <span aria-hidden="true">→</span></a></div></header>
<main class="section legal" id="privacy-main">
  <div class="wrap legal-wrap">
    <p class="eyebrow">Your details</p>
    <h1>Privacy notice</h1>
    <p class="lede">How edventure uses the details you share with us, the cookies this website uses, and the choices you have.${date ? ` Last updated ${date}.` : ''}</p>

    <h2>Who we are</h2>
    <p>This website belongs to edventure, a study abroad consultancy in Sri Lanka. Our company’s legal name is at the foot of this page. For anything about your details: ${contactLine}</p>

    <h2>What we collect, and why</h2>
    <ul>
      <li><strong>When you book a consultation:</strong> your name, your phone or WhatsApp number, your email if you give it, the destination, study level and start date you choose, and whether you are a parent or guardian. We use them only to arrange your consultation and follow it up.</li>
      <li><strong>The planning tools</strong> (the budget, the timeline, the document checklist and the others) work in your browser. What you type in them is not sent to us.</li>
      <li>We never ask for passport numbers, exam results or payment details on this website.</li>
    </ul>

    <h2>Where your request goes</h2>
    <ul>${routes.map(r => `<li>${r}</li>`).join('')}
      <li>We may copy it into the tools we use to manage enquiries, such as email, a spreadsheet or a customer relationship system, only to arrange your consultation.</li>
      <li>We don’t sell your details, and we don’t pass them to universities or anyone else without your agreement.</li>
    </ul>

    <h2>How long we keep it</h2>
    <p>We keep a consultation request for ${months} months after our last contact with you, then delete it. If you become our client, we keep what we need for your application for as long as we are helping you.</p>

    <h2>Cookies and storage in your browser</h2>
    <p>These are always used. They stay in your browser and are never sent to us:</p>
    <div class="legal-table"><table>
      <thead><tr><th scope="col">Name</th><th scope="col">What it does</th><th scope="col">How long</th></tr></thead>
      <tbody>${row('evtheme', 'Remembers whether you chose light or dark mode.', 'Until you clear your browser’s data')}${row('edv-seen', 'Remembers that the welcome animation has played, so it shows once per visit.', 'Until you close the tab')}${tools.length && asks ? row('edv-consent', 'Remembers your cookie choice.', 'Until you clear your browser’s data') : ''}</tbody>
    </table></div>
    ${tools.length ? `<p>${asks ? 'These are used <strong>only if you choose “Allow”</strong> in the cookie banner. You can change your choice at any time with “Cookie settings” at the foot of every page.' : 'These measuring tools are used on this website:'}</p>
    <div class="legal-table"><table>
      <thead><tr><th scope="col">Tool</th><th scope="col">Run by</th><th scope="col">Why we use it</th></tr></thead>
      <tbody>${tools.map(k => `<tr><th scope="row">${TOOL_INFO[k][0]}</th><td>${TOOL_INFO[k][1]}</td><td>${TOOL_INFO[k][2]}</td></tr>`).join('')}</tbody>
    </table></div>
    <p>Each tool sets its own cookies and follows its own privacy policy. We never give them your name, phone number or email. They may store data outside Sri Lanka.</p>` : '<p>We don’t use analytics or advertising cookies at the moment. If we start, this page will list them first, and the site will ask for your agreement.</p>'}

    <p>Destination pages show the weather in Colombo and in the destination’s city. The typical weather for the month comes from NASA’s climate averages and is part of this website. On the live website the weather now comes from MET Norway through our own server: your browser contacts only us, and MET Norway receives only the city’s location, nothing about you. Weather data: <a href="https://power.larc.nasa.gov/" rel="noopener">NASA POWER</a> and <a href="https://api.met.no/" rel="noopener">MET Norway</a>, under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>.</p>

    <h2>Your choices</h2>
    <p>You can ask us to show you the details we hold about you, to correct them or to delete them, and you can tell us to stop contacting you at any time. ${email ? `Write to <a href="mailto:${esc(email)}">${esc(email)}</a>.` : 'Use the booking form and tell us what you need.'} Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, gives you rights over your personal data.</p>

    <h2>Students under 18</h2>
    <p>Our advice is for students planning university study and their families. If you are under 18, please ask a parent or guardian to book the consultation with you.</p>

    <h2>Keeping it safe</h2>
    <p>The website sends your request over an encrypted connection (HTTPS), and only we can sign in to read requests.</p>
${pv.extra ? `\n    <h2>Also</h2>\n${String(pv.extra).split(/\n\s*\n/).map(t => `    <p>${esc(t.trim())}</p>`).join('\n')}\n` : ''}
    <h2>Changes</h2>
    <p>When we change how we use your details, we update this page and the date at the top.</p>
    <p class="legal-back"><a class="button" href="./">Back to the home page</a></p>
  </div>
</main>
<footer class="footer"><div class="wrap"><div class="footer-meta"><span>Edventure (PVT) Ltd · Sri Lanka</span><a href="./" class="to-top">Home</a></div></div></footer>
</body>
</html>
`;
}

// Every generated file for this content, given the current index.html. sitemap is null until a domain is set.
function outputs(indexHtml, content) {
  return {'index.html': renderIndex(indexHtml, content), 'guides.json': guides(content), 'privacy.html': privacyPage(content), 'robots.txt': robots(content), 'sitemap.xml': sitemap(content)};
}
return {LOGO, logoSymbol, logoInline, renderIndex, runtime, metaDescription, robots, sitemap, guides, privacyPage, outputs, headTags, landingPages, withPaths, pathsOf, notFound, destDescription};
});

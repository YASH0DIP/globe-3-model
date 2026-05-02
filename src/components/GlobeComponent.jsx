import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import asiaImg from "./asia.webp";
import europeImg from "./europe.webp";
import africaImg from "./africa.webp";
import northAmericaImg from "./north-america.webp";
import southAmericaImg from "./south-america.webp";

// Data constants exactly from your source
const NAME_ID = {
  India: 356,
  Nepal: 524,
  Thailand: 764,
  "United Arab Emirates": 784,
  Myanmar: 104,
  Singapore: 702,
  Indonesia: 360,
  France: 250,
  Switzerland: 756,
  Germany: 276,
  Italy: 380,
  Spain: 724,
  "South Africa": 710,
  Kenya: 404,
  Egypt: 818,
  Morocco: 504,
  "United States of America": 840,
  Canada: 124,
  Mexico: 484,
  Brazil: 76,
  Argentina: 32,
  Colombia: 170,
  Peru: 604,
};

const ID_NAME = Object.fromEntries(
  Object.entries(NAME_ID).map(([k, v]) => [v, k]),
);

const ATLAS = {
  4: "#c8e6c9",
  8: "#ffe082",
  12: "#ef9a9a",
  24: "#80cbc4",
  31: "#f48fb1",
  32: "#a5d6a7",
  36: "#80deea",
  40: "#f48fb1",
  50: "#ffcc80",
  56: "#ce93d8",
  64: "#80cbc4",
  68: "#ffe082",
  72: "#a5d6a7",
  76: "#ffee58",
  84: "#80cbc4",
  90: "#ef9a9a",
  100: "#c8e6c9",
  104: "#c8e6c9",
  116: "#ffcc80",
  120: "#ce93d8",
  124: "#ef9a9a",
  144: "#80deea",
  152: "#ffe082",
  156: "#ef9a9a",
  170: "#80cbc4",
  174: "#c8e6c9",
  180: "#ffcc80",
  188: "#ffe082",
  191: "#f48fb1",
  192: "#80deea",
  204: "#80cbc4",
  208: "#a5d6a7",
  214: "#ffcc80",
  218: "#c8e6c9",
  222: "#ffe082",
  231: "#ce93d8",
  232: "#ef9a9a",
  233: "#a5d6a7",
  242: "#80cbc4",
  246: "#80cbc4",
  250: "#f48fb1",
  262: "#ffe082",
  266: "#a5d6a7",
  268: "#ef9a9a",
  270: "#c8e6c9",
  276: "#ffee58",
  288: "#80cbc4",
  296: "#c8e6c9",
  300: "#f48fb1",
  320: "#ffe082",
  324: "#80cbc4",
  328: "#a5d6a7",
  332: "#80deea",
  340: "#ce93d8",
  344: "#ef9a9a",
  348: "#f48fb1",
  356: "#80deea",
  360: "#80cbc4",
  368: "#ffe082",
  372: "#a5d6a7",
  376: "#f48fb1",
  380: "#ffcc80",
  384: "#80cbc4",
  388: "#80deea",
  392: "#ef9a9a",
  398: "#ffe082",
  400: "#c8e6c9",
  404: "#a5d6a7",
  408: "#80deea",
  410: "#f48fb1",
  414: "#80deea",
  418: "#c8e6c9",
  422: "#ffe082",
  426: "#a5d6a7",
  428: "#ef9a9a",
  430: "#ffcc80",
  434: "#ce93d8",
  440: "#80cbc4",
  442: "#c8e6c9",
  450: "#ffe082",
  454: "#c8e6c9",
  458: "#80deea",
  462: "#ef9a9a",
  466: "#ffcc80",
  478: "#a5d6a7",
  484: "#ef9a9a",
  496: "#80cbc4",
  498: "#f48fb1",
  504: "#ffee58",
  516: "#ffe082",
  524: "#80cbc4",
  528: "#f48fb1",
  548: "#80deea",
  554: "#80deea",
  558: "#a5d6a7",
  562: "#ce93d8",
  566: "#80cbc4",
  578: "#ef9a9a",
  586: "#80deea",
  591: "#ffe082",
  598: "#c8e6c9",
  600: "#ef9a9a",
  604: "#f48fb1",
  608: "#80deea",
  616: "#ef9a9a",
  620: "#a5d6a7",
  624: "#80cbc4",
  630: "#ffcc80",
  634: "#80cbc4",
  638: "#c8e6c9",
  642: "#ce93d8",
  643: "#ef9a9a",
  646: "#a5d6a7",
  654: "#80deea",
  678: "#80cbc4",
  682: "#ffe082",
  686: "#c8e6c9",
  694: "#80deea",
  703: "#f48fb1",
  705: "#a5d6a7",
  706: "#80cbc4",
  710: "#ef9a9a",
  716: "#c8e6c9",
  724: "#80deea",
  728: "#ffe082",
  729: "#80cbc4",
  740: "#ce93d8",
  744: "#a5d6a7",
  752: "#ef9a9a",
  756: "#f48fb1",
  760: "#80cbc4",
  762: "#c8e6c9",
  764: "#80deea",
  768: "#ffe082",
  776: "#80cbc4",
  788: "#ef9a9a",
  792: "#c8e6c9",
  795: "#80deea",
  800: "#a5d6a7",
  804: "#c8e6c9",
  818: "#ffcc80",
  826: "#ef9a9a",
  834: "#80cbc4",
  840: "#ce93d8",
  854: "#a5d6a7",
  858: "#ffe082",
  860: "#80deea",
  862: "#f48fb1",
  882: "#80cbc4",
  887: "#ffe082",
};

// const INFO = {
//   India:
//     "Land of diversity — ancient temples, vibrant festivals, and the majestic Himalayas.",
//   Nepal:
//     "Home of the world's highest peaks — trekking, spirituality, and breathtaking views.",
//   Thailand:
//     "Tropical beaches, ornate temples, and legendary street food across Southeast Asia.",
//   UAE: "Ultramodern skyscrapers, luxury shopping, and golden Arabian desert dunes.",
//   Myanmar:
//     "Golden pagodas, serene lakes, and ancient kingdoms waiting to be explored.",
//   Singapore:
//     "A gleaming city-state blending cultures, cuisine, and futuristic architecture.",
//   Indonesia:
//     "17,000 islands — from Bali's rice terraces to Komodo's ancient dragons.",
//   France:
//     "The Eiffel Tower, Loire châteaux, Riviera beaches, and world-class cuisine.",
//   Switzerland:
//     "Pristine Alpine scenery, glacier lakes, and charming medieval old towns.",
//   Germany:
//     "Fairy-tale castles, Oktoberfest, Black Forest, and the mighty Rhine Valley.",
//   Italy: "Rome's Colosseum, Venice's canals, and Tuscany's rolling vineyards.",
//   Spain:
//     "Flamenco, Gaudí's architecture, Costa del Sol beaches, and vibrant tapas culture.",
//   "South Africa":
//     "Safari adventures, Cape Winelands, and Cape Town's iconic Table Mountain.",
//   Kenya:
//     "Masai Mara wildebeest migration, elephant herds, and Mombasa's white beaches.",
//   Egypt:
//     "The Pyramids of Giza, the Sphinx, Luxor's temples, and the eternal Nile.",
//   Morocco:
//     "Marrakech's medinas, Sahara dunes, and the blue city of Chefchaouen.",
//   "United States of America":
//     "From NYC skyscrapers to Grand Canyon vistas — limitless American adventures.",
//   Canada:
//     "Niagara Falls, the Rockies, Northern Lights, and vast untouched wilderness.",
//   Mexico:
//     "Mayan ruins, turquoise cenotes, vibrant culture, and world-famous cuisine.",
//   Brazil:
//     "Amazon rainforest, Rio Carnival, Iguazu Falls, and stunning Atlantic coastline.",
//   Argentina:
//     "Patagonia glaciers, Buenos Aires tango culture, and Mendoza's renowned vineyards.",
//   Colombia:
//     "Cartagena's colonial old city, coffee region valleys, and Caribbean coastline.",
//   Peru: "Machu Picchu, the Sacred Valley, Amazon basin, and Lake Titicaca.",
// };

const REGIONS = [
  {
    id: "asia",
    name: "Asia",
    image: asiaImg,
    thumb: "🌏",
    lon: 85,
    lat: 22,
    sub: "Explore 7 Regions",
    countries: [
      { name: "India", lat: 22, lon: 80, col: "#26c6da" },
      { name: "Nepal", lat: 28, lon: 84, col: "#42a5f5" },
      { name: "Thailand", lat: 15, lon: 101, col: "#66bb6a" },
      { name: "United Arab Emirates", lat: 24, lon: 54, col: "#ffa726" },
      { name: "Myanmar", lat: 17, lon: 96, col: "#ab47bc" },
      { name: "Singapore", lat: 1, lon: 104, col: "#ef5350" },
      { name: "Indonesia", lat: -5, lon: 118, col: "#26a69a" },
    ],
  },
  {
    id: "europe",
    name: "Europe",
    image: europeImg,
    thumb: "🌍",
    lon: 15,
    lat: 52,
    sub: "Explore 5 Regions",
    countries: [
      { name: "France", lat: 46, lon: 2, col: "#ffa726" },
      { name: "Switzerland", lat: 47, lon: 8, col: "#ef5350" },
      { name: "Germany", lat: 51, lon: 10, col: "#42a5f5" },
      { name: "Italy", lat: 42, lon: 12, col: "#66bb6a" },
      { name: "Spain", lat: 40, lon: -3, col: "#ab47bc" },
    ],
  },
  {
    id: "africa",
    name: "Africa",
    image: africaImg,
    thumb: "🌍",
    lon: 20,
    lat: 5,
    sub: "Explore 4 Regions",
    countries: [
      { name: "South Africa", lat: -29, lon: 25, col: "#ab47bc" },
      { name: "Kenya", lat: -1, lon: 37, col: "#7986cb" },
      { name: "Egypt", lat: 27, lon: 30, col: "#ffa726" },
      { name: "Morocco", lat: 32, lon: -5, col: "#ef5350" },
    ],
  },
  {
    id: "namerica",
    name: "North America",
    image: northAmericaImg,
    thumb: "🌎",
    lon: -100,
    lat: 45,
    sub: "Explore 3 Regions",
    countries: [
      { name: "United States of America", lat: 38, lon: -97, col: "#9575cd" },
      { name: "Canada", lat: 60, lon: -95, col: "#f48fb1" },
      { name: "Mexico", lat: 24, lon: -102, col: "#66bb6a" },
    ],
  },
  {
    id: "samerica",
    name: "South America",
    image: southAmericaImg,
    thumb: "🌎",
    lon: -55,
    lat: -15,
    sub: "Explore 4 Regions",
    countries: [
      { name: "Brazil", lat: -10, lon: -53, col: "#ffca28" },
      { name: "Argentina", lat: -35, lon: -65, col: "#42a5f5" },
      { name: "Colombia", lat: 4, lon: -74, col: "#66bb6a" },
      { name: "Peru", lat: -9, lon: -75, col: "#ef5350" },
    ],
  },
];

export default function GlobeComponent() {
  const canvasRef = useRef(null);
  const rightPanelRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [activeR, setActiveR] = useState(null);
  const [activeC, setActiveC] = useState(null);

  // Mutable refs for D3 logic to avoid closure staleness
  const state = useRef({
    features: null,
    rot: [0, -20],
    autoSpin: true,
    animating: false,
    dragging: false,
    proj: d3.geoOrthographic().clipAngle(90).rotate([0, -20]),
    regionCountryColors: {},
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pathGen = d3.geoPath(state.current.proj, ctx);

    const fetchWorld = async () => {
      if (!state.current.features) {
        const res = await fetch(
          "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
        );
        const data = await res.json();
        state.current.features = topojson.feature(
          data,
          data.objects.countries,
        ).features;
        setLoading(false);
      }
      resize();
    };

    const resize = () => {
  if (!rightPanelRef.current) return;
  const CW = rightPanelRef.current.clientWidth;
  const CH = rightPanelRef.current.clientHeight;

  // 1. Reduce default size from 0.46 to 0.38
  // 2. Reduce further when activeR (zoomed) exists (e.g., 0.32)
  const baseScale = activeR ? 0.32 : 0.38; 
  
  const R = Math.min(CW, CH) * baseScale;
  
  canvas.width = CW;
  canvas.height = CH;
  state.current.proj.scale(R).translate([CW / 2, CH / 2]);
  draw();
};

    // const hexA = (hex, a) => {
    //   const r = parseInt(hex.slice(1, 3), 16),
    //     g = parseInt(hex.slice(3, 5), 16),
    //     b = parseInt(hex.slice(5, 7), 16);
    //   return `rgba(${r},${g},${b},${a})`;
    // };

    const draw = () => {
      const CW = canvas.width;
      const CH = canvas.height;
      if (!CW) return;
      ctx.clearRect(0, 0, CW, CH);
      // Ocean - lighter blue matching reference
      ctx.beginPath();
      pathGen({ type: "Sphere" });
      const R = Math.min(CW, CH) * 0.5;
      const og = ctx.createRadialGradient(
        CW / 2 - R * 0.25,
        CH / 2 - R * 0.25,
        0,
        CW / 2,
        CH / 2,
        R,
      );
      og.addColorStop(0, "#f0f7ff");
      og.addColorStop(0.55, "#e3f0fc");
      og.addColorStop(1, "#d4e8f9");
      ctx.fillStyle = og;
      ctx.fill();

      // Graticule
      ctx.beginPath();
      pathGen(d3.geoGraticule()());
      ctx.strokeStyle = "rgba(150,185,220,0.4)";
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Countries
      if (state.current.features) {
        state.current.features.forEach((f) => {
          const id = +f.id;
          ctx.beginPath();
          pathGen(f);

          if (activeR) {
            const col = state.current.regionCountryColors[id];

            if (col) {
              // If a specific country is selected...
              if (activeC) {
                if (NAME_ID[activeC] === id) {
                  // ...only color that specific country
                  ctx.fillStyle = col;
                  ctx.strokeStyle = "rgba(255,255,255,0.9)";
                  ctx.lineWidth = 1;
                } else {
                  // ...and dim the other countries in the SAME region
                  ctx.fillStyle = "rgba(210,225,238,0.4)";
                  ctx.strokeStyle = "rgba(255,255,255,0.3)";
                  ctx.lineWidth = 0.3;
                }
              } else {
                // If NO country is selected, show all regional colors
                ctx.fillStyle = col;
                ctx.strokeStyle = "rgba(255,255,255,0.8)";
                ctx.lineWidth = 0.5;
              }
            } else {
              // Gray out countries NOT in the active region
              ctx.fillStyle = "rgba(210,225,238,0.8)";
              ctx.strokeStyle = "rgba(255,255,255,0.3)";
              ctx.lineWidth = 0.3;
            }
            ctx.fill();
            ctx.stroke();
          } else {
            // Default state: Show the full multi-colored atlas
            ctx.fillStyle = ATLAS[id] || "#c8d8e4";
            ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.8)";
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      }

      // Specular shine
      const R2 = Math.min(CW, CH) * 0.46;
      const sh = ctx.createRadialGradient(
        CW / 2 - R2 * 0.32,
        CH / 2 - R2 * 0.32,
        0,
        CW / 2 - R2 * 0.15,
        CH / 2 - R2 * 0.15,
        R2 * 0.72,
      );
      sh.addColorStop(0, "rgba(255,255,255,0.2)");
      sh.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath();
      pathGen({ type: "Sphere" });
      ctx.fillStyle = sh;
      ctx.fill();
    };

    state.current.draw = draw;

    let rafId;
    const loop = () => {
      if (
        state.current.autoSpin &&
        !state.current.dragging &&
        !state.current.animating
      ) {
        state.current.rot[0] += 0.20;
        state.current.proj.rotate(state.current.rot);
        draw();
      }
      rafId = requestAnimationFrame(loop);
    };

    fetchWorld();
    loop();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [activeR, activeC]); // Re-draw when selection changes

  const rotateTo = (lon, lat, resumeSpin = false) => {
    state.current.autoSpin = false;
    state.current.animating = true;
    const t0 = [-lon, -lat],
      s = [...state.current.rot];
    const t = performance.now(),
      dur = 950;

    function step(now) {
      const p = Math.min((now - t) / dur, 1);
      const e = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      state.current.rot[0] = s[0] + (t0[0] - s[0]) * e;
      state.current.rot[1] = s[1] + (t0[1] - s[1]) * e;
      state.current.proj.rotate(state.current.rot);
      if (state.current.draw) state.current.draw();

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        state.current.animating = false;
        if (resumeSpin) state.current.autoSpin = true;
      }
    }
    requestAnimationFrame(step);
  };

  const handleRegionClick = (reg) => {
    if (activeR === reg.id) {
      resetAll();
      return;
    }
    const colors = {};
    reg.countries.forEach((c) => {
      const cid = NAME_ID[c.name];
      if (cid) colors[cid] = c.col;
    });
    state.current.regionCountryColors = colors;
    setActiveR(reg.id);
    setActiveC(null);
    rotateTo(reg.lon, reg.lat);
  };

  const handleTagClick = (c) => {
    setActiveC(c.name);
    rotateTo(c.lon, c.lat);
  };

  const resetAll = () => {
    setActiveR(null);
    setActiveC(null);
    state.current.regionCountryColors = {};

    // Smoothly rotate back to default before auto-spinning
    rotateTo(0, 20, true);
  };

  // Interaction Handlers
  const onMouseDown = (e) => {
    state.current.dragging = true;
    state.current.autoSpin = false;
    state.current.ds = [e.clientX, e.clientY];
    state.current.rs = [...state.current.rot];
  };

  const onMouseMove = (e) => {
    if (!state.current.dragging) return;
    state.current.rot[0] =
      state.current.rs[0] + (e.clientX - state.current.ds[0]) * 0.3;
    state.current.rot[1] = Math.max(
      -80,
      Math.min(
        80,
        state.current.rs[1] - (e.clientY - state.current.ds[1]) * 0.3,
      ),
    );
    state.current.proj.rotate(state.current.rot);
    if (state.current.draw) state.current.draw();
  };

  const onCanvasClick = (e) => {
    // Prevent click after dragging
    if (state.current.dragging) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert screen coords to geo coords
    const coords = state.current.proj.invert([x, y]);

    if (!coords || !state.current.features) return;

    // Find clicked country
    const clickedFeature = state.current.features.find((f) =>
      d3.geoContains(f, coords),
    );

    if (!clickedFeature) return;

    const countryId = +clickedFeature.id;
    const countryName = ID_NAME[countryId];

    if (!countryName) return;

    // Find region containing country
    const region = REGIONS.find((r) =>
      r.countries.some((c) => c.name === countryName),
    );

    if (region) {
      const colors = {};

      region.countries.forEach((c) => {
        const cid = NAME_ID[c.name];
        if (cid) colors[cid] = c.col;
      });

      state.current.regionCountryColors = colors;

      setActiveR(region.id);
      setActiveC(countryName);

      const countryData = region.countries.find((c) => c.name === countryName);

      if (countryData) {
        rotateTo(countryData.lon, countryData.lat);
      }
    }
  };

  return (
    <div
      className={`page ${activeR ? "zoomed" : ""}`}
      id="page"
      style={{ fontFamily: "Poppins" }}
    >
      <div className="flex flex-col p-10 max-w-sm space-y-8">
        <div className="region-list">
          {REGIONS.map((reg) => (
            <div key={reg.id} className="region-row">
              <div
                className={`region-item transition-all duration-200 ${activeR === reg.id ? "active" : ""} ${activeR && activeR !== reg.id ? "dimmed" : ""}`}
                onClick={() => handleRegionClick(reg)}
              >
                <div className="rthumb">
                  {/* Replace emoji with actual thumbnail images */}
                  <img
                    src={
                      reg.image ||
                      `https://source.unsplash.com/100x80/?${reg.name},landscape`
                    }
                    alt={reg.name}
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.parentNode.textContent = reg.thumb;
                    }}
                  />
                </div>
                <div className="rinfo text-gray-500 hover:text-blue-500">
                  <div className="flex flex-col items-start justify-center gap-1">
                    <span className="rname">{reg.name}</span>
                    <span className="text-[10px]">{reg.sub}</span>
                  </div>
                  {activeR === reg.id && (
                    <div className="rstatus">SELECTED</div>
                  )}
                </div>
              </div>
              <div className={`ctags ${activeR === reg.id ? "open" : ""}`}>
                {reg.countries.map((c) => (
                  <button
                    key={c.name}
                    className={`ctag ${activeC === c.name ? "sel" : ""}`}
                    onClick={() => handleTagClick(c)}
                  >
                    {c.name === "United Arab Emirates"
                      ? "United Arab Emirates"
                      : c.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {activeR && (
            <div
              className="reset-link"
              style={{ display: "block" }}
              onClick={resetAll}
            >
              ↺ Reset Map
            </div>
          )}
        </div>

        {/* <div className="bottom-area"> */}
          {/* <div className={`info-panel ${activeC ? "show" : ""}`}>
            <div className="info-country">{activeC}</div>
            <div className="info-desc">{INFO[activeC]}</div>
            <span className="info-link">▶ Read More</span>
          </div> */}
          
        {/* </div> */}
      </div>

      <div className="right" ref={rightPanelRef}>
        <div className="globe-wrap">
          <canvas
            ref={canvasRef}
            id="gc"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={() => (state.current.dragging = false)}
            onMouseLeave={() => (state.current.dragging = false)}
            onClick={onCanvasClick}
          />
        </div>
        {loading && (
          <div className="loader">
            <div className="sp"></div> Loading…
          </div>
        )}
      </div>
    </div>
  );
}

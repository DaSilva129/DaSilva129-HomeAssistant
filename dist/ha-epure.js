/**
 * HA Epure — carte Lovelace épurée et polyvalente pour Home Assistant
 *
 * Une seule carte : elle adapte son affichage au type d'entité
 * (lumière, prise, capteur, climatisation, météo, média, volet…).
 * Aucune dépendance, aucune étape de compilation. Licence MIT.
 */

const EPURE_VERSION = "1.0.0";

/* ------------------------------------------------------------------ */
/* Styles : carbone, LED ambre, boutons de métal                       */
/* ------------------------------------------------------------------ */
const CSS = `
  :host { display: block; height: 100%; }
  *, *::before, *::after { box-sizing: border-box; }

  .card {
    position: relative;
    height: 100%;
    min-height: 150px;
    padding: 18px 20px 20px;
    border-radius: 6px;
    border: 1px solid #2b2620;
    color: #cfc8bc;
    font-family: "Barlow Condensed", "Segoe UI", system-ui, sans-serif;
    background-color: #1a1815;
    background-image:
      repeating-linear-gradient(45deg, rgba(255,255,255,.022) 0 1px, transparent 1px 3px),
      repeating-linear-gradient(-45deg, rgba(0,0,0,.32) 0 1px, transparent 1px 3px);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.04), 0 6px 18px rgba(0,0,0,.45);
    overflow: hidden;
  }
  .rv {
    position: absolute; width: 6px; height: 6px; border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #7b7770, #121110 72%);
    box-shadow: 0 1px 0 rgba(0,0,0,.8);
  }
  .rv.tl { top: 7px; left: 7px; }
  .rv.tr { top: 7px; right: 7px; }
  .rv.bl { bottom: 7px; left: 7px; }
  .rv.br { bottom: 7px; right: 7px; }

  .title {
    margin: 0 0 14px;
    font-size: 12px; font-weight: 700;
    letter-spacing: .16em; text-transform: uppercase; color: #e8e2d6;
  }
  .sub { margin: 0; font-size: 13px; color: #8a8175; }
  .body { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 16px 22px; }
  .col { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .row { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; }
  .transport { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 14px; }
  .slide { margin-top: 14px; padding: 0 6px; }

  /* Afficheur numérique : cadre sombre et chiffres ambre lumineux */
  .readout {
    min-width: 132px; padding: 12px 14px 10px; text-align: center; border-radius: 5px;
    background: #0a0806; border: 1px solid #251e17;
    box-shadow: inset 0 0 18px rgba(0,0,0,.95), 0 1px 0 rgba(255,255,255,.04);
  }
  .digits {
    font-family: "Share Tech Mono", Consolas, "Courier New", monospace;
    font-size: 30px; line-height: 1.1; color: #ffa64d; white-space: nowrap;
    text-shadow: 0 0 6px rgba(255,150,50,.6), 0 0 16px rgba(255,120,30,.28);
  }
  .digits small { font-size: 16px; margin-left: 3px; }
  .digits.text { font-size: 20px; white-space: normal; text-transform: uppercase; letter-spacing: .08em; }
  .label { margin-top: 6px; font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #8a8175; }
  .status { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #ffa64d; }
  .trk { font-size: 16px; font-weight: 700; color: #e8e2d6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* Média */
  .media { display: flex; align-items: center; gap: 16px; }
  .meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .disc {
    flex: none; width: 84px; height: 84px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: radial-gradient(circle, #2a2622 0 18%, #0d0c0a 19% 100%);
    border: 1px solid #2b2620; box-shadow: inset 0 0 14px #000;
  }
  .disc ha-icon { --mdc-icon-size: 40px; color: #ffa64d; }

  /* Boutons de métal */
  .btn {
    display: inline-flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; padding: 0; flex: none;
    border-radius: 5px; cursor: pointer; color: #cfc8bc; font: inherit;
    background: linear-gradient(#2c2823, #161310);
    border: 1px solid #3a332b;
    box-shadow: 0 2px 0 #0b0907, inset 0 1px 0 rgba(255,255,255,.06);
    transition: transform .08s ease, color .15s ease;
  }
  .btn.wide { width: 56px; height: 40px; }
  .btn.on { color: #ffa64d; }
  .btn:active { transform: translateY(1px); box-shadow: 0 1px 0 #0b0907; }
  .btn ha-icon { --mdc-icon-size: 18px; }
  .btn[disabled] { opacity: .4; cursor: default; }

  /* Interrupteur à LED verticale */
  .switch {
    position: relative; width: 26px; height: 46px; flex: none; padding: 0;
    border-radius: 4px; cursor: pointer;
    background: linear-gradient(#0f0d0b, #090807);
    border: 1px solid #3a332b;
    box-shadow: inset 0 0 8px #000, 0 0 0 3px #161311, 0 0 0 4px #2a2520;
  }
  .switch::before {
    content: ""; position: absolute; left: 4px; right: 4px; top: 22px; height: 16px;
    border-radius: 2px; background: #2a2521;
    transition: top .18s ease, background .18s ease, box-shadow .18s ease;
  }
  .switch.on::before {
    top: 4px; background: linear-gradient(#ffb766, #ff7a2e);
    box-shadow: 0 0 12px rgba(255,130,50,.75);
  }
  .switch.static { cursor: default; }

  /* Curseur */
  .range {
    -webkit-appearance: none; appearance: none;
    width: 100%; height: 22px; margin: 0; background: transparent; cursor: pointer;
  }
  .range::-webkit-slider-runnable-track {
    height: 3px; border-radius: 2px;
    background: linear-gradient(90deg, #ffa64d var(--p, 50%), #2e2823 var(--p, 50%));
  }
  .range::-webkit-slider-thumb {
    -webkit-appearance: none; width: 16px; height: 22px; margin-top: -10px; border-radius: 3px;
    border: 1px solid #0b0907; background: linear-gradient(#ece6da, #a39b8f);
    box-shadow: 0 2px 4px rgba(0,0,0,.6);
  }
  .range::-moz-range-track { height: 3px; border-radius: 2px; background: #2e2823; }
  .range::-moz-range-progress { height: 3px; border-radius: 2px; background: #ffa64d; }
  .range::-moz-range-thumb {
    width: 16px; height: 22px; border-radius: 3px;
    border: 1px solid #0b0907; background: linear-gradient(#ece6da, #a39b8f);
  }
  .range:disabled { opacity: .4; cursor: default; }

  /* Bouton rotatif (lumière) */
  .knob {
    width: 96px; height: 96px; flex: none; border-radius: 50%;
    cursor: grab; touch-action: none; user-select: none;
  }
  .knob:active { cursor: grabbing; }
  .knob .tk { stroke: #4a433b; stroke-width: 1.6; stroke-linecap: round; }
  .knob .tk.on { stroke: #ffa64d; filter: drop-shadow(0 0 2px rgba(255,150,50,.7)); }
  .knob .ind { stroke: #ffa64d; stroke-width: 3.2; stroke-linecap: round; filter: drop-shadow(0 0 3px rgba(255,150,50,.8)); }

  /* Jauge (température, humidité, batterie) */
  .gauge { width: 150px; height: auto; flex: none; overflow: visible; }
  .gauge .face { fill: none; stroke: #2a2420; stroke-width: 6; stroke-linecap: round; }
  .gauge .val { fill: none; stroke: #ffa64d; stroke-width: 6; stroke-linecap: round; filter: drop-shadow(0 0 4px rgba(255,150,50,.6)); }
  .gauge .tk { stroke: #5b5249; stroke-width: 1.5; }
  .gauge .needle { stroke: #e8e2d6; stroke-width: 2; stroke-linecap: round; }
  .gauge .hub { fill: #3a332b; stroke: #080706; stroke-width: 1.5; }

  /* Anneau de climatisation */
  .ring { position: relative; flex: none; width: 124px; height: 124px; }
  .ring > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .ring .track { fill: none; stroke: #2a2420; stroke-width: 6; stroke-linecap: round; }
  .ring .arc {
    fill: none; stroke: #ffa64d; stroke-width: 6; stroke-linecap: round;
    filter: drop-shadow(0 0 4px rgba(255,150,50,.6));
    transition: stroke-dasharray .35s ease;
  }
  .ring .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .ring .digits { font-size: 26px; }

  /* Météo */
  .wx { --mdc-icon-size: 72px; color: #ffa64d; filter: drop-shadow(0 0 8px rgba(255,150,50,.45)); }
  .forecast { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 16px; }
  .day {
    display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 4px;
    border-radius: 5px; background: #0a0806; border: 1px solid #251e17;
    box-shadow: inset 0 0 12px rgba(0,0,0,.9);
  }
  .day ha-icon { --mdc-icon-size: 24px; color: #ffa64d; }
  .dn { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #8a8175; }
  .hi { font-family: "Share Tech Mono", Consolas, monospace; font-size: 13px; color: #ffa64d; }
  .lo { font-size: 12px; color: #8a8175; }

  :focus-visible { outline: 2px solid #ffa64d; outline-offset: 3px; }

  @media (prefers-reduced-motion: reduce) {
    .switch::before, .ring .arc { transition: none; }
  }
`;

/* ------------------------------------------------------------------ */
/* Correspondances                                                     */
/* ------------------------------------------------------------------ */
const DOMAIN_WIDGET = {
  light: "light",
  switch: "switch",
  input_boolean: "switch",
  fan: "switch",
  automation: "switch",
  climate: "climate",
  weather: "weather",
  media_player: "media",
  cover: "cover",
  binary_sensor: "lamp",
  input_number: "number",
  number: "number",
  lock: "lock",
  button: "run",
  script: "run",
  scene: "run",
};

const CLIMATE_ICON = {
  heat: "mdi:fire",
  cool: "mdi:snowflake",
  heat_cool: "mdi:sun-snowflake-variant",
  auto: "mdi:autorenew",
  dry: "mdi:water-percent",
  fan_only: "mdi:fan",
};

const WEATHER_ICON = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog",
  hail: "mdi:weather-hail",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

const DEVICE_LABEL = {
  temperature: "Température",
  humidity: "Humidité",
  battery: "Batterie",
  pressure: "Pression",
  power: "Puissance",
  energy: "Énergie",
  illuminance: "Luminosité",
};

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

const isNum = (v) => v !== null && v !== "" && v !== undefined && Number.isFinite(Number(v));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const pctOf = (v, lo, hi) => clamp(((v - lo) / (hi - lo)) * 100, 0, 100);

const GAUGE_CLASSES = ["temperature", "humidity", "battery"];
const isGaugeable = (a) =>
  GAUGE_CLASSES.includes(a.device_class) || ["°C", "°F", "%"].includes(a.unit_of_measurement);

/* Bouton rotatif : 27 repères sur 270°, 0 en haut, sens horaire */
function knobSvg(pct) {
  const N = 26;
  let ticks = "";
  for (let i = 0; i <= N; i++) {
    const a = ((-135 + (270 * i) / N) * Math.PI) / 180;
    const on = i / N <= pct + 1e-6;
    ticks += `<line class="tk${on ? " on" : ""}"
      x1="${50 + 42 * Math.sin(a)}" y1="${50 - 42 * Math.cos(a)}"
      x2="${50 + 47 * Math.sin(a)}" y2="${50 - 47 * Math.cos(a)}"/>`;
  }
  const a = ((-135 + 270 * pct) * Math.PI) / 180;
  return `
    <defs>
      <radialGradient id="kg" cx="40%" cy="35%" r="70%">
        <stop offset="0" stop-color="#48413a"/>
        <stop offset="1" stop-color="#12100d"/>
      </radialGradient>
    </defs>
    ${ticks}
    <circle cx="50" cy="50" r="34" fill="url(#kg)" stroke="#080706" stroke-width="1.5"/>
    <line class="ind" x1="${50 + 10 * Math.sin(a)}" y1="${50 - 10 * Math.cos(a)}"
          x2="${50 + 27 * Math.sin(a)}" y2="${50 - 27 * Math.cos(a)}"/>`;
}

/* Jauge demi-cercle : t entre 0 et 1 */
function gaugePoint(t, r) {
  const a = Math.PI * (1 - t);
  return [80 + r * Math.cos(a), 85 - r * Math.sin(a)];
}

function gaugeSvg(t) {
  let ticks = "";
  for (let i = 0; i <= 10; i++) {
    const [x1, y1] = gaugePoint(i / 10, 44);
    const [x2, y2] = gaugePoint(i / 10, 50);
    ticks += `<line class="tk" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }
  const [nx, ny] = gaugePoint(t, 50);
  const [vx, vy] = gaugePoint(t, 60);
  return `
    <path class="face" d="M 20 85 A 60 60 0 0 1 140 85"/>
    ${t > 0.002 ? `<path class="val" d="M 20 85 A 60 60 0 0 1 ${vx.toFixed(2)} ${vy.toFixed(2)}"/>` : ""}
    ${ticks}
    <line class="needle" x1="80" y1="85" x2="${nx.toFixed(2)}" y2="${ny.toFixed(2)}"/>
    <circle class="hub" cx="80" cy="85" r="5"/>`;
}

/* ------------------------------------------------------------------ */
/* La carte                                                            */
/* ------------------------------------------------------------------ */
class HaEpureCard extends HTMLElement {
  constructor() {
    super();
    this._root = this.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = CSS;
    this._card = document.createElement("div");
    this._card.className = "card";
    this._root.append(style, this._card);

    // Délégation d'événements : elle survit aux re-rendus
    this._card.addEventListener("click", (e) => this._onClick(e));
    this._card.addEventListener("pointerdown", (e) => {
      const el = e.target.closest?.('[data-act="knob"]');
      if (el) this._knobDown(e, el);
    });
    this._card.addEventListener("input", (e) => this._onInput(e));
    this._card.addEventListener("change", (e) => this._onChange(e));
    this._card.addEventListener("keydown", (e) => this._onKey(e));
  }

  /* --- Cycle de vie Home Assistant ------------------------------- */

  setConfig(config) {
    this._unsubscribeForecast();
    this._config = { widget: "auto", ...config };
    this._lastState = undefined;
    if (this._hass) this.render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config || this._dragging) return;
    // HA ne remplace l'objet d'état que lorsque l'entité change
    const s = hass.states[this._config.entity];
    if (s === this._lastState) return;
    this._lastState = s;
    this.render();
  }

  connectedCallback() {
    if (this._hass && this._config) {
      this._lastState = undefined;
      this.render();
    }
  }

  disconnectedCallback() {
    this._unsubscribeForecast();
  }

  getCardSize() {
    return 3;
  }

  static getStubConfig() {
    return { entity: "" };
  }

  /* --- Accès aux données ----------------------------------------- */

  get _state() {
    return this._hass?.states?.[this._config?.entity];
  }

  _text(s) {
    try {
      return this._hass.formatEntityState?.(s) ?? s.state;
    } catch {
      return s.state;
    }
  }

  _fmt(v) {
    return isNum(v)
      ? Number(v).toLocaleString(this._hass?.language || "en", { maximumFractionDigits: 1 })
      : "–";
  }

  _call(domain, service, data = {}) {
    this._hass.callService(domain, service, { entity_id: this._config.entity, ...data });
  }

  /* --- Choix du widget ------------------------------------------- */

  _widget(s) {
    if (this._config.widget !== "auto") return this._config.widget;
    const domain = this._config.entity.split(".")[0];
    if (domain === "sensor") return isGaugeable(s.attributes) ? "gauge" : "digital";
    return DOMAIN_WIDGET[domain] ?? "digital";
  }

  /* --- Rendu ----------------------------------------------------- */

  render() {
    if (!this._hass || !this._config || !this._card) return;
    const entity = this._config.entity;
    const s = entity ? this._hass.states[entity] : undefined;
    const name = this._config.name ?? s?.attributes?.friendly_name ?? entity ?? "HA Epure";

    let body;
    if (!entity) body = `<p class="sub">Ajoutez une <code>entity</code> à la carte.</p>`;
    else if (!s) body = `<p class="sub">Entité introuvable : ${esc(entity)}</p>`;
    else body = this._body(s, this._widget(s));

    this._card.innerHTML = `
      <span class="rv tl"></span><span class="rv tr"></span>
      <span class="rv bl"></span><span class="rv br"></span>
      <div class="title">${esc(name)}</div>
      ${body}`;
  }

  _body(s, w) {
    const a = s.attributes ?? {};
    switch (w) {
      case "light": return this._light(s, a);
      case "switch": return this._switch(s);
      case "lamp": return this._lamp(s);
      case "gauge": return this._gauge(s, a);
      case "climate": return this._climate(s, a);
      case "weather": return this._weather(s, a);
      case "media": return this._media(s, a);
      case "cover": return this._cover(s, a);
      case "number": return this._number(s, a);
      case "lock": return this._lock(s);
      case "run": return this._run(s);
      default: return this._digital(s, a);
    }
  }

  _light(s, a) {
    const on = s.state === "on";
    const pct = on ? (isNum(a.brightness) ? a.brightness / 255 : 1) : 0;
    const bp = Math.round(pct * 100);
    return `
      <div class="body">
        <svg class="knob" data-act="knob" data-pct="${pct}" viewBox="0 0 100 100" tabindex="0"
             role="slider" aria-label="Luminosité" aria-valuemin="0" aria-valuemax="100"
             aria-valuenow="${bp}">${knobSvg(pct)}</svg>
        <div class="col">
          <div class="readout">
            <div class="digits"><span data-role="pct">${bp}</span><small>%</small></div>
            <div class="label">Luminosité</div>
          </div>
          <button class="switch${on ? " on" : ""}" data-act="toggle" aria-pressed="${on}"
                  aria-label="Allumer ou éteindre"></button>
        </div>
      </div>`;
  }

  _switch(s) {
    const on = s.state === "on";
    const txt = this._text(s);
    return `
      <div class="body">
        <button class="switch${on ? " on" : ""}" data-act="toggle" aria-pressed="${on}"
                aria-label="${esc(txt)}"></button>
        <div class="readout"><div class="digits text">${esc(txt)}</div></div>
      </div>`;
  }

  _lamp(s) {
    const on = s.state === "on";
    const txt = this._text(s);
    return `
      <div class="body">
        <div class="switch static${on ? " on" : ""}" role="img" aria-label="${esc(txt)}"></div>
        <div class="readout"><div class="digits text">${esc(txt)}</div></div>
      </div>`;
  }

  _limits(a) {
    const u = a.unit_of_measurement;
    let [lo, hi] = [0, 100];
    if (u === "°C" || (a.device_class === "temperature" && u !== "°F")) [lo, hi] = [-10, 50];
    if (u === "°F") [lo, hi] = [14, 122];
    return [Number(this._config.min ?? lo), Number(this._config.max ?? hi)];
  }

  _gauge(s, a) {
    const [lo, hi] = this._limits(a);
    const t = isNum(s.state) ? clamp((Number(s.state) - lo) / (hi - lo), 0, 1) : 0;
    return `
      <div class="body">
        <svg class="gauge" viewBox="0 0 160 100" aria-hidden="true">${gaugeSvg(t)}</svg>
        <div class="readout">
          <div class="digits">${this._fmt(s.state)}<small>${esc(a.unit_of_measurement ?? "")}</small></div>
          <div class="label">${esc(DEVICE_LABEL[a.device_class] ?? "")}</div>
        </div>
      </div>`;
  }

  _digital(s, a) {
    const num = isNum(s.state);
    const unit = a.unit_of_measurement ?? "";
    const value = num ? `${this._fmt(s.state)}<small>${esc(unit)}</small>` : esc(this._text(s));
    const label = DEVICE_LABEL[a.device_class];
    return `
      <div class="body">
        <div class="readout">
          <div class="digits${num ? "" : " text"}">${value}</div>
          ${label ? `<div class="label">${label}</div>` : ""}
        </div>
      </div>`;
  }

  _climate(s, a) {
    const unit = this._hass.config?.unit_system?.temperature ?? "°C";
    const min = Number(a.min_temp ?? 7);
    const max = Number(a.max_temp ?? 35);
    const target = Number(a.temperature ?? min);
    const pct = pctOf(target, min, max) / 100;
    const step = Number(a.target_temp_step ?? 0.5);
    const on = s.state !== "off";
    const modes = (a.hvac_modes ?? []).filter((m) => m !== "off").slice(0, 4);

    return `
      <div class="body">
        <div class="ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="track" cx="60" cy="60" r="50" pathLength="100"
                    stroke-dasharray="75 100" transform="rotate(135 60 60)"/>
            <circle class="arc" cx="60" cy="60" r="50" pathLength="100"
                    stroke-dasharray="${(75 * pct).toFixed(2)} 100" transform="rotate(135 60 60)"/>
          </svg>
          <div class="center">
            <div class="digits">${this._fmt(a.current_temperature)}<small>${esc(unit)}</small></div>
            <div class="label">Actuelle</div>
          </div>
        </div>
        <div class="col">
          <div class="readout">
            <div class="digits">${this._fmt(target)}<small>${esc(unit)}</small></div>
            <div class="label">Consigne · ${esc(this._text(s))}</div>
          </div>
          <div class="row">
            <button class="btn${on ? " on" : ""}" data-act="climate-power" aria-label="Marche ou arrêt">
              <ha-icon icon="mdi:power"></ha-icon></button>
            <button class="btn" data-act="temp" data-delta="${-step}" aria-label="Diminuer">
              <ha-icon icon="mdi:minus"></ha-icon></button>
            <button class="btn" data-act="temp" data-delta="${step}" aria-label="Augmenter">
              <ha-icon icon="mdi:plus"></ha-icon></button>
          </div>
          <div class="row">
            ${modes.map((m) => `
              <button class="btn${s.state === m ? " on" : ""}" data-act="mode" data-mode="${esc(m)}"
                      title="${esc(m)}" aria-label="${esc(m)}">
                <ha-icon icon="${CLIMATE_ICON[m] ?? "mdi:thermostat"}"></ha-icon></button>`).join("")}
          </div>
        </div>
      </div>`;
  }

  _weather(s, a) {
    this._subscribeForecast();
    const unit = a.temperature_unit ?? this._hass.config?.unit_system?.temperature ?? "°C";
    const fc = (this._forecast ?? a.forecast ?? []).slice(0, 5);
    const days = fc
      .map((f) => {
        const dn = new Date(f.datetime)
          .toLocaleDateString(this._hass.language || "en", { weekday: "short" })
          .replace(".", "");
        return `
          <div class="day">
            <span class="dn">${esc(dn)}</span>
            <ha-icon icon="${WEATHER_ICON[f.condition] ?? "mdi:weather-cloudy"}"></ha-icon>
            <span class="hi">${this._fmt(f.temperature)}°</span>
            <span class="lo">${this._fmt(f.templow)}°</span>
          </div>`;
      })
      .join("");

    return `
      <div class="body">
        <ha-icon class="wx" icon="${WEATHER_ICON[s.state] ?? "mdi:weather-cloudy"}"></ha-icon>
        <div class="readout">
          <div class="digits">${this._fmt(a.temperature)}<small>${esc(unit)}</small></div>
          <div class="label">${esc(this._text(s))}</div>
        </div>
      </div>
      ${fc.length ? `<div class="forecast">${days}</div>` : ""}`;
  }

  _media(s, a) {
    const playing = s.state === "playing";
    const vol = Math.round((Number(a.volume_level) || 0) * 100);
    return `
      <div class="media">
        <div class="disc"><ha-icon icon="${playing ? "mdi:music-note" : "mdi:speaker"}"></ha-icon></div>
        <div class="meta">
          <div class="status">${esc(this._text(s))}</div>
          <div class="trk">${esc(a.media_title ?? "—")}</div>
          <div class="sub">${esc(a.media_artist ?? "")}</div>
          <input class="range" type="range" min="0" max="100" value="${vol}"
                 style="--p:${vol}%" data-act="volume" data-unit="%"
                 aria-label="Volume" ${a.volume_level == null ? "disabled" : ""}/>
        </div>
      </div>
      <div class="transport">
        <button class="btn" data-act="media" data-svc="media_previous_track" aria-label="Précédent">
          <ha-icon icon="mdi:skip-previous"></ha-icon></button>
        <button class="btn wide${playing ? " on" : ""}" data-act="media" data-svc="media_play_pause"
                aria-label="Lecture ou pause">
          <ha-icon icon="${playing ? "mdi:pause" : "mdi:play"}"></ha-icon></button>
        <button class="btn" data-act="media" data-svc="media_next_track" aria-label="Suivant">
          <ha-icon icon="mdi:skip-next"></ha-icon></button>
      </div>`;
  }

  _cover(s, a) {
    const pos = isNum(a.current_position)
      ? Math.round(Number(a.current_position))
      : s.state === "open" ? 100 : 0;
    return `
      <div class="body">
        <div class="readout">
          <div class="digits" data-role="out">${pos}<small>%</small></div>
          <div class="label">${esc(this._text(s))}</div>
        </div>
      </div>
      <div class="slide">
        <input class="range" type="range" min="0" max="100" value="${pos}"
               style="--p:${pos}%" data-act="position" data-unit="%" aria-label="Position"
               ${isNum(a.current_position) ? "" : "disabled"}/>
      </div>
      <div class="transport">
        <button class="btn" data-act="cover" data-svc="open_cover" aria-label="Ouvrir">
          <ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button class="btn" data-act="cover" data-svc="stop_cover" aria-label="Arrêter">
          <ha-icon icon="mdi:stop"></ha-icon></button>
        <button class="btn" data-act="cover" data-svc="close_cover" aria-label="Fermer">
          <ha-icon icon="mdi:arrow-down"></ha-icon></button>
      </div>`;
  }

  _number(s, a) {
    const lo = Number(a.min ?? 0);
    const hi = Number(a.max ?? 100);
    const step = a.step ?? 1;
    const v = isNum(s.state) ? Number(s.state) : lo;
    const unit = a.unit_of_measurement ?? "";
    return `
      <div class="body">
        <div class="readout">
          <div class="digits" data-role="out">${this._fmt(s.state)}<small>${esc(unit)}</small></div>
        </div>
      </div>
      <div class="slide">
        <input class="range" type="range" min="${lo}" max="${hi}" step="${step}" value="${v}"
               style="--p:${pctOf(v, lo, hi)}%" data-act="number" data-unit="${esc(unit)}"
               aria-label="Valeur"/>
      </div>`;
  }

  _lock(s) {
    const locked = s.state === "locked";
    return `
      <div class="body">
        <button class="btn wide" data-act="lock" aria-label="${locked ? "Déverrouiller" : "Verrouiller"}">
          <ha-icon icon="${locked ? "mdi:lock" : "mdi:lock-open-variant"}"></ha-icon></button>
        <div class="readout"><div class="digits text">${esc(this._text(s))}</div></div>
      </div>`;
  }

  _run(s) {
    const isButton = this._config.entity.startsWith("button.");
    return `
      <div class="body">
        <button class="btn wide" data-act="run" aria-label="${isButton ? "Appuyer" : "Lancer"}">
          <ha-icon icon="mdi:gesture-tap-button"></ha-icon></button>
        <div class="readout"><div class="digits text">${esc(isButton ? "Prêt" : this._text(s))}</div></div>
      </div>`;
  }

  /* --- Prévisions météo (WebSocket officiel, repli sur les attributs) */

  async _subscribeForecast() {
    const entity = this._config?.entity;
    if (!entity || this._fcEntity === entity || !this._hass?.connection) return;
    this._unsubscribeForecast();
    this._fcEntity = entity;
    try {
      const unsub = await this._hass.connection.subscribeMessage(
        (ev) => {
          this._forecast = ev.forecast ?? [];
          this.render();
        },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: entity }
      );
      if (this._fcEntity === entity) this._unsubForecast = unsub;
      else unsub();
    } catch (err) {
      console.warn("HA Epure : prévisions indisponibles, repli sur les attributs.", err);
    }
  }

  _unsubscribeForecast() {
    this._unsubForecast?.();
    this._unsubForecast = undefined;
    this._fcEntity = undefined;
    this._forecast = null;
  }

  /* --- Interactions ---------------------------------------------- */

  _onClick(e) {
    const el = e.target.closest?.("[data-act]");
    const s = this._state;
    if (!el || !s) return;
    const dom = this._config.entity.split(".")[0];
    const a = s.attributes ?? {};

    switch (el.dataset.act) {
      case "toggle":
        this._call(dom, s.state === "on" ? "turn_off" : "turn_on");
        break;
      case "run":
        this._call(dom, dom === "button" ? "press" : "turn_on");
        break;
      case "lock":
        this._call("lock", s.state === "locked" ? "unlock" : "lock");
        break;
      case "media":
        this._call("media_player", el.dataset.svc);
        break;
      case "cover":
        this._call("cover", el.dataset.svc);
        break;
      case "mode":
        this._call("climate", "set_hvac_mode", { hvac_mode: el.dataset.mode });
        break;
      case "climate-power": {
        const first = (a.hvac_modes ?? []).find((m) => m !== "off") ?? "heat";
        this._call("climate", "set_hvac_mode", { hvac_mode: s.state === "off" ? first : "off" });
        break;
      }
      case "temp": {
        const step = Number(a.target_temp_step ?? 0.5);
        const next = Math.round((Number(a.temperature) + Number(el.dataset.delta)) / step) * step;
        const bounded = clamp(Number(next.toFixed(2)), Number(a.min_temp ?? 7), Number(a.max_temp ?? 35));
        this._call("climate", "set_temperature", { temperature: bounded });
        break;
      }
      default:
        break;
    }
  }

  _onInput(e) {
    const t = e.target;
    if (t.type !== "range" || !t.dataset.act) return;
    this._dragging = true;
    t.style.setProperty("--p", `${pctOf(Number(t.value), Number(t.min), Number(t.max))}%`);
    const out = this._card.querySelector('[data-role="out"]');
    if (out) out.innerHTML = `${esc(t.value)}<small>${esc(t.dataset.unit ?? "")}</small>`;
  }

  _onChange(e) {
    const t = e.target;
    const act = t.dataset?.act;
    if (!["volume", "position", "number"].includes(act)) return;
    this._dragging = false;
    const v = Number(t.value);
    if (act === "volume") this._call("media_player", "volume_set", { volume_level: v / 100 });
    if (act === "position") this._call("cover", "set_cover_position", { position: v });
    if (act === "number") this._call(this._config.entity.split(".")[0], "set_value", { value: v });
  }

  _onKey(e) {
    const el = e.target;
    if (el.dataset?.act !== "knob") return;
    const step = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
    if (!step) return;
    e.preventDefault();
    const pct = clamp(Number(el.dataset.pct ?? 0) + step, 0, 1);
    this._paintKnob(el, pct);
    this._setLight(pct);
  }

  /* --- Bouton rotatif -------------------------------------------- */

  _pctFromPointer(e, el) {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = -(e.clientY - (r.top + r.height / 2));
    const deg = (Math.atan2(dx, dy) * 180) / Math.PI; // 0 = haut, sens horaire
    return clamp((deg + 135) / 270, 0, 1);
  }

  _paintKnob(el, pct) {
    el.innerHTML = knobSvg(pct);
    el.dataset.pct = String(pct);
    const out = this._card.querySelector('[data-role="pct"]');
    if (out) out.textContent = String(Math.round(pct * 100));
  }

  _knobDown(e, el) {
    e.preventDefault();
    el.focus?.();
    this._dragging = true;
    el.setPointerCapture?.(e.pointerId);

    let last = 0;
    const move = (ev) => {
      const pct = this._pctFromPointer(ev, el);
      this._paintKnob(el, pct);
      if (Date.now() - last > 200) {
        last = Date.now();
        this._setLight(pct);
      }
    };
    const up = (ev) => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      this._dragging = false;
      this._setLight(this._pctFromPointer(ev, el));
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    move(e);
  }

  _setLight(pct) {
    const bri = Math.round(pct * 100);
    if (bri === 0) this._call("light", "turn_off");
    else this._call("light", "turn_on", { brightness_pct: bri });
  }
}

/* ------------------------------------------------------------------ */
/* Enregistrement                                                      */
/* ------------------------------------------------------------------ */
if (!customElements.get("ha-epure-card")) {
  customElements.define("ha-epure-card", HaEpureCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "ha-epure-card",
  name: "HA Epure",
  description:
    "Carte épurée et polyvalente : lumière, prise, capteur, climatisation, météo, média, volet…",
  preview: false,
});

console.info(
  `%c HA EPURE %c v${EPURE_VERSION} `,
  "background:#ffa64d;color:#111;font-weight:700",
  "background:#1a1815;color:#ffa64d"
);

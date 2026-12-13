/* Lovelace Electro Card v0.0.9
 * Optional per-field decimal precision; v0.0.8 layout preserved.
 */
import "./lovelace-electro-card-v0.0.8.js";

const VERSION = "0.0.9";
const Card = customElements.get("lovelace-electro-card");
const previousRender = Card.prototype._render;
const previousSetConfig = Card.prototype.setConfig;
const FIELDS = {
  "grid_import_power": [
    "[data-v005=\"net-power\"]",
    "W",
    0
  ],
  "grid_frequency": [
    "[data-v005=\"frequency\"]",
    "Hz",
    1,
    null,
    "f  "
  ],
  "grid_voltage_l1": [
    "[data-v005=\"voltage-L1\"]",
    "",
    1
  ],
  "grid_current_l1": [
    "[data-v005=\"current-L1\"]",
    "",
    1
  ],
  "grid_power_l1": [
    "[data-v005=\"power-L1\"]",
    "",
    0
  ],
  "grid_voltage_l2": [
    "[data-v005=\"voltage-L2\"]",
    "",
    1
  ],
  "grid_current_l2": [
    "[data-v005=\"current-L2\"]",
    "",
    1
  ],
  "grid_power_l2": [
    "[data-v005=\"power-L2\"]",
    "",
    0
  ],
  "grid_voltage_l3": [
    "[data-v005=\"voltage-L3\"]",
    "",
    1
  ],
  "grid_current_l3": [
    "[data-v005=\"current-L3\"]",
    "",
    1
  ],
  "grid_power_l3": [
    "[data-v005=\"power-L3\"]",
    "",
    0
  ],
  "house_main_power": [
    "text[x=\"462\"][y=\"566\"]",
    "W",
    0
  ],
  "pv_roof_power": [
    "text[x=\"1220\"][y=\"95\"]",
    "W",
    0
  ],
  "pv_roof_energy": [
    "text[x=\"1220\"][y=\"124\"]",
    "kWh",
    1
  ],
  "pv_roof_voltage": [
    "text[x=\"1220\"][y=\"153\"]",
    "V",
    1
  ],
  "mppt_left_power": [
    "text[x=\"655\"][y=\"307\"]",
    "W",
    0,
    "pv_roof_power"
  ],
  "mppt_left_current": [
    "text[x=\"655\"][y=\"336\"]",
    "A",
    1
  ],
  "mppt_left_voltage": [
    "text[x=\"655\"][y=\"365\"]",
    "V",
    1,
    "pv_roof_voltage"
  ],
  "pv_balcony_power": [
    "text[x=\"1450\"][y=\"247\"]",
    "W",
    0
  ],
  "pv_balcony_energy": [
    "text[x=\"1450\"][y=\"276\"]",
    "kWh",
    1
  ],
  "pv_balcony_voltage": [
    "text[x=\"1450\"][y=\"305\"]",
    "V",
    1
  ],
  "mppt_right_power": [
    "text[x=\"925\"][y=\"307\"]",
    "W",
    0,
    "pv_balcony_power"
  ],
  "mppt_right_current": [
    "text[x=\"925\"][y=\"336\"]",
    "A",
    1
  ],
  "mppt_right_voltage": [
    "text[x=\"925\"][y=\"365\"]",
    "V",
    1,
    "pv_balcony_voltage"
  ],
  "backup_loads_power": [
    "text[x=\"1144\"][y=\"566\"]",
    "W",
    0
  ],
  "critical_loads_power": [
    "text[x=\"1395\"][y=\"566\"]",
    "W",
    0
  ],
  "battery_left_soc": [
    "text[x=\"468\"][y=\"798\"]",
    "%",
    0
  ],
  "battery_left_voltage": [
    "text[x=\"468\"][y=\"827\"]",
    "V",
    2
  ],
  "battery_right_soc": [
    "text[x=\"1113\"][y=\"798\"]",
    "%",
    0
  ],
  "battery_right_voltage": [
    "text[x=\"1113\"][y=\"827\"]",
    "V",
    2
  ],
  "battery_total_soc": [
    "text[x=\"670\"][y=\"795\"]",
    "%",
    0,
    null,
    "SoC : "
  ],
  "battery_total_voltage": [
    "text[x=\"845\"][y=\"795\"]",
    "V",
    2
  ],
  "battery_total_current": [
    "text[x=\"670\"][y=\"827\"]",
    "A",
    2
  ],
  "battery_total_power": [
    "text[x=\"845\"][y=\"827\"]",
    "W",
    0
  ],
  "time_to_soc": [
    "[data-v007=\"forecast-panel\"] text[x=\"55\"][y=\"443\"]",
    null,
    1
  ],
  "remaining_autonomy": [
    "[data-v007=\"forecast-panel\"] text[x=\"55\"][y=\"499\"]",
    null,
    1
  ],
  "charge_discharge_rate": [
    "[data-v007=\"forecast-panel\"] text[x=\"55\"][y=\"555\"]",
    null,
    1
  ]
};
const FORECAST_ENTITIES = {
  "time_to_soc": "sensor.victron_over_mqtt_temps_de_charge",
  "remaining_autonomy": "sensor.victron_over_mqtt_autonomie_charge_battery_dyness_full_empty",
  "charge_discharge_rate": "sensor.autonomie_charge_battery_dyness_per_percent"
};

function precision(config,key){
  const value=config?.decimals?.[key];
  return Number.isInteger(value)&&value>=0&&value<=3?value:null;
}
function stateFor(card,key){
  const cfg=card._config||{};
  let id=cfg[key]||FORECAST_ENTITIES[key];
  if(!id&&/^grid_voltage_l[123]$/.test(key)){
    const legacy=cfg.grid_voltage;
    const ids=(Array.isArray(legacy)?legacy:typeof legacy==="string"?legacy.split(/[\s,]+/):[]).filter(v=>typeof v==="string"&&v.trim()&&v.trim().toLowerCase()!=="none");
    id=ids[Number(key.slice(-1))-1];
  }
  return typeof id==="string"?card._hass?.states?.[id.trim()]:undefined;
}
function numericState(state){
  const raw=state?.state;
  if(raw==null||String(raw).trim()==="")return null;
  const n=Number(raw);
  return Number.isFinite(n)?n:null;
}
function applyDecimals(){
  const root=this.shadowRoot;
  if(!root||!this._config)return;
  for(const [key,[selector,unit,,fallback,prefix=""]] of Object.entries(FIELDS)){
    const digits=precision(this._config,key);
    if(digits===null)continue;
    const node=root.querySelector(selector);
    if(!node)continue;
    let state=stateFor(this,key);
    let value=numericState(state);
    if(value===null&&fallback){state=stateFor(this,fallback);value=numericState(state);}
    // Keep unavailable and nonnumeric forecast text as produced by earlier layers.
    if(value===null)continue;
    const formatted=new Intl.NumberFormat("fr-FR",{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
    const suffix=unit===null?state?.attributes?.unit_of_measurement:unit;
    node.textContent=prefix+formatted+(suffix?" "+suffix:"");
  }
}
function renderEditorDecimals(){
  const root=this.shadowRoot;
  if(!root)return;
  const section=document.createElement("section");
  const title=document.createElement("h3");
  title.textContent="Décimales par capteur";
  const help=document.createElement("p");
  help.className="intro";
  help.textContent="Choisis de 0 à 3 décimales pour les valeurs numériques affichées. Par défaut, la précision d’origine est conservée.";
  const details=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent="Afficher les réglages de précision";
  const fields=document.createElement("div");
  fields.className="fields";
  fields.style.marginTop="12px";
  for(const [key,field] of Object.entries(FIELDS)){
    const picker=root.querySelector(`ha-entity-picker[data-key="${key}"]`);
    const label=document.createElement("label");
    label.style.display="flex";
    label.style.flexDirection="column";
    label.style.gap="4px";
    const caption=document.createElement("span");
    caption.textContent=`${picker?.label||key} (${key})`;
    const select=document.createElement("select");
    select.setAttribute("aria-label",caption.textContent);
    select.style.cssText="padding:8px;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:4px;font:inherit";
    const values=[["",field[1]===null?"Par défaut (jusqu’à 1)":"Par défaut ("+field[2]+")"],...Array.from({length:4},(_,i)=>[String(i),String(i)])];
    for(const [value,text] of values){const option=document.createElement("option");option.value=value;option.textContent=text;select.appendChild(option);}
    select.value=String(precision(this._config,key)??"");
    select.addEventListener("change",()=>{
      const config={...this._config};
      const decimals={...config.decimals};
      if(select.value==="")delete decimals[key];else decimals[key]=Number(select.value);
      if(Object.keys(decimals).length)config.decimals=decimals;else delete config.decimals;
      this._config=config;
      this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
    });
    label.append(caption,select);fields.appendChild(label);
  }
  details.open=Object.keys(this._config?.decimals||{}).length>0;
  details.append(summary,fields);section.append(title,help,details);root.appendChild(section);
}

Card.prototype._render = function () {
  previousRender.call(this);
  applyDecimals.call(this);
};

// Earlier layers also update some text after setConfig triggers _render.
Card.prototype.setConfig = function (config) {
  previousSetConfig.call(this, config);
  applyDecimals.call(this);
};

const PreviousEditor = customElements.get("lovelace-electro-card-editor-v007");
class LovelaceElectroCardEditorV009 extends PreviousEditor {
  _render() {
    super._render();
    renderEditorDecimals.call(this);
  }
}
if (!customElements.get("lovelace-electro-card-editor-v009")) {
  customElements.define("lovelace-electro-card-editor-v009", LovelaceElectroCardEditorV009);
}
Card.getConfigElement = () => document.createElement("lovelace-electro-card-editor-v009");
if (Array.isArray(window.customCards)) {
  const entry = window.customCards.find(card => card.type === "lovelace-electro-card");
  if (entry) entry.description = "2D electrical-system card v" + VERSION + " — per-sensor decimal precision";
}
console.info("LOVELACE-ELECTRO-CARD v" + VERSION);

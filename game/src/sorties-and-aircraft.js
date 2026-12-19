// EBBMARK POST content: 12 sorties, 4 bush planes, 18 refits, 5 delta fields.
// Every number in the entry title is counted from these tables.

export const FIELDS = [
  { id: "silt", name: "Siltmouth Mudflat", kind: "mudflat", elev: 2, tide: true, hue: "#8a6a44" },
  { id: "reed", name: "Reedham Grass Strip", kind: "grass", elev: 46, tide: false, hue: "#5d7a3a" },
  { id: "heron", name: "Heron Steps Float Dock", kind: "float", elev: 0, tide: false, hue: "#2e6f7a" },
  { id: "lamp", name: "Lamp Rock Lighthouse Strip", kind: "rock", elev: 88, tide: false, hue: "#6b6259" },
  { id: "gull", name: "Gullbank Mudflat", kind: "mudflat", elev: 3, tide: true, hue: "#96754a" },
];

export const AIRCRAFT = [
  { id: "pipit", name: "Pipit-2 Postplane", price: 0, power: 0.82, stall: 42, tank: 62, cargo: 180, hull: 80, paint: "#e8b23a", trim: "#7a3b1e", note: "Light, honest, thirsty in a headwind." },
  { id: "cormorant", name: "Cormorant Floatplane", price: 900, power: 0.95, stall: 47, tank: 84, cargo: 260, hull: 100, paint: "#3f8f8a", trim: "#173f3c", note: "Floats forgive a wet arrival." },
  { id: "harrier", name: "Harrier Mail Twin", price: 2100, power: 1.12, stall: 54, tank: 110, cargo: 380, hull: 115, paint: "#c8542e", trim: "#40231a", note: "Two engines, one temper." },
  { id: "ebbmaster", name: "Ebbmaster Heavy Hauler", price: 4200, power: 1.28, stall: 60, tank: 150, cargo: 560, hull: 140, paint: "#e6e0cf", trim: "#8a2f2f", note: "Carries the whole delta, lands like it." },
];

export const REFITS = [
  { cat: "Engine", name: "Polished intake", cost: 180, fx: "power +4%" },
  { cat: "Engine", name: "High-pitch prop", cost: 420, fx: "cruise +7 kt" },
  { cat: "Engine", name: "Storm carburettor", cost: 800, fx: "gust power loss halved" },
  { cat: "Tank", name: "Wing bladder tank", cost: 220, fx: "fuel +18 L" },
  { cat: "Tank", name: "Ferry drum rack", cost: 500, fx: "fuel +36 L, cargo -40 kg" },
  { cat: "Tank", name: "Lean-mixture kit", cost: 760, fx: "burn -15%" },
  { cat: "Mud gear", name: "Wide tundra tyres", cost: 260, fx: "bogged risk halved" },
  { cat: "Mud gear", name: "Spray rails", cost: 480, fx: "wet-strip drag -40%" },
  { cat: "Mud gear", name: "Amphibious floats", cost: 950, fx: "float-dock landings anywhere wet" },
  { cat: "Wing", name: "Vortex generators", cost: 300, fx: "stall -5 kt" },
  { cat: "Wing", name: "Barn-door flaps", cost: 560, fx: "touchdown window wider" },
  { cat: "Wing", name: "Droop wingtips", cost: 840, fx: "bank turn rate +20%" },
  { cat: "Instruments", name: "Lit tide clock", cost: 200, fx: "ebb window always readable" },
  { cat: "Instruments", name: "Crosswind streamer", cost: 440, fx: "gust warning 2 s early" },
  { cat: "Instruments", name: "Recorder drum", cost: 700, fx: "debrief grades pay +10%" },
  { cat: "Lights & weather", name: "PAPI lamp pair", cost: 240, fx: "glidepath lamps at mudflats" },
  { cat: "Lights & weather", name: "Storm shutters", cost: 520, fx: "rain damage halved" },
  { cat: "Lights & weather", name: "Beacon receiver", cost: 820, fx: "night rings glow through murk" },
];

const S = (n, type, title, from, to, dist, wind, ebb, pay, mood, brief) =>
  ({ n, type, title, from, to, dist, wind, ebb, pay, mood, brief });

export const SORTIES = [
  S(1, "mail", "First Post to Siltmouth", "reed", "silt", 14, 6, 300, 220, "gold", "Drop the mail sack over the stilt village, then land before the flat floods."),
  S(2, "rings", "Reedham Ring Survey", "reed", "reed", 18, 8, 0, 260, "gold", "Thread six survey rings in order and bring the camera home."),
  S(3, "medevac", "Heron Steps Medevac", "heron", "reed", 16, 10, 0, 340, "dusk", "Pick up the fever patient at the float dock. Gentle landings only."),
  S(4, "mail", "Gullbank Parcel Run", "silt", "gull", 20, 12, 260, 380, "gold", "Two mudflats, one ebb. The far flat drowns first."),
  S(5, "night", "Lamp Rock Night Beacon", "reed", "lamp", 22, 11, 0, 460, "night", "Follow the lighthouse sweep and the PAPI lamps to the rock strip."),
  S(6, "evac", "Storm Evac: Siltmouth", "silt", "reed", 15, 18, 220, 520, "storm", "Lift six villagers off the flat before the front arrives."),
  S(7, "rings", "Delta Mouth Survey", "heron", "gull", 26, 14, 240, 560, "dusk", "Eight rings over the channels, then a mudflat arrival on the ebb."),
  S(8, "medevac", "Night Medevac to Lamp Rock", "gull", "lamp", 24, 15, 200, 640, "night", "A broken leg at Gullbank, a surgeon at the lighthouse. Beat the tide out."),
  S(9, "deadstick", "Dead-Stick over the Channels", "reed", "heron", 19, 9, 0, 600, "gold", "The engine will quit. Glide to any strip you can reach."),
  S(10, "evac", "Front Runner Evac", "gull", "reed", 23, 22, 190, 780, "storm", "Rain, gusts, a closing flat. Divert early or commit fully."),
  S(11, "mail", "The Long Ebb Mail", "lamp", "silt", 30, 16, 210, 860, "dusk", "Rock to mudflat at last light with the tide already turning."),
  S(12, "storm", "Ebbmaster's Last Post", "silt", "gull", 28, 26, 170, 1200, "stormnight", "Storm, night and a rising tide. Deliver, land, become Ebbmaster."),
];

export const DAMAGE_PARTS = ["engine", "wing", "tail", "gear", "instruments", "hull"];
export const RANKS = ["Trainee", "Post Runner", "Delta Pilot", "Storm Hand", "Ebbmaster"];
export const fieldById = (id) => FIELDS.find((f) => f.id === id);

// These values belong to the simulation. They are not outdoor safety thresholds.
const survivalRules = Object.freeze({
  initialDaylight: 90,
  resourceMaximum: 100,
  lowDaylight: 25,
  lowEnergy: 40,
  lowWarmth: 35,
  minutesPerPreparedItem: 1,
  unstagedRetrievalMinutes: 1
});

function initialResources() {
  return { energy: survivalRules.resourceMaximum, daylight: survivalRules.initialDaylight, warmth: survivalRules.resourceMaximum };
}

function initialEquipment() {
  return {
    phone: {battery:18, signal:false, offlineMap:true, locationConfirmed:false},
    flashlight: {battery:65, on:false},
    compass: {},
    jacket: {equipped:false, dry:true},
    water: {remainingMl:350, capacityMl:750},
    snack: {quantity:1},
    firstAid: {basicSupplies:true},
    blanket: {quantity:1, deployed:false},
    whistle: {working:true},
    map: {locationConfirmed:false}
  };
}

function simulatedTime(minutes) {
  const time = (16 * 60 + minutes) % (24 * 60);
  return [Math.floor(time / 60), time % 60].map(value => String(value).padStart(2, "0")).join(":");
}

function daylightPhase(daylight) {
  if (daylight === 0) return "Night";
  if (daylight <= survivalRules.lowDaylight) return "Twilight";
  if (daylight <= 55) return "Sunset";
  return "Afternoon";
}

function daylightLighting(daylight, chapter) {
  const remaining = daylight / survivalRules.initialDaylight;
  const twilight = Math.max(0, 1 - daylight / survivalRules.lowDaylight);
  const dusk = Math.max(0, 1 - daylight / 75);
  const stars = chapter === 3 ? twilight ** 3 : 0;
  // Canopy and terrain affect local exposure without advancing the clock.
  const exposure = chapter === 3 ? .56 : chapter === 2 ? .88 : 1;
  return {
    stars,
    brightness: exposure * (.26 + .74 * Math.sqrt(remaining)),
    saturation: .72 + .28 * remaining,
    sunset: Math.min(.36, (chapter === 2 && daylight > 25 ? .10 : 0) + .32 * dusk * (1 - twilight)),
    twilight: .34 * twilight
  };
}

function advanceSurvival(state, { minutes = 0, energy = 0, warmth = 0 }) {
  const lamp = state.equipmentState.flashlight;
  if (lamp.on) {
    lamp.battery = Math.max(0, lamp.battery - minutes * .5);
    if (lamp.battery === 0) lamp.on = false;
  }
  state.simulation.elapsedMinutes += minutes;
  const bounded = value => Math.max(0, Math.min(survivalRules.resourceMaximum, value));
  state.resources = {
    energy: bounded(state.resources.energy + energy),
    daylight: Math.max(0, survivalRules.initialDaylight - state.simulation.elapsedMinutes),
    warmth: bounded(state.resources.warmth + warmth)
  };
}

function survivalWarnings({ daylight, energy, warmth }) {
  const warnings = [];
  if (daylight > 0 && daylight <= survivalRules.lowDaylight) warnings.push("Limited daylight");
  if (energy <= survivalRules.lowEnergy) warnings.push("Low energy");
  if (warmth <= survivalRules.lowWarmth) warnings.push("Low warmth");
  return warnings;
}

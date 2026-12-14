
"use strict";

// SURVIVAL EXPLORER 3.0
// CS6460 Educational Technology

const $ = id => document.getElementById(id);
const screens = [
  "welcome", "game", "ending", "evaluation"
];

let mode = "practice";
let state;
let quizStage = "pre";
let completedPreAssessment = null;
let soundEnabled = false;
let audioContext = null;
let audioNodes = [];
let audioMaster = null;
let audioTimers = [];
let soundScene = null;

const equipment = {
  map: {
    emoji: "🗺️",
    name: "Trail Map",
    description:
      "The map shows several trails, but you cannot identify your exact position. You need reliable landmarks to use it confidently."
  },
  flashlight: {
    emoji: "🔦",
    name: "Flashlight",
    description:
      "The flashlight works, but its batteries are limited. It may help you inspect nearby hazards after dark."
  },
  whistle: {
    emoji: "📣",
    name: "Whistle",
    description:
      "The whistle can help you signal your location with less effort than repeatedly shouting."
  },
  jacket: {
    emoji: "🧥",
    name: "Warm Jacket",
    description:
      "An insulating layer helps reduce heat loss when temperatures fall, especially if you stop moving."
  }
};

const reasoningFactors = {
  equipment: "Available equipment",
  resources: "Current survival resources",
  priorKnowledge: "Previous knowledge",
  guessed: "Instinct or unsure"
};

const clueCardNotes = {
  sign: "The damaged sign gives no clear direction.",
  tracks: "The tracks’ age and destination are unknown.",
  sky: "The sun is nearing the mountain ridge.",
  map: "The map shows trails. Your location is uncertain.",
  flashlight: "The flashlight works. Its batteries are limited.",
  whistle: "A whistle can signal with less effort than repeated shouting.",
  jacket: "Insulation can slow heat loss.",
  ground: "The ground ahead is uneven.",
  wind: "The wind is picking up.",
  clearing: "The clearing offers some shelter. Nearby hazards are unverified."
};

const supplementaryEquipment = {
  compass:{emoji:"🧭",name:"Compass",description:"Heading follows your view on the fictional trail schematic."},
  water:{emoji:"💧",name:"Water Bottle",description:"Carried drinking water. This simulation does not model hydration."},
  snack:{emoji:"▰",name:"Energy Bar",description:"A snack carried in the pack."},
  firstAid:{emoji:"✚",name:"First Aid Kit",description:"Basic first aid supplies. This simulation does not model treatment."},
  blanket:{emoji:"▧",name:"Emergency Blanket",description:"Single-use emergency insulation for a stationary plan in this simulation."},
  phone:{emoji:"📱",name:"Phone",description:"An available device can hold offline information. Signal and battery limits still matter."}
};
const backpackCatalog = {...equipment, ...supplementaryEquipment};

const scenes = [
  {
    title: "The Missing Trail",
    tag: "CHAPTER 1 · THE FOREST",
    visual: "afternoon",
    story:
      "You have lost the hiking trail. Your phone has no signal. The forest is quiet, but the sun is getting lower.",
    question: "What should you do first?",
    hint:
      "You don't yet know which direction is safe. Gather reliable information before moving.",
    clues: activeWorldClues,
    choices: [
      {
        label: "Follow the footprints deeper into the forest",
        safe: false,
        delta: [-15, -25, -7],
        result:
          "The footprints fade. The forest looks unfamiliar, and you have lost valuable daylight.",
        why:
          "Footprints are not reliable evidence of a safe route. Following them without orientation may increase disorientation."
      },
      {
        label: "Stop, assess your surroundings, and plan",
        safe: true,
        delta: [-4, -9, -3],
        result:
          "You pause, examine the available clues, and avoid committing to an uncertain route.",
        why:
          "Pausing to assess the situation can reduce unnecessary movement and help identify hazards and reliable information."
      },
      {
        label: "Run downhill and hope to find a road",
        safe: false,
        delta: [-24, -22, -13],
        result:
          "The slope is steep and uneven. You stumble, become tired, and lose sight of familiar landmarks.",
        why:
          "Downhill does not necessarily mean safety. Moving quickly on unfamiliar terrain increases risk."
      }
    ]
  },
  {
    title: "Prepare for the Night",
    tag: "CHAPTER 2 · PREPARATION",
    visual: "sunset",
    story:
      "You reach a resting point above the same valley. Check the light, the ground, and what you carried in your backpack before darkness.",
    question: "Prepare for the Night",
    hint:
      "Think about warmth, visibility, signaling, and the uncertainty of your location.",
    clues: [
      {
        id: "map",
        emoji: "🗺️",
        name: "Map",
        x: 26, y: 42,
        text: equipment.map.description
      },
      {
        id: "flashlight",
        emoji: "🔦",
        name: "Flashlight",
        x: 64, y: 39,
        text: equipment.flashlight.description
      },
      {
        id: "whistle",
        emoji: "📣",
        name: "Whistle",
        x: 42, y: 61,
        text: equipment.whistle.description
      },
      {
        id: "jacket",
        emoji: "🧥",
        name: "Jacket",
        x: 78, y: 64,
        text: equipment.jacket.description
      }
    ],
    choices: []
  },
  {
    title: "When Darkness Falls",
    tag: "CHAPTER 3 · NIGHT",
    visual: "night",
    story:
      "You reach an uneven wooded footpath. Check how much light remains and how the cooler air affects your plan. Your earlier decisions now matter.",
    question: "Your Plan for the Night",
    hint:
      "Consider the risks of poor visibility and how your available supplies can help.",
    clues: [
      {
        id: "ground",
        emoji: "🪨",
        name: "Terrain",
        x: 80, y: 62,
        text:
          "Nearby ground is uneven. Moving farther in darkness may expose you to hazards you cannot see."
      },
      {
        id: "wind",
        emoji: "🌬️",
        name: "Cold Wind",
        x: 76, y: 32,
        text:
          "The wind is picking up. Remaining exposed may increase heat loss."
      },
      {
        id: "clearing",
        emoji: "🌲",
        name: "Clearing",
        x: 57, y: 48,
        text:
          "You can see a relatively sheltered area nearby. You still need to check it for immediate hazards."
      },
      {
        id: "supplies",
        emoji: "🎒",
        name: "Supplies",
        x: 41, y: 46,
        text:
          "Your prepared items: {items}. Think about what they can actually help you do."
      }
    ],
    choices: []
  }
];

const assessmentPairs = [
  {
    id: "verify_route", objectiveId: "LO2",
    pre: {q:"You reach a forest junction and find that the sign is damaged. What is the soundest basis for choosing a route?", a:["Choose the trail with the most footprints.", "Check whether a known landmark and your map agree.", "Take the branch that looks less steep."], correct:1},
    post:{q:"Fog is lifting and you see an old marker beside a path. What would best support using that path?", a:["The marker looks newer than the others.", "The path appears to be well used.", "The marker and a recognizable landmark match reliable route information."], correct:2}
  },
  {
    id: "weigh_visibility_risk", objectiveId: "LO1",
    pre: {q:"Light is fading and the uneven trail ahead is unfamiliar. What makes continuing risky?", a:["You may miss hazards and lose your bearings.", "You could arrive later than expected even if you stay on route.", "You may have to carry your gear for longer than planned."], correct:0},
    post:{q:"Thick fog hides the next trail marker on an unfamiliar slope. Which risk most directly increases?", a:["You may use up more of your drinking water.", "You may step onto unsafe ground or lose the route.", "You may need more time to adjust your equipment."], correct:1}
  },
  {
    id: "prioritize_warmth", objectiveId: "LO3",
    pre: {q:"You expect to wait in cool air. Which item is most useful for limiting heat loss?", a:["A trail map", "A signaling whistle", "An insulating jacket"], correct:2},
    post:{q:"You’re stopped and the wind is picking up. Which use of your gear directly addresses getting colder?", a:["Put on an insulating layer.", "Scan the slope with a flashlight.", "Check your position on the map."], correct:0}
  },
  {
    id: "conserve_signaling_effort", objectiveId: "LO3",
    pre: {q:"You need to signal while conserving energy. How could a whistle help?", a:["Use it to locate a route by listening for echoes.", "Use short signals in place of repeated shouting.", "Keep blowing it continuously so someone is sure to hear."], correct:1},
    post:{q:"You have stopped to wait for help and feel tired. Which signaling choice uses less effort while keeping the chance to listen?", a:["Call out continuously while walking around.", "Save the whistle and keep shouting from one place.", "Use brief whistle signals with quiet pauses."], correct:2}
  },
  {
    id: "reassess_after_change", objectiveId: "LO4",
    pre: {q:"You learned to verify routes with landmarks. On a desert walk, blowing dust hides the next marked turn. How would you apply that rule?", a:["Pause in a safe spot and verify the marked route before moving.", "Follow the clearest set of tracks across the sand.", "Walk toward the highest point to look for the route."], correct:0},
    post:{q:"You learned to verify routes with landmarks. On a meadow trail, mist hides the junction on your map. How would you apply that rule?", a:["Follow the widest path until the mist clears.", "Pause in a safe spot and check the map against a landmark you can identify.", "Follow the path that heads toward lower ground."], correct:1}
  }
];
const assessmentQuestions = stage => assessmentPairs.map(({id, objectiveId, [stage]: question}) => ({
  id, itemId:stage + "_" + id + "_v2", objectiveId, objective:assessmentObjectives[objectiveId], ...question
}));
const newAssessment = () => ({status:"not_started", score:null, responses:[], resolvedAt:null});

function newState(chosenMode = mode) {
  return {
    sessionId: globalThis.crypto.randomUUID?.() ?? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join(""),
    mode: chosenMode,
    resources: initialResources(),
    simulation: {elapsedMinutes: 0},
    learningEncounters: [],
    scene: 0,
    world: newWorldState(),
    explored: {},
    discoveredDescriptions: {},
    explorationReminders: [],
    inventory: [],
    preparation: null,
    retrievedEquipment: [],
    nightPlanDraft: {},
    nightPlan: null,
    decisions: [],
    hints: 0,
    selectedChoices: {},
    transfer: null,
    transferSkipped: false,
    standardized: false,
    practiceRetries: [],
    equipmentInspections: [],
    equipmentSelections: [],
    equipmentUses: [],
    equipmentState: initialEquipment(),
    equipmentEffects: [],
    backpackAvailable: true,
    assessments: {pre:newAssessment(), post:newAssessment()},
    chapterCompletions: [],
    events: [],
    startedAt: new Date().toISOString(),
    finishedAt: null
  };
}

function logEvent(type, detail = {}) {
  state.events.push({
    type,
    sequence: state.events.length + 1,
    sceneIndex: state.scene,
    chapter: state.scene + 1,
    scene: state.scene,
    timestamp: new Date().toISOString(),
    ...(currentWorldLocation() ? {locationId: state.world.currentLocationId} : {}),
    ...detail
  });
}

function showScreen(name) {
  document.body.dataset.screen = name;
  $("backpackBtn").hidden = name !== "game";
  screens.forEach(id => {
    $(id).hidden = id !== name;
  });
  window.scrollTo(0, 0);
}

function clamp(value, max = 100) {
  return Math.max(0, Math.min(max, value));
}

function updateHUD() {
  const r = state.resources;
  const warning = $("survivalNotice");
  const message = survivalWarnings(r).join(" · ");
  if (warning.textContent !== message) warning.textContent = message;
  warning.hidden = !message;
  updateEquipmentEnvironment();
  for (const key of ["energy", "daylight", "warmth"]) {
    const max = key === "daylight" ? survivalRules.initialDaylight : survivalRules.resourceMaximum;
    $(key + "Text").textContent =
      r[key] + (key === "daylight" ? " min" : "");
    const bar = $(key + "Bar");
    bar.style.width = (r[key] / max * 100) + "%";
    bar.style.background =
      r[key] / max < 0.25 ? "#c46a4e" : "#4d9770";
  }
}

function exploredForScene() {
  if (!state.explored[state.scene]) {
    state.explored[state.scene] = [];
  }
  return state.explored[state.scene];
}

function currentLearningCheckpoint() {
  return learningCheckpoints[state.scene];
}

function noteLearningEncounter(trigger, subject) {
  const checkpoint = currentLearningCheckpoint();
  const environment = survivalSnapshot();
  const locationId = environment.locationId;
  if (state.learningEncounters.some(event => event.checkpointId === checkpoint.id &&
      event.trigger === trigger && event.subject === subject && event.locationId === locationId)) return;
  const encounter = {
    checkpointId:checkpoint.id, objective:checkpoint.objective, chapter:state.scene + 1,
    trigger, subject, locationId, conditions:environment.environment
  };
  state.learningEncounters.push(encounter);
  logEvent("learning_opportunity", encounter);
}

function currentCheckpointComplete() {
  return state.decisions.some(decision => decision.learningCheckpoint.id === currentLearningCheckpoint().id);
}

function equipmentIsActive(item) {
  return item === "flashlight" ? state.equipmentState.flashlight.on && state.equipmentState.flashlight.battery > 0
    : item === "jacket" && state.equipmentState.jacket.equipped;
}

function compassHeading() {
  const site = currentWorldLocation();
  const forward = site && worldTrailRoute(site.id, "forward")?.destination;
  const back = site && worldTrailRoute(site.id, "backward")?.destination;
  const reference = forward ?? back;
  const base = reference ? Math.atan2(reference.x - site.x, site.y - reference.y) * 180 / Math.PI : 0;
  return (Math.round(base + (back && !forward ? 180 : 0) + (lookViewFraction - .5) * 100) + 720) % 360;
}

function survivalEnvironment() {
  const site = currentWorldLocation();
  const daylight = state.resources.daylight;
  return {
    light: daylightPhase(daylight),
    exposure: site?.conditions.environment ?? (state.scene === 2 ? "Sheltered forest" : "Forest"),
    time: simulatedTime(state.simulation.elapsedMinutes),
    remainingDaylight: daylight,
    temperatureC: Math.max(4, 16 - Math.floor(state.simulation.elapsedMinutes / 10)),
    visibility: equipmentIsActive("flashlight") && (daylight <= 25 || state.scene === 2) ? "Nearby ground lit by flashlight"
      : daylight === 0 ? "Dark beyond nearby light" : daylight <= 25 ? "Fading visibility"
        : state.scene === 2 ? "Deep shade under the canopy" : "Natural light",
    wind: site?.conditions.wind ?? "Light among trees",
    terrain: site?.conditions.terrain ?? site?.conditions.environment ?? "Wooded trail"
  };
}

function chapterSituation() {
  const {time, light, remainingDaylight} = survivalEnvironment();
  const timing = time + " · " + light + (remainingDaylight ? " · " + remainingDaylight + " min of daylight remain." : " · No daylight remains.");
  if (state.scene === 0) return "You have lost the hiking trail. Your phone has no signal. " + timing;
  if (state.scene === 1) return "You reach a rocky resting point above the valley. " + timing;
  return "You reach a shaded, uneven wooded footpath. " + timing;
}

function survivalSnapshot() {
  return {
    elapsedMinutes: state.simulation.elapsedMinutes,
    chapter: state.scene + 1,
    locationId: currentWorldLocation()?.id ?? null,
    resources: {...state.resources},
    environment: survivalEnvironment(),
    equipment: {
      backpackAvailable:state.backpackAvailable,
      prepared:[...state.inventory],
      active:{flashlight:equipmentIsActive("flashlight"), jacket:equipmentIsActive("jacket")},
      conditions:structuredClone(state.equipmentState)
    }
  };
}

function sceneVisual() {
  const scene = scenes[state.scene];
  const photo = $("scenePhoto");
  const { daylight, energy, warmth } = state.resources;
  const phase = daylightPhase(daylight);
  const lighting = daylightLighting(daylight, state.scene + 1);
  photo.dataset.landscape = phase.toLowerCase();
  photo.style.setProperty("--landscape-brightness", lighting.brightness);
  photo.style.setProperty("--landscape-saturation", lighting.saturation);
  photo.style.setProperty("--starry-blend", lighting.stars);
  photo.style.setProperty("--sunset-opacity", lighting.sunset);
  photo.style.setProperty("--night-opacity", daylight === 0 ? 1 : 0);
  photo.style.setProperty("--twilight-opacity", lighting.twilight);
  photo.style.setProperty("--cold-opacity", .46 * (1 - clamp(warmth, 75) / 75));
  photo.style.setProperty("--fatigue-opacity", .38 * (1 - clamp(energy, 48) / 48));
  $("sceneStory").textContent = chapterSituation() + (state.scene === 2 && !state.backpackAvailable ? " Your abandoned backpack is no longer available." : "");
  $("sceneTag").textContent = state.scene === 2 ? "CHAPTER 3 · " + phase.toUpperCase() : scene.tag;
  $("sceneTime").textContent = simulatedTime(state.simulation.elapsedMinutes) + " · " + phase + " · " + state.simulation.elapsedMinutes + " min elapsed";
  if (state.scene === 2 && daylight === 0 && !state.learningEncounters.some(event =>
    event.trigger === "conditions_changed" && event.subject === "nightfall")) {
    noteLearningEncounter("conditions_changed", "nightfall");
  }

  const ambient = phase.toLowerCase();
  if (soundEnabled && soundScene !== ambient) playSceneSound(ambient);
}

const chapterMissions = [
  {
    challenge: "Choose your first response after losing the trail.",
    instructions: [
      "Use the left and right arrows to look around. Click a marked object to inspect it.",
      "Open the Backpack and select an item to inspect its condition.",
      "Select Make a plan when ready, then choose your first action.",
      "Select what influenced you in the same panel, then commit."
    ],
    practice: "Start with any nearby observation. You can make a plan without finding every clue."
  },
  {
    challenge: "Decide what you want within easy reach as daylight fades.",
    instructions: [
      "Inspect your surroundings and check your remaining daylight, energy, and warmth.",
      "Open the Backpack to inspect any gear you still have.",
      "Select Prepare for the night. Leave the slots empty or rank up to two items.",
      "Select what influenced your priorities, then commit."
    ],
    practice: "Try comparing two items by what each would let you do in your current conditions."
  },
  {
    challenge: "Build a night plan around your current conditions and available gear.",
    instructions: [
      "Look around and inspect terrain or shelter features you discover.",
      "Check your resources and any gear you still have. Use it if you choose.",
      "Select Plan for the night and choose a shelter, warmth, and signaling approach.",
      "Review your supporting evidence, then commit your plan."
    ],
    practice: "Compare what you can do now with what you planned earlier. Your resources may have changed."
  }
];

function showMissionBrief(review = false) {
  const mission = chapterMissions[state.scene];
  $("missionKicker").textContent = "Mission Brief · Chapter " + (state.scene + 1);
  $("missionTitle").textContent = scenes[state.scene].title;
  $("missionSituation").textContent = chapterSituation();
  $("missionChallenge").textContent = mission.challenge;
  $("missionObjective").textContent = "Learning objective · " + currentLearningCheckpoint().objective;
  $("missionInstructions").replaceChildren(...mission.instructions.map(step => reportElement("li", "", step)));
  $("missionPractice").hidden = mode !== "practice";
  $("missionPractice").textContent = mode === "practice" ? mission.practice : "";
  $("beginMissionBtn").textContent = review ? "Return to exploration" : "Begin Chapter";
  $("missionBrief").showModal();
}

function updateMissionProgress() {
  const chapter = state.scene + 1;
  const observations = Object.entries(state.world.observations)
    .filter(([id]) => locationsById.get(id)?.chapter === chapter)
    .reduce((total, [, entries]) => total + entries.length, 0);
  const discoveries = exploredForScene().filter(id => state.scene !== 1 || !equipment[id]).length + observations;
  const equipmentInspected = new Set(state.equipmentInspections
    .filter(entry => entry.scene === chapter).map(entry => entry.item)).size;
  const rows = [
    discoveries + (discoveries === 1 ? " observation recorded" : " observations recorded"),
    state.backpackAvailable ? equipmentInspected + (equipmentInspected === 1 ? " item inspected" : " items inspected") : "Backpack unavailable",
    state.scene === 1 ? state.inventory.length + " of 2 quick-access slots filled (optional)" : null,
    currentCheckpointComplete() ? "Mission plan committed" : "Plan pending"
  ];
  $("missionProgress").replaceChildren(...rows.filter(Boolean).map(row => reportElement("li", "", row)));
}

function renderScene() {
  selectedEvidenceCards.clear();
  $("currentMission").open = false;
  $("missionGoal").textContent = chapterMissions[state.scene].challenge;
  setGameStage("exploration");
  $("explorationNudge").hidden = true;
  $("evidenceJournal").open = false;
  $("worldMap").open = false;
  $("chapterTransition").hidden = true;
  clearEquipmentStatus();
  inspectedItem = null;
  $("itemDetail").textContent = "Inspect an object to understand its uses and limitations.";
  $("nightPackDetails").open = false;
  $("decisionSituation").textContent = state.scene === 1
    ? "Based on the conditions now, which equipment would you prioritize for immediate access?"
    : state.scene === 2 ? "Choose how to handle the location, conserve resources, and signal as conditions change." : chapterSituation();
  $("decideBtn").textContent = ["Make a plan →", "Prepare for the night →", "Plan for the night →"][state.scene];
  $("submitReasoningBtn").textContent = state.scene === 1 ? "Commit Preparation" : "Commit to Plan";
  $("decisionChapter").textContent = "Chapter " + (state.scene + 1) + " · " + currentLearningCheckpoint().objective;
  $("game").dataset.chapter = String(state.scene + 1);
  const scene = scenes[state.scene];

  $("sceneTitle").textContent = scene.title;
  $("sceneStory").textContent = scene.story;
  $("decisionTitle").textContent = scene.question;
  $("decisionPanel").querySelector(".decision-content").scrollTop = 0;
  $("hintText").hidden = true;
  $("hintText").textContent = "";
  $("hintBtn").hidden = mode === "survival";
  $("quickHintBtn").hidden = mode === "survival";
  $("showCluesBtn").hidden = mode === "survival";
  $("feedbackPanel").hidden = true;
  $("cluePanel").hidden = true;
  $("showCluesBtn").textContent = "Highlight clues";
  $("hotspots").classList.remove("show-labels");

  const current = locationsById.get(state.world.currentLocationId);
  if (current?.chapter !== state.scene + 1) visitWorldLocation(wildernessWorld.starts[state.scene]);
  renderWorldLocation();
  sceneVisual();
  renderHotspots();
  renderInventory();
  $("inventoryPanel").hidden = true;
  $("decisionPanel").hidden = true;
  $("decideBtn").hidden = false;
  renderChoices();
  updateHUD();

  logEvent("scene_enter");
  const nextStart = locationsById.get(wildernessWorld.starts[state.scene + 1]);
  if (nextStart) warmLandscapes([nextStart.asset]);
  if (state.scene === 1) warmLandscapes(["assets/yosemite-moonrise.jpg"]);
  showScreen("game");
  centerExplorationView();
  showMissionBrief();
}

function worldIsActive() {
  return Boolean(wildernessWorld.starts[state.scene]);
}

function currentWorldLocation() {
  const place = locationsById.get(state.world.currentLocationId);
  return place?.chapter === state.scene + 1 ? place : null;
}

function visitWorldLocation(id, travelSource = null, travelIncluded = false) {
  const world = state.world;
  const from = world.currentLocationId;
  const firstVisit = !world.visitedLocationIds.includes(id);
  const simulationBefore = survivalSnapshot();
  const travel = travelSource && !travelIncluded ? {
    minutes: locationsById.get(id).conditions.roughTravel ? 5 : 3,
    energy: locationsById.get(id).conditions.roughTravel ? -3 : -2
  } : null;
  if (travel) advanceSurvival(state, travel);
  world.currentLocationId = id;
  if (firstVisit) world.visitedLocationIds.push(id);
  const chapterHandoff = from !== null && locationsById.get(from)?.chapter !== state.scene + 1;
  const visit = {from, to:id, chapter:state.scene + 1, chapterHandoff, firstVisit, travel, source:travelSource, timestamp:new Date().toISOString(), simulationBefore, simulationAfter:survivalSnapshot()};
  world.navigationHistory.push(visit);
  logEvent("world_location_entered", visit);
  if (locationsById.get(id)?.learningEvents.includes(currentLearningCheckpoint().id)) {
    noteLearningEncounter("location_entered", id);
  }
}

function navigateWorld(id, source = "map") {
  if (!worldIsActive() || document.body.dataset.gameStage !== "exploration" ||
      !worldRoutes(state.world.currentLocationId).some(location => location.id === id)) return;
  const previousImage = $("worldLandscape").style.backgroundImage;
  const previousOffset = $("lookViewport").scrollLeft;
  const previousFraming = $("worldLandscape").style.backgroundPosition;
  visitWorldLocation(id, source);
  const visit = state.world.navigationHistory.at(-1);
  sceneVisual();
  updateHUD();
  renderQuickEquipment();
  const travelStatus = $("exploreGearStatus");
  const lampRanOut = visit.simulationBefore.equipment.active.flashlight && !equipmentIsActive("flashlight");
  travelStatus.textContent = "Walked " + visit.travel.minutes + " min · " +
    (state.resources.energy - visit.simulationBefore.resources.energy) + " energy" +
    (lampRanOut ? " · Flashlight battery depleted" : "");
  travelStatus.hidden = false;
  $("cluePanel").hidden = true;
  $("inventoryPanel").hidden = true;
  renderWorldLocation();
  renderHotspots();
  centerExplorationView();
  fadeWorldArrival(previousImage, previousOffset, previousFraming);
  $("worldMap").open = false;
  if (source === "map") $("worldMap").querySelector("summary").focus({preventScroll:true});
  else if (source === "trail") $("worldLocationName").focus({preventScroll:true});
}

function prefersReducedMotion() {
  return document.body.classList.contains("reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let worldArrivalFade;
function fadeWorldArrival(previousImage, previousOffset, previousFraming) {
  worldArrivalFade?.cancel();
  const frame = $("priorWorldLandscape");
  frame.hidden = true;
  if (!previousImage || !frame.animate || prefersReducedMotion()) return;

  frame.style.backgroundImage = previousImage;
  frame.style.backgroundPosition = previousFraming;
  frame.style.transform = "translateX(" + ($("lookViewport").scrollLeft - previousOffset) + "px)";
  frame.hidden = false;
  const fade = frame.animate([{opacity:1},{opacity:0}], {duration:230, easing:"ease-out"});
  worldArrivalFade = fade;
  fade.onfinish = () => { frame.hidden = true; };
}

function travelInDirection(direction, source = "controls") {
  const route = worldTrailRoute(state.world.currentLocationId, direction);
  if (route) navigateWorld(route.to, source);
}

const prefetchedLandscapes = new Set();

function warmLandscapes(paths) {
  const load = () => {
    for (const path of paths) {
      if (prefetchedLandscapes.has(path)) continue;
      prefetchedLandscapes.add(path);
      const image = new Image();
      image.fetchPriority = "low";
      image.onerror = () => {
        prefetchedLandscapes.delete(path);
        $("assetStatus").textContent = "A landscape image could not load. Check the bundled assets folder.";
      };
      image.src = path;
    }
  };
  if (window.requestIdleCallback) window.requestIdleCallback(load, {timeout:1000});
  else setTimeout(load, 0);
}

function renderWorldLocation() {
  const location = currentWorldLocation();
  const map = $("worldMap");
  const title = $("worldLocationName");
  const photo = $("worldLandscape");
  map.hidden = title.hidden = photo.hidden = $("worldConditions").hidden = $("worldMovement").hidden = $("viewOrientation").hidden = !location;
  if (!location) {
    $("worldConditions").textContent = "";
    map.open = false;
    worldArrivalFade?.cancel();
    $("priorWorldLandscape").hidden = true;
    return;
  }
  warmLandscapes(worldRoutes(location.id).map(neighbor => neighbor.asset));
  title.textContent = location.name;
  $("worldConditions").textContent = location.conditions.environment ?? "";
  photo.style.backgroundImage = 'url("' + location.asset + '")';
  photo.style.backgroundPosition = location.framing ?? "";
  $("nightFlashlightDetail").style.backgroundImage = photo.style.backgroundImage;
  $("nightFlashlightDetail").style.backgroundPosition = photo.style.backgroundPosition;
  renderWorldMap(location);
  for (const [direction, id, verb] of [["backward","worldBackBtn","Move back"], ["forward","worldForwardBtn","Move forward"]]) {
    const button = $(id);
    const route = worldTrailRoute(location.id, direction);
    button.setAttribute("aria-disabled", String(!route));
    button.setAttribute("aria-label", route ? verb + " to " + route.destination.name : verb + " unavailable");
  }
}

function renderWorldMap(current) {
  const canvas = $("worldMapCanvas");
  const routes = new Set(worldRoutes(current.id).map(location => location.id));
  const local = wildernessWorld.locations.filter(location => location.active && location.chapter === current.chapter);
  const visited = new Set(state.world.visitedLocationIds);
  const xs = local.map(place => place.x);
  const ys = local.map(place => place.y);
  const fit = (value, values, inset, span) => {
    const minimum = Math.min(...values);
    const range = Math.max(...values) - minimum;
    return range ? inset + (value - minimum) / range * span : 50;
  };
  const mapX = place => fit(place.x, xs, 17, 66);
  const mapY = place => fit(place.y, ys, 24, 42);
  const svgNS = "http://www.w3.org/2000/svg";
  const trails = document.createElementNS(svgNS, "svg");
  trails.setAttribute("viewBox", "0 0 100 100");
  trails.setAttribute("preserveAspectRatio", "none");
  trails.setAttribute("aria-hidden", "true");
  const drawn = new Set();
  for (const location of local) {
    for (const id of location.neighbors) {
      const neighbor = locationsById.get(id);
      const edge = [location.id, id].sort().join(":");
      if (!neighbor || !local.includes(neighbor) || drawn.has(edge)) continue;
      drawn.add(edge);
      const trail = document.createElementNS(svgNS, "line");
      trail.setAttribute("x1", mapX(location));
      trail.setAttribute("y1", mapY(location));
      trail.setAttribute("x2", mapX(neighbor));
      trail.setAttribute("y2", mapY(neighbor));
      const open = (location.id === current.id && routes.has(id)) ||
        (id === current.id && routes.has(location.id));
      trail.setAttribute("class", open ? "open-trail" : "other-trail");
      trails.append(trail);
    }
  }
  canvas.replaceChildren(trails);
  for (const location of local) {
    const here = location.id === current.id;
    const reachable = routes.has(location.id);
    const seen = visited.has(location.id);
    const marker = reportElement(location.active ? "button" : "span", "world-map-marker");
    marker.style.left = mapX(location) + "%";
    marker.style.top = mapY(location) + "%";
    marker.classList.toggle("map-current", here);
    marker.classList.toggle("map-visited", seen && !here);
    marker.classList.toggle("map-route", reachable);
    marker.classList.toggle("map-frontier", !seen);
    if (location.active) {
      marker.type = "button";
      marker.disabled = !reachable;
      marker.append(reportElement("span", "world-map-label", location.name));
      marker.setAttribute("aria-label", location.name + (here ? ", current location" : (seen ? ", visited" : ", unexplored") + (reachable ? ", open route" : ", no direct route")));
      if (here) marker.setAttribute("aria-current", "location");
      marker.onclick = () => navigateWorld(location.id);
    } else {
      marker.setAttribute("aria-hidden", "true");
    }
    canvas.append(marker);
  }
}

function explorationMarkers() {
  if (worldIsActive()) {
    const {clues, sceneClues, objects, clueAnchors} = locationsById.get(state.world.currentLocationId);
    const chapterClues = scenes[state.scene].clues.filter(clue => sceneClues.includes(clue.id)).map(clue => {
      const [x, y] = clueAnchors?.[clue.id] ?? [clue.x, clue.y];
      return {...clue, x, y};
    });
    return [...clues, ...chapterClues, ...objects.map(object => ({...object, kind:"object"}))];
  }
  if (state.scene === 1) return [{id:"backpack", name:"Open Backpack", x:49, y:53, action:"backpack", kind:"object"}];
  return scenes[state.scene].clues;
}

function centerExplorationView() {
  const viewport = $("lookViewport");
  const positions = explorationMarkers().map(marker => marker.x);
  const center = worldIsActive() || !positions.length ? .5 : (Math.min(...positions) + Math.max(...positions)) / 200;
  viewport.scrollLeft = viewport.scrollWidth * center - viewport.clientWidth / 2;
  updateLookControls();
}

function isMarkerDiscovered(marker) {
  if (marker.kind !== "object") return exploredForScene().includes(marker.id);
  return worldIsActive() && state.world.observations[state.world.currentLocationId]?.some(entry => entry.id === marker.id);
}

function placePhotoMarker(button, x, y) {
  button.style.setProperty("--clue-x", x + "%");
  button.style.setProperty("--clue-y", (y - 32) / 30 * 100 + "%");
  if (currentWorldLocation()?.photoAspect) {
    button.dataset.photoX = x;
    button.dataset.photoY = y;
  }
}

function alignPhotoMarkers() {
  const aspect = currentWorldLocation()?.photoAspect;
  const canvas = $("worldLandscape");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!aspect || !width || !height) return;
  const imageWidth = Math.max(width, height * aspect);
  const imageHeight = imageWidth / aspect;
  const dockTop = $("gameDock").getBoundingClientRect().top - canvas.getBoundingClientRect().top;
  const lowerEdge = Math.max(height * .30, Math.min(height * .81, dockTop - 25));
  for (const marker of $("hotspots").querySelectorAll("[data-photo-x]")) {
    const x = (width - imageWidth) / 2 + imageWidth * Number(marker.dataset.photoX) / 100;
    const y = (height - imageHeight) / 2 + imageHeight * Number(marker.dataset.photoY) / 100;
    marker.style.setProperty("--photo-x", Math.min(width - 28, Math.max(28, x)) + "px");
    marker.style.setProperty("--photo-y", Math.min(lowerEdge, Math.max(height * .30, y)) + "px");
  }
}

function renderHotspots() {
  const container = $("hotspots");
  container.classList.toggle("photo-anchored", Boolean(currentWorldLocation()?.photoAspect));
  container.innerHTML = "";

  explorationMarkers().forEach(clue => {
    const button = document.createElement("button");
    button.className = "hotspot object-"+clue.id;
    button.dataset.chapter = String(state.scene + 1);
    button.type = "button";
    placePhotoMarker(button, clue.x, clue.y);
    const discovered = isMarkerDiscovered(clue);
    const subtle = worldIsActive() && !discovered;
    const name = subtle ? (clue.cue ?? "Inspect a detail in the scene") : clue.name;
    button.classList.toggle("scene-observation", worldIsActive());
    button.classList.toggle("natural-feature", Boolean(clue.naturalFeature || currentWorldLocation()?.photoAspect));
    button.classList.toggle("undiscovered", subtle);
    button.dataset.observation = clue.id;
    button.setAttribute("aria-label", name);
    button.setAttribute("aria-description", clue.kind === "object"
      ? discovered ? "Recorded field observation. Open again to inspect." : "Optional field observation."
      : discovered ? "Discovered clue. Read the evidence again." : "Unexplored clue. Inspect to gather evidence.");

    if (discovered) {
      button.classList.add("visited");
    }

    const emoji = document.createElement("span");
    emoji.className = "object-art";
    emoji.innerHTML = objectArt(clue.icon ?? clue.id);

    const tooltip = document.createElement("span");
    tooltip.className = "tooltip";
    tooltip.textContent = name;

    button.append(emoji, tooltip);
    button.addEventListener("click", () => clue.action === "backpack" ? openBackpack() : inspectClue(clue));
    container.appendChild(button);
  });

  if (worldIsActive()) {
    for (const direction of Object.keys(locationsById.get(state.world.currentLocationId).trail)) {
      const route = worldTrailRoute(state.world.currentLocationId, direction);
      if (!route) continue;
      const back = direction === "backward";
      const button = reportElement("button", "hotspot trail-hotspot");
      button.type = "button";
      button.setAttribute("aria-label", (back ? "Take trail back to " : "Follow trail to ") + route.destination.name);
      placePhotoMarker(button, route.x, route.y);
      const arrow = reportElement("span", "trail-hotspot-arrow", back ? "↓" : direction === "branch" ? "↖" : "↑");
      arrow.setAttribute("aria-hidden", "true");
      button.append(arrow, reportElement("span", "trail-hotspot-name", route.destination.name));
      button.onclick = () => travelInDirection(direction, "trail");
      container.append(button);
    }
  }

  updateExploreProgress();
}

function updateExploreProgress() {
  const visited = exploredForScene().length;
  const total = scenes[state.scene].clues.length;
  $("exploreProgress").textContent = "Clues: " + visited + " / " + total;
  const chapterPlaces = wildernessWorld.locations.filter(place => place.active && place.chapter === state.scene + 1);
  const observationTotal = chapterPlaces.reduce((count, place) => count + place.objects.length, 0);
  const observed = chapterPlaces.reduce((count, place) => count + (state.world.observations[place.id]?.length ?? 0), 0);
  $("observationProgress").hidden = observationTotal === 0;
  $("observationProgress").textContent = "Field observations: " + observed + " / " + observationTotal;
  renderJournal();
  updateMissionProgress();
}

function discoverClue(id, description) {
  const visited = exploredForScene();
  if (visited.includes(id)) return;
  visited.push(id);
  state.discoveredDescriptions[state.scene] ??= {};
  state.discoveredDescriptions[state.scene][id] = description;
  if (worldIsActive()) {
    const locationId = state.world.currentLocationId;
    (state.world.discoveries[locationId] ??= []).push(id);
  }
  logEvent("clue_discovered", { clue: id });
  noteLearningEncounter("clue_discovered", id);
}

function discoveredCluesFor(index) {
  return (state.explored[index] || []).map(id => scenes[index].clues.find(clue => clue.id === id));
}

function renderJournal() {
  const journal = $("journalEntries");
  journal.replaceChildren();
  scenes.forEach((scene, index) => {
    const clues = discoveredCluesFor(index);
    if (!clues.length) return;
    const group = reportElement("section");
    group.append(reportElement("h4", "", "Chapter " + (index + 1) + " · " + scene.title));
    const entries = reportElement("dl");
    for (const clue of clues) {
      entries.append(reportElement("dt", "", clue.name),
        reportElement("dd", "", state.discoveredDescriptions[index][clue.id]));
    }
    group.append(entries);
    journal.append(group);
  });
  const observations = Object.entries(state.world.observations);
  if (observations.length) {
    const section = reportElement("section");
    section.append(reportElement("h4", "", "Field observations"),
      reportElement("p", "", "Optional observations are recorded here separately from chapter clues."));
    const entries = reportElement("dl");
    for (const [locationId, notes] of observations) {
      for (const note of notes) {
        entries.append(reportElement("dt", "", note.name + " · " + locationsById.get(locationId).name),
          reportElement("dd", "", note.description));
      }
    }
    section.append(entries);
    journal.append(section);
  }
  if (!journal.children.length) journal.append(reportElement("p", "", "No clues discovered yet."));
}

function inspectClue(clue) {
  lastClueId = clue.id;
  let description = clue.text;
  const conditions = survivalEnvironment();
  if (clue.id === "phone") description = phoneCondition();
  if (clue.id === "night-trail-visibility" || clue.id === "ground") {
    if (equipmentIsActive("flashlight")) description += " The beam reveals nearby details while the battery lasts.";
  }
  const isEnvironmental = !["phone", "supplies"].includes(clue.id);
  const readings = isEnvironmental ? [
    state.resources.daylight + " min daylight", conditions.temperatureC + " °C", conditions.visibility, conditions.wind
  ] : [];
  const recordedDescription = isEnvironmental ? description + " Observed at " + conditions.time + ": " + readings.join(" · ") + "." : description;

  if (clue.id === "supplies") {
    description = description.replace(
      "{items}",
      state.inventory.length
        ? state.inventory.map(id => equipment[id].name).join(", ")
        : "none prepared for quick access"
    );
  }

  const location = worldIsActive() ? locationsById.get(state.world.currentLocationId) : null;
  const firstInspection = !isMarkerDiscovered(clue);
  if (location) {
    const simulation = survivalSnapshot();
    const inspection = {locationId: location.id, objectId: clue.id, kind: clue.kind === "object" ? "observation" : "clue",
      firstInspection, observedConditions:conditions, description:recordedDescription, simulationBefore:simulation, simulationAfter:simulation, timestamp:new Date().toISOString()};
    state.world.inspections.push(inspection);
    logEvent("world_object_inspected", inspection);
    if (clue.kind === "object" && firstInspection) {
      (state.world.observations[location.id] ??= []).push({id:clue.id, name:clue.name, description:recordedDescription});
      noteLearningEncounter("field_observed", clue.id);
    }
  }
  if (clue.kind !== "object") discoverClue(clue.id, recordedDescription);
  const illustration = $("clueIcon");
  illustration.innerHTML = objectArt(clue.icon ?? clue.id);
  const canZoom = Boolean(location && isEnvironmental);
  illustration.style.backgroundImage = canZoom ? 'url("' + location.asset + '")' : "";
  illustration.style.backgroundPosition = canZoom ? (clue.closeup ?? clue.x + "% " + clue.y + "%") : "";
  illustration.classList.toggle("is-scene-crop", canZoom);
  illustration.classList.remove("is-zoomed");
  $("clueViewBtn").hidden = !canZoom;
  $("clueViewBtn").setAttribute("aria-pressed", "false");
  $("clueViewBtn").textContent = "Zoom in";
  $("clueReadings").replaceChildren(...readings.map(value => reportElement("li", "", value)));
  $("clueReadings").hidden = !readings.length;
  $("clueContext").hidden = !location;
  $("clueContext").textContent = location ? location.name + (clue.kind === "object" ? " · Field observation" : " · Evidence") : "";
  $("cluePanel").classList.toggle("world-closeup", Boolean(location));
  $("clueTitle").textContent = clue.name;
  $("clueText").textContent = description;
  $("cluePanel").hidden = false;

  const marker = $("hotspots").querySelector(".object-" + clue.id);
  marker.classList.add("visited");
  marker.classList.remove("undiscovered");
  marker.setAttribute("aria-label", clue.name);
  marker.setAttribute("aria-description", clue.kind === "object"
    ? "Recorded field observation. Open again to inspect." : "Discovered clue. Read the evidence again.");
  marker.querySelector(".tooltip").textContent = clue.name;
  updateExploreProgress();

  $("closeClueBtn").focus({preventScroll:true});
}

let inspectedItem = null;
let lastClueId = null;
function openBackpack() {
  const stage = document.body.dataset.gameStage;
  if (practiceRetry || (stage !== "exploration" && stage !== "decision")) return;
  if (stage === "decision") setGameStage("plan-preparation");
  $("decisionPanel").hidden = true;
  $("cluePanel").hidden = true;
  clearEquipmentStatus();
  renderInventory();
  $("inventoryPanel").hidden = false;
  $("closeInventoryBtn").focus();
  logEvent("backpack_opened", {available:state.backpackAvailable});
  if (state.scene === 1) noteLearningEncounter("backpack_opened", "backpack");
}
function closeBackpack() {
  $("inventoryPanel").hidden = true;
  if (document.body.dataset.gameStage === "plan-preparation") {
    openDecision($("planBackpackBtn"));
  } else {
    $("backpackBtn").focus();
  }
}

const quickAccessCapacity = 2;

function canEditPreparation() {
  return state.backpackAvailable && state.scene === 1 && (!state.preparation || Boolean(practiceRetry));
}

function prioritySummary(items) {
  return items.map((id, index) => "Priority " + (index + 1) + " · " + equipment[id].name).join(" / ") || "No quick-access items";
}

function preparationCost() {
  return state.inventory.length * survivalRules.minutesPerPreparedItem;
}

function renderPrioritySlots(container) {
  const focused = container.contains(document.activeElement) ? document.activeElement.dataset.priorityControl : null;
  container.replaceChildren();
  for (let index = 0; index < quickAccessCapacity; index++) {
    const item = state.inventory[index];
    const slot = reportElement("li", "priority-slot");
    slot.append(reportElement("span", "", "Priority " + (index + 1)),
      reportElement("strong", "", item ? equipment[item].name : "Empty"));
    if (item && canEditPreparation()) {
      const controls = reportElement("div", "priority-controls");
      if (state.inventory.length === quickAccessCapacity) {
        const move = priorityButton("Move to Priority " + (2 - index), "move-" + item, () => movePriority(item));
        const grip = reportElement("span", "priority-grip", "⠿");
        grip.draggable = true;
        grip.title = "Drag to the other priority slot";
        grip.setAttribute("aria-hidden", "true");
        grip.ondragstart = event => {
          event.dataTransfer.setData("application/x-survival-priority", item);
          event.dataTransfer.effectAllowed = "move";
        };
        slot.ondragover = event => {
          if (!event.dataTransfer.types.includes("application/x-survival-priority")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        };
        slot.ondrop = event => {
          const dragged = event.dataTransfer.getData("application/x-survival-priority");
          if (!dragged) return;
          event.preventDefault();
          if (dragged !== item) movePriority(dragged);
        };
        controls.append(grip, move);
      }
      controls.append(priorityButton("Remove", "remove-" + item, () => changePreparedItem(item), "Remove " + equipment[item].name));
      slot.append(controls);
    }
    container.append(slot);
  }
  if (focused) {
    const nextFocus = [...container.querySelectorAll("button")].find(button => button.dataset.priorityControl === focused);
    (nextFocus ?? (container.id === "planPrioritySlots" ? $("preparationEquipment").querySelector("button") : $("inventoryItems").querySelector("button")))?.focus({preventScroll:true});
  }
}

function priorityButton(label, key, action, accessibleLabel = label) {
  const button = reportElement("button", "secondary", label);
  button.type = "button";
  button.dataset.priorityControl = key;
  button.setAttribute("aria-label", accessibleLabel);
  button.onclick = action;
  return button;
}

function movePriority(item) {
  if (!canEditPreparation() || state.inventory.length !== quickAccessCapacity || !state.inventory.includes(item)) return;
  const before = [...state.inventory];
  state.inventory.reverse();
  if (!practiceRetry) logEvent("equipment_priorities_reordered", {before, after:[...state.inventory]});
  refreshPreparation();
}

function currentNightPlanContext() {
  const site = currentWorldLocation();
  const visited = state.world.visitedLocationIds;
  const gear = state.equipmentState;
  const carried = state.backpackAvailable;
  return {
    site,
    nearby: worldRoutes(site.id).filter(place => visited.includes(place.id)),
    shelterObserved: Boolean(state.world.observations[site.id]?.some(note => note.id === "night-windbreak")),
    jacketWorn: carried && gear.jacket.equipped,
    blanketDeployed: carried && gear.blanket.deployed,
    beamMinutes: carried && gear.flashlight.on ? Math.floor(gear.flashlight.battery * 2) : 0,
    whistleReady: carried && gear.whistle.working && (state.inventory.includes("whistle") || state.retrievedEquipment.includes("whistle")),
    heardSignal: state.equipmentUses.some(use => use.scene === 3 && use.item === "whistle"),
    ...state.resources
  };
}

function nightPlanSelection(options = nightPlanChoices(currentNightPlanContext())) {
  return Object.keys(nightPlanDimensions).map(dimension =>
    options[dimension].find(option => option.id === state.nightPlanDraft[dimension]));
}

function updateNightPlanActions() {
  const remaining = nightPlanSelection().filter(option => !option).length;
  updatePlanCommit();
  $("planStatus").textContent = (3 - remaining) + " of 3 decisions selected";
}

const nightStatusIcons = Object.fromEntries(Object.entries({
  sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  temperature:"M9 14.5V5a3 3 0 0 1 6 0v9.5a5 5 0 1 1-6 0zm3-6v10",
  energy:"M13 2 5 14h6l-1 8 9-12h-7l1-8z",
  warmth:"M12 21c-4 0-7-3-7-7 0-3 2-5 4-7 0 2 1 3 2 3 2-2 3-5 3-8 3 3 5 7 5 12 0 4-3 7-7 7z"
}).map(([id, path]) => [id, '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>']));

function renderNightPlanner() {
  const context = currentNightPlanContext();
  const environment = survivalEnvironment();
  const gear = state.equipmentState;
  $("nightPlanPlace").textContent = context.site.name + " · " + environment.time + " · " + environment.visibility;
  const stats = [
    ["sun", "Daylight", context.daylight + " min"],
    ["temperature", "Temperature", environment.temperatureC + " °C"],
    ["energy", "Energy", String(context.energy)],
    ["warmth", "Warmth", String(context.warmth)]
  ];
  $("nightPlanConditions").replaceChildren(...stats.map(([icon, label, value]) => {
    const tile = reportElement("li");
    const symbol = reportElement("span", "night-status-icon");
    symbol.innerHTML = nightStatusIcons[icon];
    const copy = reportElement("span");
    copy.append(reportElement("small", "", label), reportElement("strong", "", value));
    tile.append(symbol, copy);
    return tile;
  }));
  $("nightPlanEquipment").textContent = state.backpackAvailable
    ? "Gear · " + state.inventory.length + " prepared · Flashlight " + Math.ceil(gear.flashlight.battery) + "% · Jacket " +
      (context.jacketWorn ? "on" : "off")
    : "Gear · Backpack unavailable";
  const details = [
    prioritySummary(state.inventory),
    "Flashlight: " + (gear.flashlight.battery === 0 ? "depleted" : gear.flashlight.on ? "on" : "off"),
    "Jacket: " + (gear.jacket.dry ? "dry" : "wet") + " · " + (context.jacketWorn ? "equipped" : "in backpack"),
    "Whistle: " + (!gear.whistle.working ? "unavailable" : context.whistleReady ? "within reach" : "in backpack"),
    "Phone: " + (gear.phone.signal ? "service observed" : "no cellular service")
  ];
  $("nightGearDetails").replaceChildren(...(state.backpackAvailable ? details : ["No backpack tools can be used."])
    .map(value => reportElement("li", "", value)));
  const container = $("nightPlanOptions");
  container.replaceChildren();
  const options = nightPlanChoices(context);
  for (const [dimension, title] of Object.entries(nightPlanDimensions)) {
    const field = reportElement("fieldset");
    field.append(reportElement("legend", "", title));
    const cards = reportElement("div", "night-option-grid");
    for (const option of options[dimension]) {
      const label = reportElement("label");
      const input = reportElement("input");
      input.type = "radio";
      input.name = "night-" + dimension;
      input.value = option.id;
      input.checked = state.nightPlanDraft[dimension] === option.id;
      input.onchange = () => {
        const previous = state.nightPlanDraft[dimension] ?? null;
        state.nightPlanDraft[dimension] = option.id;
        logEvent("night_plan_draft_changed", {dimension, previous, selected:option.id, practiceRetry:Boolean(practiceRetry), simulation:survivalSnapshot()});
        updateNightPlanActions();
      };
      const copy = reportElement("span");
      copy.append(reportElement("strong", "", option.label), reportElement("small", "", option.note));
      label.append(input, copy);
      cards.append(label);
    }
    field.append(cards);
    container.append(field);
  }
  updateNightPlanActions();
}

function preparationEquipmentStatus(item) {
  const gear = state.equipmentState;
  switch (item) {
    case "flashlight": return [
      Math.ceil(gear.flashlight.battery) + "% battery",
      gear.flashlight.battery === 0 ? "Depleted" : gear.flashlight.on ? "On · Nearby visibility" : "Off · Nearby visibility"
    ];
    case "jacket": return [gear.jacket.dry ? "Dry" : "Wet", gear.jacket.equipped ? "Equipped" : "In backpack", "Slows heat loss"];
    case "map": return ["Available", "Position unconfirmed"];
    case "whistle": return [gear.whistle.working ? "Working" : "Unavailable", "Response uncertain"];
    default: return [];
  }
}

function renderPreparationEquipment() {
  const container = $("preparationEquipment");
  const focusedItem = container.contains(document.activeElement) ? document.activeElement.dataset.item : null;
  container.replaceChildren();
  for (const [item, info] of Object.entries(equipment)) {
    const priority = state.inventory.indexOf(item);
    const available = state.backpackAvailable && equipmentActionAvailable(item);
    const card = reportElement("button", "preparation-gear");
    card.type = "button";
    card.dataset.item = item;
    card.setAttribute("aria-pressed", String(priority >= 0));
    card.disabled = priority < 0 && !available;
    const art = reportElement("span", "preparation-gear-art");
    art.innerHTML = objectArt(item);
    const copy = reportElement("span", "preparation-gear-copy");
    copy.append(reportElement("strong", "", info.name),
      reportElement("small", "", preparationEquipmentStatus(item).join(" · ")),
      reportElement("small", "preparation-gear-action", priority >= 0 ? "Priority " + (priority + 1) + " · Remove"
        : available ? "Add to Quick Access" : "Unavailable"));
    card.append(art, copy);
    card.onclick = () => {
      if (document.body.dataset.gameStage !== "decision" || !canEditPreparation()) return;
      if (!practiceRetry) recordEquipmentInspection(item, "preparation");
      if (priority < 0 && state.inventory.length >= quickAccessCapacity) {
        $("planStatus").textContent = "Both slots are full. Remove one item to add " + info.name + ".";
        return;
      }
      changePreparedItem(item);
    };
    container.append(card);
    if (item === focusedItem) card.focus({preventScroll:true});
  }
}

function updatePlanActions() {
  const preparing = state.scene === 1;
  const night = state.scene === 2;
  $("choices").hidden = preparing || night;
  $("preparationTask").hidden = !preparing;
  $("nightPlanTask").hidden = !night;
  $("planBackpackBtn").hidden = !state.backpackAvailable || Boolean(practiceRetry);
  if (night) {
    renderNightPlanner();
    return;
  }
  updatePlanCommit();
  if (!preparing) {
    $("planStatus").textContent = pendingChoice === null ? "Select a plan to continue." : "Action selected.";
    return;
  }
  const env = survivalEnvironment();
  const {energy, daylight, warmth} = state.resources;
  $("preparationConditions").replaceChildren(...[
    env.time, daylight + " min daylight", env.visibility, env.temperatureC + " °C",
    env.wind, energy + " energy", warmth + " warmth"
  ].map(value => reportElement("li", "", value)));
  renderPreparationEquipment();
  renderPrioritySlots($("planPrioritySlots"));
  const minutes = preparationCost();
  $("planStatus").textContent = state.inventory.length + "/2 staged · " + minutes +
    " simulated " + (minutes === 1 ? "minute" : "minutes") + " on commitment. You can continue with any number of items.";
}

function renderInventory() {
  const container = $("inventoryItems");
  container.replaceChildren();
  const available = state.backpackAvailable;
  $("itemDetail").hidden = $("inventoryCount").hidden = container.hidden = !available;
  $("backpackInstructions").textContent = !available ? "You left the backpack behind. Its equipment is unavailable."
    : state.scene === 0 ? "Inspect and use the gear you’re carrying. Quick access opens in Chapter 2."
    : state.scene === 1 ? "Stage up to two items for quick access. Everything else stays in the backpack."
    : "Prepared items are within reach. The first time you retrieve each unstaged flashlight, jacket, map, or whistle from this pack, it takes 1 simulated minute. Inspecting gear is free.";
  if (!available) {
    inspectedItem = null;
    updateInventoryActions();
    renderQuickEquipment();
    return;
  }
  Object.entries(backpackCatalog).forEach(([id,item]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "inventory-item" + (state.inventory.includes(id) ? " selected" : "");
    button.dataset.item = id;
    button.setAttribute("aria-label", "Inspect " + item.name);
    button.setAttribute("aria-pressed", String(inspectedItem === id));
    button.innerHTML = '<span class="item-art">'+objectArt(id)+'</span><strong>'+item.name+'</strong><small>'+equipmentAvailability(id)+'</small>';
    const check = reportElement("span", "prepared-check", "✓");
    check.setAttribute("aria-hidden", "true");
    button.append(check);
    button.onclick = () => {
      inspectedItem = id;
      recordEquipmentInspection(id, "backpack");
      updateInventoryActions();
    };
    container.appendChild(button);
  });
  updateInventoryActions();
  renderQuickEquipment();
}
function recordEquipmentInspection(item, source) {
  if (state.scene === 1 && equipment[item]) discoverClue(item, equipment[item].description);
  const inspection = {item,source,scene:state.scene+1,...equipmentContext(),
    condition:equipmentInspection(item),simulation:survivalSnapshot(),timestamp:new Date().toISOString()};
  state.equipmentInspections.push(inspection);
  logEvent("equipment_inspected", inspection);
  updateExploreProgress();
}

function phoneCondition() {
  const phone = state.equipmentState.phone;
  return "Battery " + phone.battery + "% · " + (phone.signal ? "Service available" : "No cellular service") +
    " · " + (phone.offlineMap ? "Offline map saved" : "No offline map") + " · Position unconfirmed.";
}

function equipmentInspection(id) {
  const gear = state.equipmentState;
  switch (id) {
    case "phone": return phoneCondition() + " Simulated time " + survivalEnvironment().time +
      ". This device cannot contact real emergency services." +
      (gear.phone.battery < 3 ? " Battery too low to open the offline map." : "");
    case "flashlight": return "Battery " + Math.ceil(gear.flashlight.battery) + "% · " +
      (gear.flashlight.battery === 0 ? "Depleted" : gear.flashlight.on ? "On" : "Working · Off") +
      ". The beam uses one battery point per two simulated minutes.";
    case "compass": return String(compassHeading()).padStart(3, "0") + "° · Simulated heading. Turn your view to change the reading.";
    case "jacket": return (gear.jacket.dry ? "Dry" : "Wet") + " · " +
      (gear.jacket.equipped ? "Equipped" : "Not equipped") + ". Wearing it slows modeled warmth loss.";
    case "map": return "Available · Position unconfirmed. Compare landmarks you can verify.";
    case "water": return gear.water.remainingMl + " / " + gear.water.capacityMl + " mL remaining. The simulation tracks bottle supply.";
    case "snack": return gear.snack.quantity + " remaining. One bar restores up to 8 simulated energy." +
      (gear.snack.quantity && state.resources.energy === survivalRules.resourceMaximum ? " Energy is already full." : "");
    case "firstAid": return "Basic supplies available. Treatment is not modeled.";
    case "blanket": return gear.blanket.deployed ? "Deployed · Reduces modeled heat loss in a stationary night plan."
      : gear.blanket.quantity + " available · Single use. Deploy for a stationary night plan.";
    case "whistle": return gear.whistle.working ? "Working. A signal does not guarantee a response." : "Not working.";
    default: return "";
  }
}

function renderItemDetail() {
  const visual = $("itemInspectionVisual");
  const compass = inspectedItem === "compass" && state.backpackAvailable;
  $("compassControls").hidden = !compass;
  visual.hidden = !inspectedItem || !state.backpackAvailable;
  if (visual.hidden) return;
  const item = inspectedItem;
  $("itemDetail").textContent = backpackCatalog[item].name + " · " + equipmentInspection(item);
  const graphic = reportElement("span", "item-inspection-art");
  graphic.innerHTML = compass ? '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="none" stroke="currentColor"/><text x="32" y="16" text-anchor="middle" font-size="10" fill="currentColor">N</text><path d="M32 18 38 43 32 39 26 43Z" fill="currentColor" transform="rotate(' + compassHeading() + ' 32 32)"/></svg>' : objectArt(item);
  visual.replaceChildren(graphic);
  const gear = state.equipmentState;
  const fill = item === "water" ? [gear.water.remainingMl,gear.water.capacityMl,"Water remaining"]
    : item === "phone" || item === "flashlight" ? [gear[item].battery,100,"Battery remaining"] : null;
  if (fill) {
    const meter = reportElement("progress");
    meter.value = fill[0];
    meter.max = fill[1];
    meter.setAttribute("aria-label", fill[2]);
    visual.append(meter);
  }
}

function equipmentActionAvailable(item) {
  const gear = state.equipmentState;
  if (item === "flashlight") return gear.flashlight.battery > 0;
  if (item === "whistle") return gear.whistle.working;
  if (item === "phone") return gear.phone.offlineMap && gear.phone.battery >= 3;
  if (item === "water") return gear.water.remainingMl > 0;
  if (item === "blanket") return state.scene === 2 && gear.blanket.quantity > 0;
  if (item === "snack") return gear.snack.quantity > 0 && state.resources.energy < survivalRules.resourceMaximum;
  return true;
}

function updateInventoryActions() {
  updateMissionProgress();
  renderItemDetail();
  const canEdit = canEditPreparation();
  const count = state.inventory.length;
  for (const button of $("inventoryItems").children) {
    const item = button.dataset.item;
    const prepared = state.inventory.includes(item);
    button.classList.toggle("selected", prepared);
    button.querySelector(".prepared-check").hidden = !prepared;
    button.setAttribute("aria-pressed", String(item === inspectedItem));
    button.setAttribute("aria-label", "Inspect " + backpackCatalog[item].name + (prepared ? ", in Quick Access" : ""));
    button.querySelector("small").textContent = equipmentAvailability(item);
  }
  $("inventoryCount").hidden = !state.backpackAvailable || state.scene === 0;
  $("inventoryCount").textContent = "Quick Access: " + count + "/" + quickAccessCapacity;
  $("backpackPrioritySlots").hidden = !canEdit;
  if (canEdit) renderPrioritySlots($("backpackPrioritySlots"));
  const use = $("useEquipmentBtn");
  const usable = Boolean(equipment[inspectedItem]);
  const action = equipmentActionLabel(inspectedItem);
  use.hidden = !state.backpackAvailable || !action;
  use.disabled = !equipmentActionAvailable(inspectedItem);
  if (action) use.textContent = action;
  const prepare = $("prepareBtn");
  const prepared = state.inventory.includes(inspectedItem);
  prepare.hidden = !canEdit || !usable;
  prepare.disabled = !prepared && count >= quickAccessCapacity;
  prepare.textContent = prepared ? "Remove from Quick Access" : "Add to Quick Access";
  if (canEdit && usable && prepare.disabled) $("itemDetail").textContent += " Both slots are full. Remove an item to make room.";
}
function changePreparedItem(id) {
  if (!equipment[id] || !canEditPreparation()) return;
  const selected = state.inventory.includes(id);
  if (!selected && state.inventory.length >= quickAccessCapacity) return;
  const simulationBefore = survivalSnapshot();
  if (selected) state.inventory = state.inventory.filter(x=>x!==id);
  else state.inventory.push(id);
  const selection = {item:id, prepared:!selected, scene:state.scene+1,
    priorities:[...state.inventory], ...equipmentContext(),
    simulationBefore, simulationAfter:survivalSnapshot(), timestamp:new Date().toISOString()};
  if (!practiceRetry) {
    state.equipmentSelections.push(selection);
    logEvent(selected ? "equipment_unprepared" : "equipment_prepared", selection);
  }
  if (!selected && !practiceRetry) noteLearningEncounter("equipment_prepared", id);
  refreshPreparation();
}

function refreshPreparation() {
  updateInventoryActions();
  renderQuickEquipment();
  updatePlanActions();
  if (document.body.dataset.gameStage === "decision") renderPlanEvidence();
}
function equipmentAvailability(item) {
  if (!state.backpackAvailable) return "Unavailable";
  if (item === "phone") return "Offline tool";
  if (item === "compass") return "Live heading";
  if (item === "water") return state.equipmentState.water.remainingMl + " mL";
  if (item === "blanket") return state.equipmentState.blanket.deployed ? "Deployed" : "Available";
  if (item === "snack") return state.equipmentState.snack.quantity ? "Consumable" : "Used";
  if (!equipment[item]) return "Inspect only";
  if (item === "flashlight" && !equipmentActionAvailable(item)) return "Battery depleted";
  const prepared = state.inventory.includes(item);
  if (equipmentIsActive(item)) {
    const active = item === "flashlight" ? "On" : "Equipped";
    return prepared ? "Prepared · " + active : active;
  }
  if (item === "flashlight" && prepared) return "Prepared · Off";
  return prepared ? "Prepared" : "Available";
}

function equipmentContext() {
  return {
    locationId: worldIsActive() ? state.world.currentLocationId : null,
    scenario: scenes[state.scene].title,
    daylightPhase: daylightPhase(state.resources.daylight),
    resources: { ...state.resources }
  };
}

function equipmentActionLabel(item) {
  return {
    flashlight: state.equipmentState.flashlight.on ? "Turn flashlight off" : "Turn flashlight on",
    map: "Open trail map",
    phone: "Open offline map (−3% battery)",
    water: state.equipmentState.water.remainingMl ? "Drink " + Math.min(100,state.equipmentState.water.remainingMl) + " mL" : "Bottle empty",
    blanket: state.scene === 2 ? (state.equipmentState.blanket.deployed ? "Blanket deployed" : "Deploy emergency blanket") : undefined,
    snack: state.equipmentState.snack.quantity ? "Eat energy bar" : "Energy bar used",
    whistle: "Blow whistle",
    jacket: state.equipmentState.jacket.equipped ? "Remove jacket" : "Put on jacket"
  }[item];
}

function renderQuickEquipment() {
  const group = $("quickEquipment");
  const focusedItem = group.contains(document.activeElement) ? document.activeElement.dataset.item : null;
  group.replaceChildren();
  group.hidden = state.scene === 0 || state.inventory.length === 0 || !state.backpackAvailable;
  $("gearUnavailable").hidden = state.backpackAvailable;
  $("backpackBtn").setAttribute("aria-label", state.backpackAvailable ? "Backpack" : "Backpack, gear unavailable");
  for (const [index, item] of state.inventory.entries()) {
    const status = equipmentAvailability(item);
    const button = reportElement("button", "world-tool gear-tool");
    const icon = reportElement("span", "gear-icon");
    icon.innerHTML = objectArt(item);
    const label = reportElement("span", "gear-label");
    label.append(reportElement("strong", "", equipment[item].name), reportElement("small", "", status));
    button.append(icon, label);
    button.classList.toggle("gear-active", !!equipmentIsActive(item));
    button.type = "button";
    button.dataset.item = item;
    button.setAttribute("aria-label", equipmentActionLabel(item) + " (" + status.toLowerCase() + " · Priority " + (index + 1) + ")");
    button.disabled = !equipmentActionAvailable(item);
    button.onclick = () => useEquipment(item, "quick_access");
    group.append(button);
    if (item === focusedItem) button.focus({preventScroll:true});
  }
}

function clearEquipmentStatus() {
  $("exploreGearStatus").hidden = true;
  $("backpackGearStatus").hidden = true;
}

function updateEquipmentEnvironment() {
  const beam = $("flashlightBeam");
  beam.hidden = !equipmentIsActive("flashlight");
  const battery = state.equipmentState.flashlight.battery;
  $("scenePhoto").style.setProperty("--lamp-strength", equipmentIsActive("flashlight") ? Math.min(1, .45 + battery / 100) : 0);
  beam.style.setProperty("--beam-opacity", (.13 + .79 * (1 - Math.min(state.resources.daylight, 70) / 70)) * Math.min(1, .45 + battery / 100));
  updateFlashlightAim();
  $("jacketStatus").hidden = !state.equipmentState.jacket.equipped;
}

function recordEquipmentAction(item, action, source, used, details = {}) {
  const simulationAfter = survivalSnapshot();
  const entry = {
    item, action, source, scene: state.scene + 1, prepared: state.inventory.includes(item),
    priority:state.inventory.includes(item) ? state.inventory.indexOf(item) + 1 : null,
    ...equipmentContext(), simulationAfter, simulationBefore:simulationAfter, ...details, timestamp: new Date().toISOString()
  };
  if (used) state.equipmentUses.push(entry);
  logEvent(used ? "equipment_used" : "equipment_action", entry);
}

let mapUse;

function useEquipment(item, source) {
  const stage = document.body.dataset.gameStage;
  const allowed = stage === "exploration" || (stage === "plan-preparation" && source === "backpack");
  if (!item || !state.backpackAvailable || !allowed || $("equipmentMap").open) return;
  if (source === "quick_access" && !state.inventory.includes(item)) return;
  if (!equipmentActionAvailable(item)) return;
  const simulationBefore = survivalSnapshot();
  const wasActive = equipmentIsActive(item);
  const retrievalMinutes = state.scene === 2 && source === "backpack" && equipment[item] &&
    !state.inventory.includes(item) && !state.retrievedEquipment.includes(item) ? survivalRules.unstagedRetrievalMinutes : 0;
  if (retrievalMinutes) {
    state.retrievedEquipment.push(item);
    advanceSurvival(state, {minutes:retrievalMinutes});
    logEvent("equipment_retrieved", {item, source, minutes:retrievalMinutes, simulationBefore, simulationAfter:survivalSnapshot()});
    updateHUD();
    sceneVisual();
  }
  const details = {simulationBefore, retrievalMinutes};
  const status = $(source === "backpack" ? "backpackGearStatus" : "exploreGearStatus");
  const retrievalNote = retrievalMinutes ? " · " + retrievalMinutes + " simulated minute to retrieve." : "";
  let message;
  switch (item) {
    case "flashlight": {
      const on = state.equipmentState.flashlight.on = !wasActive;
      recordEquipmentAction(item, on ? "turned_on" : "turned_off", source, on, details);
      message = !on ? "Flashlight off."
        : state.resources.daylight > 35 ? "Flashlight on. Daylight makes the beam faint."
        : "Flashlight on. The beam helps you see nearby terrain.";
      break;
    }
    case "phone":
    case "map":
      mapUse = {item, source};
      if (item === "phone") state.equipmentState.phone.battery -= 3;
      openPaperMap(item);
      updateInventoryActions();
      recordEquipmentAction(item, item === "phone" ? "offline_map_opened" : "opened", source, true, details);
      status.hidden = item !== "phone" && !retrievalMinutes;
      status.textContent = item === "phone" ? phoneCondition() : retrievalNote.replace(/^ · /, "");
      return;
    case "water": {
      const amount = Math.min(100,state.equipmentState.water.remainingMl);
      state.equipmentState.water.remainingMl -= amount;
      recordEquipmentAction(item, "drank", source, true, {...details, amountMl:amount});
      message = amount + " mL used · " + state.equipmentState.water.remainingMl + " mL left.";
      break;
    }
    case "blanket":
      state.equipmentState.blanket.quantity--;
      state.equipmentState.blanket.deployed = true;
      recordEquipmentAction(item, "deployed", source, true, details);
      message = "Blanket deployed. It helps reduce modeled heat loss if you stay put.";
      break;
    case "snack":
      state.equipmentState.snack.quantity--;
      advanceSurvival(state, {energy:8});
      updateHUD();
      recordEquipmentAction(item, "consumed", source, true, details);
      message = "Energy bar eaten · +" + (state.resources.energy - simulationBefore.resources.energy) + " energy.";
      break;
    case "whistle": {
      const played = playWhistle();
      recordEquipmentAction(item, "sounded", source, true, {...details, audible:played});
      message = (state.resources.daylight === 0 ? "You signal into the darkness. There’s no clear response."
        : "The whistle carries across the trees. There’s no clear response.") + (played ? "" : " Sound is off or unavailable.");
      break;
    }
    case "jacket": {
      const on = state.equipmentState.jacket.equipped = !wasActive;
      recordEquipmentAction(item, on ? "equipped" : "removed", source, on, details);
      message = on ? "Jacket on. It can slow warmth loss as conditions cool." : "Jacket off.";
      break;
    }
  }
  updateEquipmentEnvironment();
  updateInventoryActions();
  renderQuickEquipment();
  status.hidden = false;
  status.textContent = message + retrievalNote;
  if (item === "whistle" && !prefersReducedMotion()) {
    status.animate?.([{boxShadow:"0 0 0 5px #E9C780a0"},{boxShadow:"none"}], {duration:430});
  }
}

let paperMapZoom = 1;

function openPaperMap(item) {
  $("equipmentMapTitle").textContent = item === "phone" ? "Phone · Offline Trail Map" : "Paper Trail Map";
  $("equipmentMapNote").textContent = item === "phone"
    ? phoneCondition() + " Cached fictional trail sketch. No live location is shown."
    : "Fictional trail sketch. Compare landmarks you can verify. Your position is uncertain.";
  const drawing = $("paperMapDrawing");
  const svgNamespace = "http://www.w3.org/2000/svg";
  const node = (tag, attributes, label) => {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (label) element.textContent = label;
    return element;
  };
  drawing.replaceChildren();
  const contours = [
    "M5 132 Q18 65 62 48 T142 4", "M0 161 Q35 93 76 72 T194 3",
    "M0 200 Q49 120 93 93 T213 8", "M25 217 Q62 150 120 117 T221 21",
    "M62 226 Q100 165 151 141 T239 43",
    "M170 12 Q274 60 340 29 T404 0", "M168 26 Q265 78 334 53 T414 22"
  ];
  for (const d of contours) drawing.append(node("path", {d, class:"paper-contour"}));
  drawing.append(node("path", {d:"M5 337 C81 300 114 366 189 321 S259 365 319 329 S374 339 415 297",class:"paper-stream"}));
  const mapped = wildernessWorld.locations.filter(location => location.active);
  const point = location => [location.x * 4, 18 + location.y * 4];
  const trail = (place, other, style) => {
    const [x1,y1] = point(place);
    const [x2,y2] = point(other);
    drawing.append(node("path", {d:"M"+x1+" "+y1+" Q"+((x1+x2)/2)+" "+((y1+y2)/2-7)+" "+x2+" "+y2, class:style}));
  };
  const edges = new Set();
  for (const place of mapped) {
    for (const other of worldRoutes(place.id)) {
      const edge = [place.id, other.id].sort().join(":");
      if (edges.has(edge)) continue;
      edges.add(edge);
      trail(place, other, "paper-route");
    }
  }
  trail(locationsById.get("forest-junction"), locationsById.get("resting-point"), "paper-handoff");
  trail(locationsById.get("terrain-inspection"), locationsById.get("night-woods"), "paper-handoff");
  const offsets = {
    "rocky-ridge":[-8,-11,"end"],"viewpoint":[6,-11,"start"],"forest-junction":[-6,-11,"end"],
    "deep-forest":[-6,-11,"end"],"forest-clearing":[-6,-11,"end"],
    "resting-point":[-9,0,"end"],"terrain-inspection":[-10,-9,"end"],"night-woods":[-8,10,"end"],
    "trailhead":[0,-12,"middle"]
  };
  for (const place of mapped) {
    const [x,y] = point(place);
    const [dx,dy,anchor] = offsets[place.id] ?? [0,-11,"middle"];
    drawing.append(node("circle",{cx:x,cy:y,r:4,class:"paper-landmark"}),
      node("text",{x:x+dx,y:y+dy,"text-anchor":anchor,class:"paper-label"},place.id === "terrain-inspection" ? "Terrain Inspection" : place.name),
      node("text",{x:x+dx,y:y+dy+9,"text-anchor":anchor,class:"paper-label paper-elevation"},place.elevation + " m"));
  }
  drawing.append(node("text",{x:389,y:34,class:"paper-label","text-anchor":"middle"},"↑ N"),
    node("path",{d:"M23 393 h40 m-40 -4 v8 m40 -8 v8",class:"paper-scale"}),
    node("text",{x:71,y:396,class:"paper-label"},"200 m · fictional scale"));
  const selector = $("mapLandmarkSelect");
  selector.replaceChildren(...mapped.map(place => {
    const option = reportElement("option", "", place.name);
    option.value = place.id;
    return option;
  }));
  $("paperMapLandmarks").open = false;
  describeMapLandmark();
  paperMapZoom = 1;
  $("equipmentMap").showModal();
  updatePaperMapZoom(0);
  $("paperMapViewport").scrollTo(0, 0);
}

function describeMapLandmark() {
  const place = locationsById.get($("mapLandmarkSelect").value);
  if (!place) return;
  const routes = worldRoutes(place.id).map(destination => destination.name);
  $("mapLandmarkDescription").textContent = place.conditions.environment + " · " + place.elevation +
    " m (scenario). Marked routes: " + routes.join(", ") + ".";
  if ($("equipmentMap").open) logEvent("map_landmark_inspected", {item:mapUse?.item, landmarkId:place.id});
}

function turnInspectionCompass(direction) {
  if ($("inventoryPanel").hidden || inspectedItem !== "compass") return;
  const viewport = $("lookViewport");
  viewport.scrollLeft += Math.max(1,lookRange(viewport) * .25) * direction;
  updateLookControls();
  logEvent("compass_heading_checked", {...equipmentContext(), heading:compassHeading()});
}

function updatePaperMapZoom(change) {
  const viewport = $("paperMapViewport");
  const zoom = Math.min(2, Math.max(1, paperMapZoom + change));
  const drawing = $("paperMapDrawing");
  const ratio = zoom / paperMapZoom;
  const left = viewport.getBoundingClientRect().left;
  const x = left + viewport.clientWidth / 2 - drawing.getBoundingClientRect().left;
  const y = viewport.scrollTop + viewport.clientHeight / 2;
  paperMapZoom = zoom;
  drawing.style.setProperty("--paper-zoom", zoom);
  const newX = viewport.scrollLeft + drawing.getBoundingClientRect().left - left + x * ratio - viewport.clientWidth / 2;
  const newY = y * ratio - viewport.clientHeight / 2;
  $("mapZoomLevel").textContent = zoom * 100 + "%";
  $("mapZoomOut").disabled = zoom === 1;
  $("mapZoomIn").disabled = zoom === 2;
  viewport.scrollTo(newX, newY);
}

function playWhistle() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return false;
  const start = audioContext.currentTime;
  const tone = audioContext.createOscillator();
  const volume = audioContext.createGain();
  tone.frequency.setValueAtTime(2100, start);
  tone.frequency.linearRampToValueAtTime(2350, start + .16);
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(.055, start + .025);
  volume.gain.linearRampToValueAtTime(0, start + .20);
  tone.connect(volume);
  volume.connect(audioContext.destination);
  tone.onended = () => { tone.disconnect(); volume.disconnect(); };
  tone.start(start);
  tone.stop(start + .21);
  return true;
}

function recordEquipmentEffect(item, resource, amount, reason) {
  const effect = {item, scene:state.scene+1, choice:state.selectedChoices[state.scene], reason, resource, modeledDelta:amount};
  state.equipmentEffects.push(effect);
  logEvent("equipment_effect", effect);
}

let pendingChoice = null;
let practiceRetry = null;

function beginPracticeRetry() {
  if (state.mode !== "practice" || !currentCheckpointComplete() || document.body.dataset.gameStage !== "feedback") return;
  selectedEvidenceCards.clear();
  practiceRetry = { inventory:[...state.inventory], nightPlanDraft:{...state.nightPlanDraft} };
  state.nightPlanDraft = {};
  $("feedbackPanel").hidden = true;
  renderChoices();
  openDecision();
}

function finishPracticeRetry(message = "") {
  if (!practiceRetry) return;
  state.inventory = practiceRetry.inventory;
  state.nightPlanDraft = practiceRetry.nightPlanDraft;
  practiceRetry = null;
  $("decisionPanel").hidden = true;
  $("feedbackPanel").hidden = false;
  $("practiceRetryResult").textContent = message;
  $("practiceRetryResult").hidden = !message;
  presentDecisionFeedback();
}

function recordPracticeRetry(index, learnerReasoning) {
  const choice = state.scene === 0 ? scenes[0].choices[index] : state.scene === 1 ? preparationOutcome() : nightOutcome();
  const retry = {chapter:state.scene + 1, choice:index,
    plan:state.scene === 1 ? [...state.inventory] : state.scene === 2 ? {...state.nightPlanDraft} : null,
    correct:choice.safe, label:choice.label, learnerReasoning, consequence:choice.result,
    timestamp:new Date().toISOString(), appliedToJourney:false};
  state.practiceRetries.push(retry);
  logEvent("practice_retry", retry);
  finishPracticeRetry("Practice attempt: " + choice.result);
}

function renderChoices() {
  pendingChoice = null;
  const container = $("choices");
  container.innerHTML = "";

  scenes[state.scene].choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.textContent = choice.label;
    button.type = "button";
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener("click", () => {
      if (state.selectedChoices[state.scene] !== undefined && !practiceRetry) return;
      pendingChoice = index;
      Array.from(container.children).forEach((option, i) => {
        option.classList.toggle('chosen', i === index);
        option.setAttribute('aria-pressed', String(i === index));
      });
      updatePlanActions();
    });
    container.appendChild(button);
  });
  updatePlanActions();
}

function signed(value) {
  return value > 0 ? "+" + value : String(value);
}

function preparationOutcome() {
  const {daylight, warmth} = state.resources;
  const [first, second] = state.inventory;
  const gear = state.equipmentState;
  const feedback = {
    flashlight: gear.flashlight.battery === 0 ? "The flashlight is within reach, but its battery is depleted."
      : gear.flashlight.battery <= 20 ? "The flashlight is easy to reach, but its battery is limited."
      : daylight <= 25 ? "The flashlight is within reach as visibility fades." : "The flashlight is accessible when you need more light.",
    jacket: gear.jacket.equipped ? "You’re already wearing the jacket. A different tool could use that slot until you take it off."
      : warmth < 75 ? "The jacket is within reach as warmth drops." : "The jacket is within reach if conditions cool.",
    map: "The map is within reach for comparing landmarks. Your position is still unconfirmed.",
    whistle: "The whistle is within reach for signaling. A response is uncertain."
  };
  const gap = daylight <= 25 && !state.inventory.includes("flashlight")
    ? "If you need light, retrieve the flashlight from the pack."
    : !gear.jacket.equipped && warmth < 75 && !state.inventory.includes("jacket")
      ? "If you need insulation, retrieve the jacket from the pack." : "";
  return {
    label: prioritySummary(state.inventory),
    safe: null,
    delta: [0, -preparationCost(), 0],
    result: [first ? feedback[first] : "No tools were staged. You saved sorting time. Your tools remain in the pack.",
      second ? feedback[second] : "", gap, "In Chapter 3, the first retrieval of each unstaged flashlight, jacket, map, or whistle costs 1 simulated minute."].filter(Boolean).join(" "),
    why: "Balance time spent staging gear against what you may need to reach first. Conditions can change as you move."
  };
}

function preparationReasoningFeedback(response) {
  if (!response.evidenceRelevance.matched) return "Consider one condition you can verify and which tool would help if it changes.";
  return "Compare the evidence you marked with what your first priority can do. Think about what your second slot or backpack can cover.";
}

function nightOutcome() {
  const context = currentNightPlanContext();
  const draft = {...state.nightPlanDraft};
  const result = evaluateNightPlan(draft, context);
  const labels = nightPlanSelection().map(option => option.label);
  const previous = state.decisions.find(decision => decision.scene === 1);
  const chapterStart = state.world.navigationHistory.find(visit => visit.chapter === 3)?.simulationAfter;
  const quickUses = [...new Set(state.equipmentUses.filter(use => use.scene === 3 && use.source === "quick_access").map(use => use.item))];
  if (draft.signaling === "whistle" && state.inventory.includes("whistle")) quickUses.push("whistle");
  const distinctQuickUses = [...new Set(quickUses)];
  const retrieved = state.retrievedEquipment.map(item => backpackCatalog[item].name);
  const prepEffect = distinctQuickUses.length ? "Quick access supported " + distinctQuickUses.map(id => equipment[id].name).join(", ") + "."
    : state.inventory.length ? "Your staged gear stayed available. No staged tool was used from quick access." : "Nothing was staged for quick access.";
  const earlierChoices = [
    previous ? "Chapter 1 left " + previous.resourcesAfter.daylight + " min of daylight after your route decision." : "",
    chapterStart ? "You entered Chapter 3 with " + chapterStart.resources.daylight + " min of daylight and " + chapterStart.resources.warmth + " warmth." : "",
    prepEffect,
    retrieved.length ? "Backpack retrieval took " + retrieved.length * survivalRules.unstagedRetrievalMinutes + " simulated min for " + retrieved.join(", ") + "." : ""
  ].filter(Boolean).join(" ");
  return {
    label: "Your Plan for the Night",
    safe: null,
    delta: [-result.energyCost, -result.minutes, -result.warmthCost],
    result: Object.values(result.suitability).map(review => review.feedback).join(" "),
    why: earlierChoices,
    plan: {
      choices:draft, labels, ...result, leadIn:earlierChoices, originId:context.site.id,
      visitedLocations:state.world.visitedLocationIds.filter(id => locationsById.get(id)?.chapter === 3),
      fieldObservations:Object.entries(state.world.observations).filter(([id]) => locationsById.get(id)?.chapter === 3)
        .flatMap(([locationId, notes]) => notes.map(note => ({locationId, ...note}))),
      draftChanges:state.events.filter(event => event.type === "night_plan_draft_changed"),
      equipmentUsedBeforePlan:state.equipmentUses.filter(use => use.scene === 3),
      chapterStart
    }
  };
}

function nightReasoningFeedback(response, outcome) {
  const tradeoff = Object.entries(outcome.plan.suitability).find(([, review]) => review.fit === "reconsider") ??
    Object.entries(outcome.plan.suitability).find(([, review]) => review.fit === "tradeoff");
  if (tradeoff) return nightPlanDimensions[tradeoff[0]] + " · " + tradeoff[1].feedback;
  return response.evidenceRelevance.matched
    ? "Connect the evidence you selected to the plan. Recheck the shelter, light, and available tools if conditions change."
    : "Identify an observation that would change where you wait, how you protect warmth, or whether you signal.";
}

function decide(index, learnerReasoning) {
  const sceneIndex = state.scene;
  const preparing = sceneIndex === 1;
  const night = sceneIndex === 2;
  if (currentCheckpointComplete() || !checkpointDraftReady()) return false;

  const choice = preparing ? preparationOutcome() : night ? nightOutcome() : scenes[sceneIndex].choices[index];
  const explored = [...exploredForScene()];
  const simulationBefore = survivalSnapshot();
  const checkpoint = currentLearningCheckpoint();
  const before = simulationBefore.resources;
  const preparedBefore = [...state.inventory];
  if (preparing) {
    state.preparation = {
      priorities: preparedBefore.map((item, order) => ({item, priority:order + 1})),
      equipmentInspected: [...new Set(state.equipmentInspections.filter(entry => entry.scene === 2).map(entry => entry.item))],
      environmentalClues: [...explored],
      fieldObservations: Object.entries(state.world.observations)
        .filter(([locationId]) => locationsById.get(locationId)?.chapter === 2)
        .flatMap(([locationId, notes]) => notes.map(note => ({locationId, ...note}))),
      learnerReasoning,
      minutes: preparationCost()
    };
  } else if (night) {
    state.nightPlan = {...choice.plan, learnerReasoning, simulationBefore};
  } else {
    state.selectedChoices[sceneIndex] = index;
  }
  const delta = [...choice.delta];
  const effects = [];

  // Information gathering can improve preparation.
  if (sceneIndex === 0 && index === 1 && explored.length >= 3) {
    delta[1] += 4;
    effects.push(
      "Your careful observation made planning more efficient."
    );
  }

  if (sceneIndex === 0 && state.equipmentState.jacket.equipped) {
    const savedWarmth = Math.min(3, Math.max(0, -delta[2]));
    delta[2] += savedWarmth;
    recordEquipmentEffect("jacket", "warmth", savedWarmth, "Worn insulation limits modeled heat loss");
    effects.push("The jacket you’re wearing slows warmth loss.");
  }

  const keys = ["energy", "daylight", "warmth"];
  // The existing daylight cost represents plan duration, including after dark.
  const minutes = Math.max(0, -delta[1]);
  advanceSurvival(state, {minutes, energy:delta[0], warmth:delta[2]});
  if (night && choice.plan.destinationId !== choice.plan.originId) {
    const previousPhoto = $("worldLandscape").style.backgroundImage;
    const previousOffset = $("lookViewport").scrollLeft;
    const previousPosition = $("worldLandscape").style.backgroundPosition;
    visitWorldLocation(choice.plan.destinationId, "night_plan", true);
    renderWorldLocation();
    renderHotspots();
    centerExplorationView();
    fadeWorldArrival(previousPhoto, previousOffset, previousPosition);
  }
  const simulationAfter = survivalSnapshot();
  if (night) {
    state.nightPlan.simulationAfter = simulationAfter;
    if (choice.plan.choices.signaling === "whistle") {
      recordEquipmentAction("whistle", "sounded", "committed_night_plan", true, {simulationBefore, audible:playWhistle()});
    }
  }
  const impact = keys.map(key => state.resources[key] - before[key]);

  state.equipmentEffects.filter(e=>e.scene===sceneIndex+1).forEach(e=>{
    const i=keys.indexOf(e.resource), max=e.resource==="daylight"?90:100;
    e.realizedDelta = state.resources[e.resource] - clamp(before[e.resource]+delta[i]-e.modeledDelta,max);
    e.resourcesBefore = before[e.resource];
    e.resourcesAfter = state.resources[e.resource];
    e.method = "Marginal contribution versus the same decision without this equipment effect, after resource caps";
    logEvent("equipment_effect_applied", {...e});
  });

  state.decisions.push({
    scene: sceneIndex + 1,
    scenario: scenes[sceneIndex].title,
    ...(worldIsActive() ? {locationId: state.world.currentLocationId} : {}),
    kind: preparing ? "preparation" : night ? "night_plan" : "strategy",
    nightPlan: night ? state.nightPlan : null,
    preparation: preparing ? state.preparation : null,
    choice: index,
    label: choice.label,
    safe: choice.safe,
    cluesBeforeDecision: explored,
    equipment: [...state.inventory],
    equipmentBefore: preparedBefore,
    firstChoiceCorrect: choice.safe,
    firstChoice: index,
    firstSubmission: {choice:index, plan:preparing ? [...preparedBefore] : night ? {...choice.plan.choices} : null,
      learnerReasoning, timestamp:new Date().toISOString()},
    attempts: 1,
    hintsBeforeDecision: state.events.filter(e=>e.type === "hint_used" && e.sceneIndex === sceneIndex).length,
    consequence: choice.result,
    reasoning: choice.why,
    learnerReasoning,
    learningCheckpoint: {id:checkpoint.id, objective:checkpoint.objective, objectiveIds:checkpoint.objectiveIds},
    reasoningFeedback: preparing ? preparationReasoningFeedback(learnerReasoning)
      : night ? nightReasoningFeedback(learnerReasoning, choice) : decisionReasoningFeedback(sceneIndex, index, learnerReasoning),
    equipmentConsequences: [...effects],
    simulationBefore, simulationAfter,
    resourcesBefore: before,
    resourcesAfter: { ...state.resources },
    impact
  });

  logEvent(preparing ? "preparation_committed" : night ? "night_plan_committed" : "decision", {
    nightPlan: night ? state.nightPlan : null,
    preparation: preparing ? state.preparation : null,
    choice: index,
    choiceLabel: choice.label,
    scenario: scenes[sceneIndex].title,
    safe: choice.safe,
    cluesViewed: explored.length,
    checkpointId: checkpoint.id,
    learnerReasoning,
    result: choice.result,
    simulationBefore, simulationAfter,
    resourcesBefore: before,
    resourcesAfter: {...state.resources},
    impact: [...impact]
  });

  $("decisionPanel").hidden = true;
  $("inventoryPanel").hidden = true;
  $("cluePanel").hidden = true;
  $("decideBtn").hidden = true;
  $("quickHintBtn").hidden = true;
  $("feedbackPanel").hidden = false;
  $("feedbackPanel").classList.toggle("risky", choice.safe === false);

  $("feedbackTitle").textContent = preparing ? "Preparation Committed" : night ? "Night Plan Committed" : choice.safe
    ? "A Careful Decision"
    : "An Unexpected Consequence";

  $("feedbackChapter").textContent = "Expedition Journal · Chapter " + (sceneIndex + 1);
  $("feedbackAction").textContent = night ? choice.plan.labels.join(" · ") : preparing ? choice.label : "Your plan · " + choice.label;
  $("feedbackText").textContent =
    choice.result +
    (effects.length ? " " + effects.join(" ") : "");

  $("impactTime").textContent = (preparing ? "Staging time" : "Plan duration") + " · " + minutes + " simulated min";
  const impactSummary = $("impactText");
  impactSummary.replaceChildren();
  for (const [i, key] of keys.entries()) {
    const to = state.resources[key];
    const unit = key === "daylight" ? " min" : "";
    const label = key[0].toUpperCase() + key.slice(1);
    const card = reportElement("div", "outcome-resource");
    const heading = reportElement("div", "outcome-resource-label");
    const icon = reportElement("span", "outcome-resource-icon");
    icon.innerHTML = nightStatusIcons[key === "daylight" ? "sun" : key];
    heading.append(icon, reportElement("span", "", label));
    const change = impact[i];
    const deltaLabel = change === 0 ? "No change" : signed(change) + unit;
    const difference = reportElement("span", "outcome-resource-change", deltaLabel);
    difference.dataset.direction = change < 0 ? "down" : change > 0 ? "up" : "steady";
    difference.setAttribute("aria-label", change === 0 ? "No change" :
      (change < 0 ? "Decreased by " : "Increased by ") + Math.abs(change) + unit);
    card.append(heading, reportElement("strong", "outcome-resource-value", to + unit), difference);
    impactSummary.append(card);
  }

  updateConsequenceContext(simulationBefore, simulationAfter);
  $("whyText").textContent = choice.why;

  Array.from($("choices").children).forEach((button, i) => {
    button.disabled = true;
    button.classList.toggle("chosen", i === index);
  });

  updateHUD();
  sceneVisual();

  $("nextBtn").focus({preventScroll:true});
  return true;
}

function nextScene() {
  if (!currentCheckpointComplete() || document.body.dataset.gameStage !== "transition") return;

  const scene = state.scene + 1;
  if (state.chapterCompletions.some(record => record.chapter === scene)) return;
  const completion = {chapter:scene, scenario:scenes[state.scene].title, completedAt:new Date().toISOString(), resources:{...state.resources}};
  state.chapterCompletions.push(completion);
  logEvent("chapter_completed", completion);

  if (state.scene < 2) {
    state.scene++;
    renderScene();
  } else {
    finishGame();
  }
}

function sessionDurationMs(asOf = new Date().toISOString()) {
  return Math.max(0, Date.parse(state.finishedAt ?? asOf) - Date.parse(state.startedAt));
}

function refreshEndingReview(stage = $("ending").dataset.learningStage) {
  const resolved = Boolean(state.transfer || state.transferSkipped);
  if (resolved && !state.finishedAt) state.finishedAt = new Date().toISOString();
  stage = resolved ? (state.transferSkipped || stage === "report" ? "report" : "debrief") : "transfer";
  $("ending").dataset.learningStage = stage;
  const report = stage === "report";
  const reviewReady = report && Boolean(state.transfer) && state.assessments.post.status === "completed";
  $("adventureSummary").hidden = true;
  $("continuePostBtn").hidden = true;
  $("transfer").hidden = stage !== "transfer";
  $("coastalDebrief").hidden = stage !== "debrief";
  $("decisionReview").hidden = !report;
  $("learningReportSection").hidden = !report;
  $("endingFinish").hidden = !report;
  $("learningNavigation").hidden = !report;
  $("reviewAnswersBtn").hidden = !reviewReady;
  $("assessmentAnswerReview").hidden = !reviewReady;
  $("feedbackSurveySection").hidden = !report || !state.transfer || !$("feedbackSurveyLink").hasAttribute("href") ||
    state.assessments.pre.status !== "completed" || state.assessments.post.status !== "completed";
  if (stage === "transfer") renderTransfer();
  if (stage === "debrief") {
    $("transferResult").replaceChildren();
    renderCoastalResult($("transferResult"), state.transfer);
  }
  if (report) {
    renderLearningReport();
    $("survivalReplayBtn").hidden = !state.transfer || state.mode !== "practice" ||
      state.assessments.pre.status !== "completed" || state.assessments.post.status !== "completed";
    if (reviewReady) renderAssessmentAnswerReview();
  }
}

const coastalLabels = {
  riskIdentification:"Risk identification", decisionAccuracy:"Decision accuracy",
  evidenceReasoning:"Evidence recognition", equipmentPrioritization:"Equipment prioritization"
};

function skipEndingTransfer() {
  if (state.standardized || state.transfer || state.transferSkipped) return;
  state.transferSkipped = true;
  logEvent("transfer_skipped", {scenarioId:coastalScenario.id});
  showTransferResult();
}

function focusLearningHeading(id) {
  window.scrollTo(0, 0);
  $(id).focus({preventScroll:true});
}

function showTransferResult() {
  refreshEndingReview(state.transfer ? "debrief" : "report");
  focusLearningHeading(state.transfer ? "coastalDebriefTitle" : "reportTitle");
}

function coastalDraftReady() {
  const draft = state.coastalDraft;
  return draft.risks.length === 2 && draft.decision !== null && draft.evidence.length === 2 && draft.equipment.length === 2;
}

function updateCoastalSelections() {
  const draft = state.coastalDraft;
  for (const input of $("transferReasoning").querySelectorAll("[data-response]")) {
    const {response, option} = input.dataset;
    const values = response === "decision" ? [draft.decision] : draft[response];
    input.checked = values.includes(option);
  }
  $("coastalProgress").textContent = draft.risks.length + "/2 risks · " + (draft.decision ? "Plan selected" : "Choose a plan") +
    " · " + draft.evidence.length + "/2 evidence · " + draft.equipment.length + "/2 gear";
  $("transferSubmitBtn").disabled = !coastalDraftReady();
  $("coastalExploreBtn").hidden = draft.observations.length >= 2;
}

function coastalOption(container, response, id, title, detail) {
  const label = reportElement("label", "coastal-answer");
  const input = document.createElement("input");
  input.type = response === "decision" ? "radio" : "checkbox";
  input.name = "coastal-" + response;
  input.value = id;
  input.dataset.response = response;
  input.dataset.option = id;
  const copy = reportElement("span", "coastal-answer-copy");
  copy.append(reportElement("span", "coastal-answer-title", title));
  if (detail) copy.append(reportElement("small", "", detail));
  label.append(input, copy);
  input.onchange = () => {
    if (state.transfer || state.transferSkipped) return;
    const draft = state.coastalDraft;
    if (response === "decision") draft.decision = id;
    else if (draft[response].includes(id)) draft[response] = draft[response].filter(value => value !== id);
    else if (draft[response].length < 2) draft[response].push(id);
    else {
      updateCoastalSelections();
      $("coastalProgress").textContent = "Deselect one item in this group to choose another.";
      return;
    }
    updateCoastalSelections();
  };
  container.append(label);
}

function updateCoastalEvidence() {
  const draft = state.coastalDraft;
  const container = $("transferReasons");
  container.replaceChildren();
  for (const observation of coastalScenario.observations.filter(entry => draft.observations.includes(entry.id))) {
    coastalOption(container, "evidence", observation.id, observation.name, observation.detail);
  }
  if (!container.children.length) container.textContent = "Inspect a scene marker to add an observation.";
  updateCoastalSelections();
}

function updateCoastalGear() {
  const container = $("coastalGearChoices");
  container.replaceChildren();
  for (const item of coastalScenario.inventory) {
    coastalOption(container, "equipment", item.id, item.name);
  }
  if (!container.children.length) container.textContent = "Inspect the coastal backpack to add equipment options.";
  updateCoastalSelections();
}

function learningScoreRow(label, value, total) {
  const row = reportElement("div", "learning-score-row");
  const heading = reportElement("div", "learning-score-label");
  heading.append(reportElement("span", "", label), reportElement("strong", "learning-number",
    value === null ? "Not completed" : value + "/" + total));
  row.append(heading);
  if (value !== null) {
    const bar = reportElement("progress");
    bar.max = total;
    bar.value = value;
    bar.setAttribute("aria-label", label + " · " + value + " of " + total);
    row.append(bar);
  }
  return row;
}

function renderCoastalResult(result, transfer) {
  const circle = reportElement("div", "coastal-score-ring");
  circle.style.setProperty("--transfer-score", transfer.total + "%");
  circle.append(reportElement("strong", "learning-number", transfer.total + "/100"), reportElement("span", "", "Transfer score"));
  const summary = reportElement("div", "coastal-debrief-score");
  const dimensions = reportElement("div", "learning-score-list");
  for (const [id, label] of Object.entries(coastalLabels)) dimensions.append(learningScoreRow(label, transfer.scores[id], 25));
  summary.append(circle, dimensions);

  const names = (ids, options) => ids.map(id => options.find(option => option.id === id)?.name ??
    options.find(option => option.id === id)?.label).join(" and ");
  const strengths = [];
  if (transfer.identifiedRisks.length) strengths.push("You identified " + names(transfer.identifiedRisks, coastalScenario.risks) + ".");
  if (transfer.relevantEvidence.length) strengths.push("You recognized " + names(transfer.relevantEvidence, coastalScenario.observations) + " as relevant.");
  if (transfer.appropriateEquipment.length) strengths.push("Your equipment choices included " + names(transfer.appropriateEquipment, coastalScenario.inventory) + ".");
  const improvements = [];
  if (transfer.scores.riskIdentification < 25) improvements.push("Separate immediate route and tide risks from concerns that are less urgent in this scenario.");
  if (transfer.scores.equipmentPrioritization < 25) improvements.push("Match the map to route verification and the shell to wind exposure. The phone had no signal or saved map.");
  if (transfer.scores.evidenceReasoning < 25) improvements.push("Check what an observation establishes. Footprints alone leave the route and destination uncertain.");
  const decision = coastalScenario.decisions.find(option => option.id === transfer.decision);
  const decisionFit = transfer.scores.decisionAccuracy === 25;
  const connection = decisionFit
    ? "“" + decision.label + "” " + decision.feedback
    : "“" + decision.label + "” " + decision.feedback + (transfer.relevantEvidence.length
      ? " You recognized relevant evidence, but your action did not address the risk it showed."
      : " Try naming what would need to be verified before moving.");
  const notes = [
    ["What you recognized", strengths.join(" ") || "Your selections did not match the scored risks, evidence, or equipment in this scenario."],
    ["What to reconsider", improvements.join(" ") || (decisionFit
      ? "Consider which change in visibility or tide would make you reassess your plan."
      : "Revisit how the fog or rising tide should affect your first move.")],
    ["From observation to action", connection + " The evidence score counts recognized observations. It does not measure the quality of a full explanation."],
    ["Reflect across both trails", "In Yosemite you chose “" + state.decisions[0].label +
      ".” Which observation at the coast would justify a similar pause or prompt you to change course?"]
  ];
  const feedback = reportElement("div", "learning-insight-grid");
  for (const [title, text] of notes) {
    const card = reportElement("section", "expedition-card learning-insight");
    card.append(reportElement("h3", "", title), reportElement("p", "", text));
    feedback.append(card);
  }
  result.append(summary, feedback);
}

function renderTransfer() {
  $("coastalActivity").hidden = false;
  $("finishBtn").hidden = state.standardized;
  $("coastalBackpack").hidden = true;
  $("coastalBackpackToggle").setAttribute("aria-expanded", "false");
  $("coastalBackpackToggle").textContent = "Open Backpack";
  state.coastalDraft ??= newCoastalDraft();
  const draft = state.coastalDraft;
  $("coastalHotspots").replaceChildren();
  for (const clue of coastalScenario.observations) {
    const button = reportElement("button", "coastal-hotspot", "•");
    button.type = "button";
    button.style.left = clue.x + "%";
    button.style.top = clue.y + "%";
    button.setAttribute("aria-label", "Inspect " + clue.name.toLowerCase());
    button.setAttribute("aria-pressed", String(draft.observations.includes(clue.id)));
    button.onclick = () => {
      $("coastalObservation").textContent = clue.name + " · " + clue.detail;
      if (!draft.observations.includes(clue.id)) {
        draft.observations.push(clue.id);
        logEvent("transfer_observation", {observationId:clue.id});
      }
      button.setAttribute("aria-pressed", "true");
      updateCoastalEvidence();
    };
    $("coastalHotspots").append(button);
  }
  $("coastalInventory").replaceChildren();
  for (const item of coastalScenario.inventory) {
    const button = reportElement("button", "inventory-item");
    button.type = "button";
    const art = reportElement("span", "item-art");
    art.innerHTML = objectArt(item.id);
    button.append(art, reportElement("strong", "", item.name));
    button.onclick = () => {
      $("coastalItemDetail").textContent = item.name + " · " + item.detail;
      if (!draft.inspectedEquipment.includes(item.id)) {
        draft.inspectedEquipment.push(item.id);
        logEvent("transfer_equipment_inspected", {itemId:item.id});
      }
    };
    $("coastalInventory").append(button);
  }
  $("coastalRisks").replaceChildren();
  $("transferChoices").replaceChildren();
  for (const risk of coastalScenario.risks) coastalOption($("coastalRisks"), "risks", risk.id, risk.label);
  for (const decision of coastalScenario.decisions) coastalOption($("transferChoices"), "decision", decision.id, decision.label);
  updateCoastalEvidence();
  updateCoastalGear();
}

function submitTransfer(event) {
  event.preventDefault();
  if (state.transfer || state.transferSkipped || !state.coastalDraft || !coastalDraftReady()) return;
  const first = structuredClone(state.coastalDraft);
  const result = scoreCoastalTransfer(first);
  state.transfer = {
    scenarioId:coastalScenario.id, rubricVersion:coastalScenario.rubricVersion, objectiveId:"LO4",
    startingInventory:structuredClone(coastalScenario.inventory), environment:{...coastalScenario.environment},
    ...first, ...result, correct:result.scores.decisionAccuracy === 25, reasonCorrect:result.scores.evidenceReasoning === 25,
    attempts:1, timestamp:new Date().toISOString(), durationMs:Math.max(0, Date.now() - Date.parse(first.startedAt)),
    recordedBeforeLessons:true, context:"before_results_review", independent:true
  };
  logEvent("transfer_decision", {...state.transfer});
  showTransferResult();
}

function finishGame() {
  const pendingPost = state.assessments.post.status === "not_started";
  const {critical} = survivalOutcomeSummary();
  $("endingHero").className = "ending-hero photo " + (critical ? "night" : "dawn");
  if (pendingPost) {
    $("ending").dataset.learningStage = "adventure";
    renderAdventureEnding();
    $("adventureSummary").hidden = false;
    $("continuePostBtn").hidden = false;
    for (const id of ["transfer", "coastalDebrief", "decisionReview", "learningNavigation", "learningReportSection",
      "endingFinish", "assessmentAnswerReview", "feedbackSurveySection"]) $(id).hidden = true;
  } else {
    refreshEndingReview();
  }
  showScreen("ending");
  if (pendingPost) {
    $("endingTitle").tabIndex = -1;
    $("endingTitle").focus({preventScroll:true});
  } else {
    $("endingTransferTitle").tabIndex = -1;
    focusLearningHeading("endingTransferTitle");
  }
  if (soundEnabled) playSceneSound(pendingPost ? (critical ? "night" : "dawn") : "fog");
}

function enterJourney() {
  practiceRetry = null;
  renderScene();
}

function startGame() {
  const waitingForMode = state.assessments.pre.status === "completed" &&
    state.world.navigationHistory.length === 0;
  if (waitingForMode) {
    state.mode = mode;
  } else {
    state = newState(mode);
    if (completedPreAssessment) {
      state.assessments.pre = structuredClone(completedPreAssessment);
      logEvent("pre_assessment_reused", {status: "completed", score: completedPreAssessment.score,
        assessmentResolvedAt: completedPreAssessment.resolvedAt});
    } else {
      resolveAssessment("pre", "skipped");
    }
  }
  enterJourney();
}

function showQuiz(stage) {
  quizStage = stage;
  const questions = assessmentQuestions(stage);

  $("quizTitle").textContent =
    stage === "pre"
      ? "Before the Adventure"
      : "After the Adventure";

  $("quizExitBtn").hidden = state.standardized;
  $("quizIntro").textContent = stage === "pre"
    ? "Answer five short scenarios before the adventure. The answers appear after the independent Coastal Trail challenge."
    : "Answer five short scenarios, then try the independent Coastal Trail challenge. Answer review comes afterward.";

  $("quizQuestions").innerHTML = "";
  $("quizError").textContent = "";

  questions.forEach((question, i) => {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "quiz-card";

    const legend = document.createElement("legend");
    legend.textContent = (i + 1) + ". " + question.q;
    fieldset.appendChild(legend);

    question.a.forEach((answer, j) => {
      const label = document.createElement("label");
      const input = document.createElement("input");

      input.type = "radio";
      input.name = "q" + i;
      input.value = j;

      label.append(input, document.createTextNode(answer));
      fieldset.appendChild(label);
    });

    $("quizQuestions").appendChild(fieldset);
  });

  showScreen("evaluation");
  $("quizTitle").focus({preventScroll:true});
  stopAudio();
}

function resolveAssessment(stage, status, responses = []) {
  const score = status === "completed" ? responses.filter(response => response.correct).length : null;
  state.assessments[stage] = {status, score, responses, resolvedAt:new Date().toISOString()};
  logEvent(stage + "_assessment", {status, score});
}

function advanceFromAssessment() {
  if (quizStage !== "pre") {
    finishGame();
    return;
  }
  if (state.assessments.pre.status === "completed") {
    completedPreAssessment = structuredClone(state.assessments.pre);
  }
  showWelcome();
  $("startBtn").focus({preventScroll:true});
}

function skipQuiz() {
  if (state.standardized) return;
  if (state.assessments[quizStage].status !== "not_started") return;
  resolveAssessment(quizStage, "skipped");
  advanceFromAssessment();
}

function submitQuiz() {
  if (state.assessments[quizStage].status !== "not_started") return;
  const questions = assessmentQuestions(quizStage);
  const responses = [];
  for (const [index, question] of questions.entries()) {
    const selected = $("quizQuestions").children[index].querySelector("input:checked");
    if (!selected) {
      $("quizError").textContent = "Please answer all five questions before submitting.";
      $("quizQuestions").children[index].querySelector("input")?.focus();
      return;
    }
    const answer = Number(selected.value);
    responses.push({
      itemId:question.itemId, conceptId:question.id, objectiveId:question.objectiveId, objective:question.objective, prompt:question.q,
      answer, answerLabel:question.a[answer], correct:answer === question.correct
    });
  }
  resolveAssessment(quizStage, "completed", responses);
  advanceFromAssessment();
}

function downloadLearningFile(content, type, suffix) {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "survival-learning-" + state.sessionId + suffix;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildSessionExport(exportedAt = new Date().toISOString()) {
  const analytics = buildAnalytics(exportedAt);
  return {
    schemaVersion: "7.8",
    productVersion: "1.0.0",
    dashboard: buildLearningDashboard(analytics),
    assessmentObjectives,
    preparationSummary: buildPreparationSummary(),
    analytics,
    scenePerformance: scenePerformance(),
    firstChoiceAccuracy: analytics.firstChoice,
    learningObjectives,
    ...state,
    activeEquipment: {flashlight:equipmentIsActive("flashlight"), jacket:equipmentIsActive("jacket")},
    preScore: state.assessments.pre.score,
    postScore: state.assessments.post.score,
    preAnswers: state.assessments.pre.responses.map(response => response.answer),
    postAnswers: state.assessments.post.responses.map(response => response.answer),
    sessionDurationMs: analytics.sessionDurationMs,
    exportedAt
  };
}

function exportData() {
  downloadLearningFile(JSON.stringify(buildSessionExport(), null, 2), "application/json", ".json");
}

function buildChapterCsv() {
  const a = buildAnalytics();
  const header = [
    "session_id", "mode", "session_status", "duration_ms", "locations_visited", "world_moves", "pre_status", "pre_score", "post_status", "post_score",
    "knowledge_score_change", "chapter", "scenario", "completed", "clue_count", "objective",
    "reminders_shown", "reminders_followed", "reminders_skipped",
    "first_choice_id", "final_choice_id", "first_choice_correct", "evidence_selected",
    "evidence_matched", "evidence_assessed", "evidence_rubric", "hints", "attempts", "retries",
    "equipment_preparations", "equipment_uses", "energy_before", "energy_after",
    "daylight_before", "daylight_after", "warmth_before", "warmth_after",
    "transfer_status", "transfer_choice_correct", "transfer_reason_correct",
    "activity", "priority_1", "priority_2", "preparation_inspected_items", "preparation_field_observations", "chapter_3_equipment_used",
    "night_location", "night_warmth", "night_signaling", "night_suitability", "night_draft_changes", "night_minutes"
  ];
  const preparation = buildPreparationSummary();
  const rows = scenePerformance().map(row => {
    const reminders = state.explorationReminders.filter(entry => entry.chapter === row.scene);
    const preparations = state.equipmentSelections.filter(entry => entry.scene === row.scene && entry.prepared);
    const uses = state.equipmentUses.filter(entry => entry.scene === row.scene);
    const evidence = row.learnerReasoning.evidenceRelevance;
    return [
      state.sessionId, state.mode, a.sessionStatus, a.sessionDurationMs,
      a.worldExploration.visitedLocationCount, a.worldExploration.moves, a.assessment.preStatus, a.assessment.preScore,
      a.assessment.postStatus, a.assessment.postScore, a.assessment.scoreChange,
      row.scene, row.title, row.completed, row.uniqueCluesExplored, learningCheckpoints[row.scene-1].objective,
      reminders.length, reminders.filter(entry => entry.response === "followed").length,
      reminders.filter(entry => entry.response === "skipped").length,
      row.firstChoice, row.finalChoice, row.firstChoiceCorrect, evidence.selections.map(entry => entry.id).join("|"),
      evidence.matched, evidence.assessed, evidence.rubricVersion, row.hintsUsed, row.attempts, row.retries,
      preparations.length, uses.length, row.resourcesBefore.energy, row.resourcesAfter.energy,
      row.resourcesBefore.daylight, row.resourcesAfter.daylight, row.resourcesBefore.warmth, row.resourcesAfter.warmth,
      a.transferStatus, a.transfer?.correct, a.transfer?.reasonCorrect,
      row.kind, row.preparation?.priorities[0]?.item, row.preparation?.priorities[1]?.item,
      row.preparation?.equipmentInspected.join("|"), row.preparation?.fieldObservations.map(note => note.id).join("|"),
      row.preparation ? preparation.chapterThreeUses.map(use => use.item).join("|") : null,
      row.nightPlan?.choices.location, row.nightPlan?.choices.warmth, row.nightPlan?.choices.signaling,
      row.nightPlan ? Object.values(row.nightPlan.suitability).map(review => review.fit).join("|") : null,
      row.nightPlan?.draftChanges.length, row.nightPlan?.minutes
    ];
  });
  const encode = cell => '"' + String(cell ?? "").replaceAll('"', '""') + '"';
  return [header, ...rows].map(row => row.map(encode).join(",")).join("\r\n");
}

function exportChapterCsv() {
  downloadLearningFile(buildChapterCsv(), "text/csv;charset=utf-8", "-chapters.csv");
}

function configureFeedbackSurvey() {
  const address = document.querySelector('meta[name="learning-feedback-survey"]')?.content.trim();
  if (!address) return;
  let url;
  try { url = new URL(address); } catch { return; }
  if (url.protocol !== "https:" || url.username || url.password) return;
  $("feedbackSurveyLink").href = url.href;
}

// ORIGINAL PROCEDURAL AMBIENT SOUND
// No third-party music or audio files required.

function stopAudio() {
  audioTimers.forEach(clearTimeout);
  audioTimers = [];
  soundScene = null;
  const oldNodes = audioNodes;
  const oldMaster = audioMaster;
  audioNodes = []; audioMaster = null;
  if (oldMaster && audioContext) oldMaster.gain.setTargetAtTime(0, audioContext.currentTime, .22);
  setTimeout(() => {
    oldNodes.forEach(node => {try {node.stop(); node.disconnect();} catch (_) {}});
    if (oldMaster) oldMaster.disconnect();
  }, 1100);
}

function playSceneSound(override) {
  if (!soundEnabled || !audioContext) return;

  stopAudio();

  const current = override ||
    (screens.find(id => !$(id).hidden) === "transfer"
      ? "fog"
      : scenes[state.scene]?.visual || "afternoon");

  const presets = {
    afternoon: {
      notes: [196, 246.94, 293.66],
      volume: 0.025,
      wind: 0.012,
      wave: "sine"
    },
    sunset: {
      notes: [164.81, 196, 246.94],
      volume: 0.033,
      wind: 0.025,
      wave: "triangle"
    },
    twilight: {
      notes: [146.83, 174.61, 220],
      volume: 0.028,
      wind: 0.028,
      wave: "sine"
    },
    night: {
      notes: [110, 130.81, 164.81],
      volume: 0.038,
      wind: 0.035,
      wave: "sine"
    },
    fog: {
      notes: [123.47, 146.83, 174.61],
      volume: 0.032,
      wind: 0.04,
      wave: "triangle"
    },
    dawn: {
      notes: [196, 261.63, 329.63],
      volume: 0.025,
      wind: 0.012,
      wave: "sine"
    }
  };

  const preset = presets[current] || presets.afternoon;
  soundScene = current;

  const master = audioContext.createGain();
  audioMaster = master;
  master.gain.value = 0.001;
  master.connect(audioContext.destination);

  master.gain.setTargetAtTime(
    1,
    audioContext.currentTime,
    0.8
  );

  // Soft atmospheric chords
  preset.notes.forEach((frequency, i) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = preset.wave;
    oscillator.frequency.value = frequency;
    gain.gain.value = preset.volume / preset.notes.length;

    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    audioNodes.push(oscillator);
  });

  // Filtered wind noise
  const buffer = audioContext.createBuffer(
    1,
    audioContext.sampleRate * 2,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const wind = audioContext.createBufferSource();
  wind.buffer = buffer;
  wind.loop = true;

  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value =
    current === "night" ? 260 : 460;

  const windGain = audioContext.createGain();
  windGain.gain.value = preset.wind;

  wind.connect(filter);
  filter.connect(windGain);
  windGain.connect(master);
  wind.start();
  audioNodes.push(wind);

  // Slow volume movement
  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();
  lfo.frequency.value = 0.12;
  lfoGain.gain.value = preset.wind * 0.3;
  lfo.connect(lfoGain);
  lfoGain.connect(windGain.gain);
  lfo.start();
  audioNodes.push(lfo);

  // Original procedural field recordings: no samples or third-party audio.
  if (["afternoon", "dawn", "sunset"].includes(current)) {
    const bird = () => {
      if (!soundEnabled || audioMaster !== master) return;
      const start=audioContext.currentTime;
      const chirp=audioContext.createOscillator();
      const envelope=audioContext.createGain();
      chirp.type="sine";
      const frequency=1700+Math.random()*700;
      chirp.frequency.setValueAtTime(frequency,start);
      chirp.frequency.exponentialRampToValueAtTime(frequency*1.35,start+.10);
      chirp.frequency.exponentialRampToValueAtTime(frequency*.8,start+.28);
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(current==="sunset"?.006:.012,start+.04);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+.32);
      chirp.connect(envelope);envelope.connect(master);chirp.start(start);chirp.stop(start+.35);
      chirp.onended=()=>{chirp.disconnect();envelope.disconnect();};
      audioTimers.push(setTimeout(bird,current==="sunset"?7000:3400+Math.random()*2600));
    };
    audioTimers.push(setTimeout(bird,600));
    const leaves=audioContext.createBiquadFilter();leaves.type="bandpass";leaves.frequency.value=1900;leaves.Q.value=.5;
    const leafGain=audioContext.createGain();leafGain.gain.value=.008;
    wind.connect(leaves);leaves.connect(leafGain);leafGain.connect(master);
  }
  if (current === "night") {
    const insect=audioContext.createOscillator();insect.frequency.value=3200;
    const insectGain=audioContext.createGain();insectGain.gain.value=.0025;
    const pulse=audioContext.createOscillator();pulse.frequency.value=5.5;
    const pulseDepth=audioContext.createGain();pulseDepth.gain.value=.002;
    pulse.connect(pulseDepth);pulseDepth.connect(insectGain.gain);
    insect.connect(insectGain);insectGain.connect(master);insect.start();pulse.start();
    audioNodes.push(insect,pulse);
  }
}

async function toggleSound() {
  if (soundEnabled) {
    soundEnabled = false;
    stopAudio();
    $("soundBtn").textContent = "🔇 Sound Off";
    return;
  }

  const AudioClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioClass) {
    $("soundBtn").textContent = "Audio unavailable";
    return;
  }

  if (!audioContext) {
    audioContext = new AudioClass();
  }

  await audioContext.resume();
  soundEnabled = true;
  $("soundBtn").textContent = "🔊 Sound On";

  const activeScreen = screens.find(id => !$(id).hidden);

  if (activeScreen === "evaluation") return;
  if (activeScreen === "game") {
    sceneVisual();
    return;
  }
  playSceneSound(
    activeScreen === "transfer"
      ? "fog"
      : activeScreen === "ending"
        ? ($("endingHero").classList.contains("night") ? "night" : "dawn")
        : activeScreen === "welcome"
          ? "afternoon"
          : undefined
  );
}

function showWelcome() {
  showScreen("welcome");
  if (soundEnabled) playSceneSound("afternoon");
}

function home() {
  state = newState();
  showWelcome();
}

function init() {
  state = newState();

  document.querySelectorAll(".mode").forEach(button => {
    button.addEventListener("click", () => {
      mode = button.dataset.mode;
      document.querySelectorAll(".mode").forEach(b => {
        b.classList.toggle("selected", b === button);
        b.setAttribute("aria-pressed", String(b === button));
      });
    });
  });

  $("startBtn").addEventListener("click", () => startGame());
  $("reviewMissionBtn").addEventListener("click", () => showMissionBrief(true));
  $("missionBrief").addEventListener("close", () => {
    if (document.body.dataset.screen !== "game" || $("missionBrief").open) return;
    const target = $("currentMission").open ? $("reviewMissionBtn") : $("currentMission").querySelector("summary");
    target.focus({preventScroll:true});
  });
  $("soundBtn").addEventListener("click", toggleSound);
  $("homeBtn").addEventListener("click", requestHome);
  $("endingHomeBtn").addEventListener("click", requestHome);
  $("viewLearningReportBtn").addEventListener("click", () => {
    if (!state.transfer) return;
    refreshEndingReview("report");
    focusLearningHeading("reportTitle");
  });
  $("reviewAnswersBtn").addEventListener("click", () => {
    if ($("assessmentAnswerReview").hidden) return;
    $("assessmentAnswerReview").open = true;
    const summary = $("assessmentAnswerReview").querySelector("summary");
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:"start"});
  });
  let nextMode = "practice";
  function confirmAttempt(chosenMode) {
    nextMode = chosenMode;
    $("newAttemptDialog").showModal();
  }
  $("restartBtn").addEventListener("click", () => confirmAttempt("practice"));
  $("survivalReplayBtn").addEventListener("click", () => {
    if (!$("survivalReplayBtn").hidden) confirmAttempt("survival");
  });
  $("confirmNewAttemptBtn").addEventListener("click", () => {
    $("newAttemptDialog").close();
    document.querySelector('.mode[data-mode="' + nextMode + '"]').click();
    startGame();
  });
  $("researchBtn").addEventListener("click", () => {
    if (completedPreAssessment) {
      $("startBtn").focus({preventScroll:true});
      return;
    }
    state = newState(mode);
    state.standardized = true;
    showQuiz("pre");
  });

  $("showCluesBtn").addEventListener("click", () => {
    if (mode !== "practice" || document.body.dataset.gameStage !== "exploration") return;
    const container = $("hotspots");
    container.classList.toggle("show-labels");
    logEvent("clue_markers_highlighted", {enabled:container.classList.contains("show-labels")});
    $("showCluesBtn").textContent =
      container.classList.contains("show-labels")
        ? "Stop highlighting"
        : "Highlight clues";
  });

  $("clueViewBtn").addEventListener("click", () => {
    const zoomed = $("clueIcon").classList.toggle("is-zoomed");
    $("clueViewBtn").setAttribute("aria-pressed", String(zoomed));
    $("clueViewBtn").textContent = zoomed ? "Zoom out" : "Zoom in";
  });
  $("closeClueBtn").addEventListener("click", () => {
    $("cluePanel").hidden = true;
    document.querySelector(".object-"+lastClueId)?.focus({preventScroll:true});
  });

  $("hintBtn").addEventListener("click", () => {
    if (mode !== "practice" || currentCheckpointComplete()) return;
    state.hints++;
    const hint = practiceCheckpointHint({
      chapter:state.scene + 1, locationId:worldIsActive() ? state.world.currentLocationId : null,
      prepared:state.inventory, backpackAvailable:state.backpackAvailable,
      flashlightOn:state.equipmentState.flashlight.on, daylight:state.resources.daylight, fallback:scenes[state.scene].hint
    });
    logEvent("hint_used", {checkpointId:currentLearningCheckpoint().id, hint});
    $("hintText").textContent = hint;
    $("hintText").hidden = false;
  });

  $("nextBtn").addEventListener("click", showChapterTransition);
  $("retryPlanBtn").addEventListener("click", beginPracticeRetry);
  $("transitionNextBtn").addEventListener("click", nextScene);
  $("submitReasoningBtn").addEventListener("click", submitReasoning);
  $("continueExploringBtn").addEventListener("click", () => respondToNudge("followed"));
  $("planAnywayBtn").addEventListener("click", () => respondToNudge("skipped"));
  $("continuePostBtn").addEventListener("click", () => {
    if (!$("continuePostBtn").hidden && state.assessments.post.status === "not_started") showQuiz("post");
  });
  $("coastalExploreBtn").addEventListener("click", () => {
    $("coastalFieldTitle").focus({preventScroll:true});
    $("coastalFieldTitle").scrollIntoView({block:"nearest"});
  });
  $("coastalBackpackToggle").addEventListener("click", () => {
    const open = $("coastalBackpack").hidden;
    $("coastalBackpack").hidden = !open;
    $("coastalBackpackToggle").setAttribute("aria-expanded", String(open));
    $("coastalBackpackToggle").textContent = open ? "Close Backpack" : "Open Backpack";
  });
  $("finishBtn").addEventListener("click", skipEndingTransfer);
  $("transferReasoning").addEventListener("submit", submitTransfer);

  $("quizSubmitBtn").addEventListener("click", submitQuiz);
  $("quizExitBtn").addEventListener("click", skipQuiz);
  $("exportBtn").addEventListener("click", exportData);
  $("exportCsvBtn").addEventListener("click", exportChapterCsv);
  configureFeedbackSurvey();

  document.querySelectorAll("dialog[open]").forEach(d=>d.close());
  showScreen("welcome");
}

// Original vector objects: the same illustration connects landscape evidence and inventory.
function objectArt(id) {
  const art = {
    knowledge:'<path d="M14 28q29-12 50 8 21-20 50-8v69q-28-11-50 8-22-19-50-8z" fill="#ddc491" stroke="#ac8b53" stroke-width="5"/><path d="M64 39v63M26 47q16-3 26 4m24 0q14-7 25-4" fill="none" stroke="#4b6958" stroke-width="5" stroke-linecap="round"/>',
    resources:'<path d="M21 99h86" stroke="#8fb29a" stroke-width="5" stroke-linecap="round"/><rect x="24" y="60" width="18" height="31" rx="5" fill="#9ab79e"/><rect x="55" y="27" width="18" height="64" rx="5" fill="#f0c778"/><rect x="86" y="44" width="18" height="47" rx="5" fill="#c8d6bd"/>',
    compass:'<circle cx="64" cy="64" r="47" fill="#29473a" stroke="#e3c489" stroke-width="6"/><path d="m85 42-12 33-30 12 12-33z" fill="#efc878"/><circle cx="64" cy="64" r="5" fill="#263f34"/>',
    water:'<path d="M48 23h32v16l14 19v48q0 10-10 10H44q-10 0-10-10V58l14-19z" fill="#a4c7c3" stroke="#35634b" stroke-width="4"/><rect x="46" y="13" width="36" height="15" rx="4" fill="#47705a"/><path d="M42 72h44v26H42z" fill="#e8e9d0"/><path d="M64 76q-10 11 0 16 10-5 0-16" fill="#6c9f9a"/>',
    snack:'<path d="M13 40h102l-7 12 7 13-7 13 7 12H13l7-12-7-13 7-13z" fill="#d9b371" stroke="#805a35" stroke-width="4"/><rect x="33" y="49" width="62" height="32" rx="4" fill="#f1dfaf"/><path d="M46 65h36" stroke="#866144" stroke-width="6" stroke-linecap="round"/>',
    firstAid:'<path d="M47 39v-9h34v9" fill="none" stroke="#555b43" stroke-width="6"/><rect x="16" y="36" width="96" height="71" rx="13" fill="#bd6e56" stroke="#713f35" stroke-width="4"/><path d="M58 52h12v13h13v12H70v13H58V77H45V65h13z" fill="#fff1d5"/>',
    blanket:'<rect x="24" y="32" width="80" height="67" rx="9" fill="#c4c9bb" stroke="#53715d" stroke-width="4"/><path d="m30 45 63 48M48 36l51 39M28 66l40 30" stroke="#e8eadb" stroke-width="5"/><path d="M63 32h17v67H63z" fill="#c79952"/><path d="M65 43h13m-13 40h13" stroke="#f3dfac" stroke-width="3"/>',
    sign:'<path d="M48 18h9v99h-9z" fill="#805538"/><path d="M10 29h82l15 13-15 13H10z" fill="#bd9259" stroke="#67482e" stroke-width="3"/><path d="M22 37h32M22 45h45" stroke="#ede1b4" stroke-width="4"/><path d="m60 66 28-4 15 12-17 12-35-4" fill="#a37b4d" stroke="#67482e" stroke-width="3"/><path d="m55 60-7 13 9 11" fill="none" stroke="#67482e" stroke-width="3"/>',
    phone:'<rect x="32" y="9" width="62" height="108" rx="12" fill="#263e40" stroke="#f4e7be" stroke-width="3"/><rect x="39" y="22" width="48" height="75" rx="3" fill="#dcebe2"/><path d="M53 16h20" stroke="#819b91" stroke-width="3"/><circle cx="63" cy="108" r="4" fill="#8da99c"/><path d="m51 49 24 24m0-24L51 73" stroke="#b16843" stroke-width="4"/><rect x="69" y="28" width="12" height="6" fill="#bb8844"/>',
    tracks:'<g fill="#355541" stroke="#203c2b" stroke-width="2.5"><g transform="translate(7 1) rotate(-22 27 38)"><path d="M26 5C12 5 9 17 10 32l4 19h25l4-19C44 17 40 5 26 5Z"/><rect x="16" y="57" width="21" height="18" rx="5"/></g><g transform="translate(65 43) rotate(-22 27 38)"><path d="M26 5C12 5 9 17 10 32l4 19h25l4-19C44 17 40 5 26 5Z"/><rect x="16" y="57" width="21" height="18" rx="5"/></g></g><g stroke="#f9edcc" stroke-width="4" fill="none"><g transform="translate(7 1) rotate(-22 27 38)"><path d="M16 19h21M15 30h23M18 41h17M21 65h11"/></g><g transform="translate(65 43) rotate(-22 27 38)"><path d="M16 19h21M15 30h23M18 41h17M21 65h11"/></g></g>',
    sky:'<circle cx="64" cy="50" r="23" fill="#edc35d" stroke="#c2933c" stroke-width="3"/><path d="M64 10v9m0 62v9M24 50h-9m89 0h9M36 22l7 7m43 43 7 7m0-57-7 7M43 72l-7 7" stroke="#f4d989" stroke-width="5" stroke-linecap="round"/><path d="M27 103a18 18 0 0 1 17-29 25 25 0 0 1 47 7 14 14 0 0 1 8 27H30" fill="#f7f5df" stroke="#bbcfc9" stroke-width="3"/>',
    map:'<path d="m12 30 33-13 36 13 34-13v86l-34 10-36-13-33 13z" fill="#e3eac8" stroke="#35634b" stroke-width="3"/><path d="M45 17v83m36-70v83" stroke="#b0be8b" stroke-width="3"/><path d="m15 62 23 9 22-21 24 13 29-21" fill="none" stroke="#84b6ba" stroke-width="8"/><path d="m31 95 10-17 28-7 20-21 11-12" fill="none" stroke="#b87943" stroke-width="3" stroke-dasharray="5 4"/><circle cx="89" cy="50" r="6" fill="#b65c43"/>',
    flashlight:'<path d="m37 52 26-23 44 51-26 23z" fill="#426f59" stroke="#214431" stroke-width="3"/><path d="m15 36 24-21 31 17-34 30z" fill="#6c8c72" stroke="#214431" stroke-width="3"/><ellipse cx="27" cy="26" rx="14" ry="9" transform="rotate(-42 27 26)" fill="#f5d981" stroke="#214431" stroke-width="3"/><path d="m67 59 8 9" stroke="#dbbe69" stroke-width="7" stroke-linecap="round"/><path d="m81 94 21-19" stroke="#8ba384" stroke-width="5"/>',
    whistle:'<path d="M25 46h55v28H55a25 25 0 1 1-30-28z" fill="#d8b15e" stroke="#8e662e" stroke-width="4"/><rect x="65" y="45" width="39" height="18" rx="4" fill="#ecd08a" stroke="#8e662e" stroke-width="3"/><circle cx="34" cy="72" r="11" fill="#a98240"/><path d="M100 57c30 16 10 54-24 56-39 2-59-17-64-41" fill="none" stroke="#46725c" stroke-width="4"/>',
    jacket:'<path d="m41 18-19 13L7 70l22 9 7-20v54h57V59l7 20 22-9-15-39-19-13-24 9z" fill="#ca9a53" stroke="#795a35" stroke-width="3"/><path d="m42 18 22 9 23-9-10 24H52z" fill="#e5c28d" stroke="#795a35" stroke-width="3"/><path d="M64 31v82M39 57h19m12 0h18M39 77h19m12 0h18M39 96h19m12 0h18" stroke="#a3733d" stroke-width="3"/><path d="m47 18 17 15 18-15" fill="none" stroke="#6c5a3c" stroke-width="4"/>',
    backpack:'<path d="M43 28v-9c0-16 42-16 42 0v9" fill="none" stroke="#6e603b" stroke-width="7"/><path d="M27 49c-19 3-18 40 0 46m74-46c19 3 18 40 0 46" fill="none" stroke="#526849" stroke-width="10"/><rect x="27" y="23" width="74" height="92" rx="25" fill="#b58a4a" stroke="#655238" stroke-width="4"/><path d="M28 44c0-28 72-28 72 0v15H28z" fill="#d8b777" stroke="#655238" stroke-width="3"/><rect x="41" y="71" width="47" height="33" rx="9" fill="#8f6d40" stroke="#655238" stroke-width="3"/><path d="M50 79h29M48 40v25m33-25v25" stroke="#e7d4a5" stroke-width="5"/><path d="M49 50h7v10h-7m24-10h7v10h-7" fill="#445c47"/>',
    ground:'<path d="m14 92 21-39 24 11 20-28 38 50-17 23H28z" fill="#a3aaa2" stroke="#536756" stroke-width="3"/><path d="m35 53 10 35 34-52 9 44 29 6M45 88l-17 21m17-21 55 21" fill="none" stroke="#c9cec0" stroke-width="3"/>',
    wind:'<path d="M12 40h68c30 0 25-36 5-29M23 61h77c25 0 18 30 0 25M12 80h42c22 0 21 35 0 29" fill="none" stroke="#c5e3e1" stroke-width="8" stroke-linecap="round"/>',
    clearing:'<path d="m37 14-26 42h16L6 88h62L47 56h16z" fill="#4f7756" stroke="#244d3b" stroke-width="3"/><path d="M32 89h11v27H32z" fill="#a67b4d"/><path d="m87 29-23 40h13l-19 31h59L98 69h13z" fill="#78916b" stroke="#365841" stroke-width="3"/><path d="M82 101h10v17H82z" fill="#a67b4d"/>'
  };
  return '<svg viewBox="0 0 128 128" aria-hidden="true" focusable="false">'+(art[id==='supplies'?'backpack':id] || art.backpack)+'</svg>';
}
function scenePerformance() {
  return state.decisions.map(d=>{
    const event=state.events.find(e=>(['decision','preparation_committed','night_plan_committed'].includes(e.type)) && e.sceneIndex===d.scene-1);
    const retries = state.practiceRetries.filter(retry => retry.chapter === d.scene);
    const hints=state.events.filter(e=>e.type==='hint_used' && e.sceneIndex===d.scene-1 && (!event || e.sequence<event.sequence)).length;
    return {scene:d.scene,title:scenes[d.scene-1].title,kind:d.kind,preparation:d.preparation,nightPlan:d.nightPlan,firstChoice:d.firstChoice ?? d.choice,firstChoiceLabel:d.label,firstChoiceCorrect:d.firstChoiceCorrect,finalChoice:d.choice,finalChoiceLabel:d.label,finalChoiceCorrect:d.safe,learnerReasoning:d.learnerReasoning,discoveredClues:[...d.cluesBeforeDecision],uniqueCluesExplored:d.cluesBeforeDecision.length,
      attempts:1+retries.length,retries:retries.length,practiceRetries:retries,firstSubmission:d.firstSubmission,hintsUsed:hints,
      completed:state.chapterCompletions.some(record=>record.chapter===d.scene),
      resourcesBefore:{...d.resourcesBefore},resourcesAfter:{...d.resourcesAfter},
      independentCompletion:d.safe && hints===0,scaffoldedCompletion:d.safe && hints>0,
      completionAfterRetry:retries.some(retry => retry.correct === true),retryApplicable:state.mode === "practice",saferOutcomeReached:d.safe,
      status:d.kind === 'preparation' ? 'preparation_completed' : d.kind === 'night_plan' ? 'night_plan_reviewed' : d.safe ? (hints ? 'scaffolded_completion':'independent_completion'):'safer_outcome_not_reached',
      finalOutcome:d.consequence || scenes[d.scene-1].choices[d.choice].result,consequences:d.equipmentConsequences || []};
  });
}
function buildPreparationSummary() {
  if (!state.preparation) return null;
  return {
    ...state.preparation,
    chapterThreeUses:state.equipmentUses.filter(use => use.scene === 3).map(({item, action, source, priority, retrievalMinutes}) =>
      ({item, action, source, priority, retrievalMinutes:retrievalMinutes ?? 0}))
  };
}

function buildAnalytics(asOf) {
  const events=state.events;
  const unique=(type,key)=>[...new Set(events.filter(e=>e.type===type).map(key))];
  const performance=scenePerformance();
  const {pre, post} = state.assessments;
  const assessment = {
    preScore:pre.score, postScore:post.score, preStatus:pre.status, postStatus:post.status,
    scoreChange:pre.status === "completed" && post.status === "completed" ? post.score - pre.score : null,
    questionCount:assessmentPairs.length,
    learningGainPP:pre.status === "completed" && post.status === "completed"
      ? 100 * (post.score - pre.score) / assessmentPairs.length : null,
    objectives:Object.entries(assessmentObjectives).map(([id, name]) => ({
      id, name,
      pre:assessmentObjectiveScore(pre, id),
      post:assessmentObjectiveScore(post, id)
    }))
  };
  const transferStatus = state.transfer ? "completed" : state.transferSkipped ? "skipped" : "not_started";
  return {sessionStatus:state.finishedAt ? "completed" : "in_progress",
    sessionDurationMs:sessionDurationMs(asOf), chaptersCompleted:state.chapterCompletions.length,
    evaluation:summarizeEvaluation({assessment, performance, transfer:state.transfer, transferStatus}),
    saferDecisions:state.decisions.filter(d=>d.safe).length,
    firstChoice:{correct:performance.filter(d=>d.firstChoiceCorrect).length,total:performance.filter(row => row.kind === 'strategy').length,denominator:'committed strategy decision (Chapter 1)',rubric:'Existing safer-choice rubric; not an independent assessment'},
    worldExploration: summarizeWorldExploration(state.world),
    learningCheckpoints: learningCheckpoints.map(checkpoint => ({
      id:checkpoint.id, objective:checkpoint.objective,
      encounters:state.learningEncounters.filter(event => event.checkpointId === checkpoint.id).length,
      completed:state.decisions.some(decision => decision.learningCheckpoint.id === checkpoint.id)
    })),
    simulatedMinutes: state.simulation.elapsedMinutes,
    uniqueCluesByChapter:scenes.map((_, index) => ({
      chapter: index + 1,
      uniqueCluesExplored: (state.explored[index] || []).length
    })),
    explorationReminders:{
      shown:state.explorationReminders.length,
      followed:state.explorationReminders.filter(r=>r.response==="followed").length,
      skipped:state.explorationReminders.filter(r=>r.response==="skipped").length
    },
    hintsRequested:events.filter(e=>e.type==='hint_used').length,
    explorationAssistanceUses:events.filter(e=>e.type==="clue_markers_highlighted" && e.enabled).length,
    cluesExplored:unique('clue_discovered',e=>e.sceneIndex+':'+e.clue).length,totalClues:scenes.reduce((n,s)=>n+s.clues.length,0),
    backpackItemsExplored:unique('equipment_inspected',e=>e.item),
    equipmentInspectionCount:state.equipmentInspections.length,
    fieldObservationCount:Object.values(state.world.observations).reduce((total, list) => total + list.length, 0),
    equipmentPreparedEver:unique('equipment_prepared',e=>e.item),equipmentRetained:[...state.inventory],
    equipmentUsed:unique('equipment_used',e=>e.item),equipmentUseActions:events.filter(e=>e.type==='equipment_used').length,
    finalResources:{...state.resources},transfer:state.transfer?{...state.transfer}:null,
    transferStatus, assessment,
    retryAttempts:performance.reduce((count, row)=>count+row.retries,0),
    independentChapters:performance.filter(d=>d.independentCompletion).length,scaffoldedChapters:performance.filter(d=>d.scaffoldedCompletion).length,
    retriesAllowed:state.mode === "practice"};
}
function reportElement(tag,cls,text) {
  const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
}
function assessmentObjectiveScore(assessment, id) {
  if (assessment.status !== "completed") return null;
  const items = assessment.responses.filter(item => item.objectiveId === id);
  return items.length ? {correct:items.filter(item => item.correct).length, total:items.length} : null;
}

const assessmentExplanations = {
  verify_route: "Agreement between a recognizable landmark and reliable route information gives you a basis to verify where the trail goes. Appearance and footprints leave the route uncertain.",
  weigh_visibility_risk: "When visibility drops on unfamiliar terrain, it is harder to see hazards and keep your bearings.",
  prioritize_warmth: "An insulating layer addresses heat loss directly. Navigation and signaling tools serve different purposes.",
  conserve_signaling_effort: "Brief whistle signals reduce the need for repeated shouting, and pauses give you a chance to listen.",
  reassess_after_change: "When dust or mist obscures a route, pause somewhere safe and verify a known landmark or marker against your map before moving."
};

function renderAssessmentAnswerReview() {
  const container = $("assessmentAnswerItems");
  container.replaceChildren();
  $("assessmentAnswerReview").open = false;
  for (const stage of ["pre", "post"]) {
    container.append(reportElement("h3", "", stage === "pre" ? "Pre-test" : "Post-test"));
    const responses = state.assessments[stage].responses;
    if (!responses.length) {
      container.append(reportElement("p", "", "Not completed. No answers were recorded."));
      continue;
    }
    const items = assessmentQuestions(stage);
    for (const response of responses) {
      const item = items.find(question => question.itemId === response.itemId);
      if (!item) continue;
      const card = reportElement("article", "expedition-card learning-answer");
      card.append(reportElement("h4", "", item.q),
        reportElement("p", "", "Your answer · " + response.answerLabel),
        reportElement("p", "", "Expected answer · " + item.a[item.correct]),
        reportElement("p", "", assessmentExplanations[item.id]));
      container.append(card);
    }
  }
  const coastal = state.transfer;
  if (!coastal) return;
  container.append(reportElement("h3", "", "Coastal Transfer Challenge"));
  const {risks, decisions, observations, inventory, keyedRisks, keyedDecision, keyedEvidence, keyedGear} = coastalScenario;
  const rows = [
    ["Which two immediate risks did you identify?", coastal.risks, keyedRisks, risks,
      "Fog obscures the route, and the rising tide can cut off the narrowing beach."],
    ["What was your first move?", [coastal.decision], [keyedDecision], decisions,
      "A known marker and the map offer a way to verify the upper trail before entering unmarked terrain."],
    ["Which observations supported your decision?", coastal.evidence, keyedEvidence, observations,
      "The fog, shrinking beach, and last visible trail marker bear on route safety. Any two count under the rubric."],
    ["Which two items did you prioritize?", coastal.equipment, keyedGear, inventory,
      "The paper map supports orientation. The shell addresses wind exposure."]
  ];
  const optionNames = (ids, options) => ids
    .map(id => options.find(option => option.id === id))
    .filter(Boolean)
    .map(option => option.label ?? option.name).join(" · ");
  for (const [question, selected, expected, options, explanation] of rows) {
    const response = optionNames(selected, options);
    if (!response) continue;
    const card = reportElement("article", "expedition-card learning-answer");
    card.append(reportElement("h4", "", question),
      reportElement("p", "", "Your answer · " + response),
      reportElement("p", "", "Expected · " + optionNames(expected, options)),
      reportElement("p", "", explanation));
    container.append(card);
  }
}

function survivalOutcomeSummary() {
  if (state.chapterCompletions.length < scenes.length) return {label:"In progress", critical:false, thoughtful:false};
  const critical = state.resources.energy <= 20 || state.resources.warmth <= 20;
  const thoughtful = !critical && state.decisions.some(decision => decision.kind === "strategy" && decision.safe) &&
    Boolean(state.nightPlan && Object.values(state.nightPlan.suitability).every(review => review.fit !== "reconsider"));
  return {label:critical ? "A Difficult Night" : thoughtful ? "A Thoughtful Journey" : "A Risky Journey", critical, thoughtful};
}

function buildLearningDashboard(analytics) {
  const {knowledge, reasoning, application, transfer} = analytics.evaluation;
  const staged = state.preparation?.priorities ?? null;
  return {
    learning: {
      preTest:{status:knowledge.preStatus, correct:knowledge.preScore, total:knowledge.questionCount},
      postTest:{status:knowledge.postStatus, correct:knowledge.postScore, total:knowledge.questionCount},
      learningGainPercentagePoints:knowledge.learningGainPP,
      transfer,
      firstChoice:{correct:application.saferDecisions, total:application.committedDecisions},
      evidence:{
        matched:reasoning.matchedFactors, assessed:reasoning.assessedFactors, netPoints:reasoning.netPoints,
        accuracyPercent:reasoning.assessedFactors ? Math.round(100 * reasoning.matchedFactors / reasoning.assessedFactors) : null
      },
      resourcePrioritization:staged === null ? null : staged.map(({item, priority}) => ({item, priority, name:backpackCatalog[item].name})),
      objectives:knowledge.objectives
    },
    gameplay: {
      mode:state.mode,
      status:analytics.sessionStatus,
      durationMs:analytics.sessionDurationMs,
      chaptersCompleted:analytics.chaptersCompleted,
      cluesExplored:analytics.cluesExplored,
      totalClues:analytics.totalClues,
      fieldObservations:analytics.fieldObservationCount,
      equipmentInspections:analytics.equipmentInspectionCount,
      equipmentUses:analytics.equipmentUseActions,
      hints:analytics.hintsRequested,
      retries:analytics.retryAttempts,
      survivalOutcome:survivalOutcomeSummary().label,
      finalResources:analytics.finalResources
    }
  };
}

function renderLearningReport() {
  const {learning, gameplay} = buildLearningDashboard(buildAnalytics());
  const root = $("reportOverview");
  root.replaceChildren();
  const section = title => {
    const group = reportElement("section", "learning-report-group");
    group.append(reportElement("h3", "", title));
    root.append(group);
    return group;
  };
  const metric = (group, label, value) => {
    const row = reportElement("div", "learning-metric");
    row.append(reportElement("span", "", label), reportElement("strong", /^[-+]?\d+(?:\.\d+)?(?:[/ ]|$)/.test(value) && value.length <= 24 ? "learning-number" : "", value));
    group.append(row);
  };
  const assessmentValue = record => record.status === "completed" ? record.correct + "/" + record.total +
    " (" + Math.round(100 * record.correct / record.total) + "%)" : "Not completed";
  const transfer = learning.transfer;
  const didTransfer = transfer.status === "completed";
  const overview = section("Learning Overview");
  metric(overview, "Pre-test", assessmentValue(learning.preTest));
  metric(overview, "Post-test", assessmentValue(learning.postTest));
  metric(overview, "Learning gain", learning.learningGainPercentagePoints === null ? "Not available" :
    signed(learning.learningGainPercentagePoints) + " percentage points");
  metric(overview, "Independent Coastal transfer", didTransfer ? transfer.total + "/100" : "Not completed");
  overview.append(reportElement("p", "learning-note", learning.learningGainPercentagePoints === null
    ? "Both knowledge tests are required to report a score change."
    : "Score change compares the two knowledge tests in this session."));

  const objectives = section("Learning Objectives");
  for (const objective of learning.objectives) {
    const row = reportElement("article", "learning-objective-row");
    row.append(reportElement("h4", "", objective.name));
    if (objective.id === "LO4") row.append(reportElement("p", "learning-note",
      "Knowledge-transfer questions on the two tests. The independent Coastal task is reported below."));
    const pair = reportElement("div", "learning-objective-pair");
    pair.append(learningScoreRow("Pre-test", objective.pre?.correct ?? null, objective.pre?.total),
      learningScoreRow("Post-test", objective.post?.correct ?? null, objective.post?.total));
    row.append(pair);
    objectives.append(row);
  }

  const transferSection = section("Transfer Performance");
  if (didTransfer) {
    for (const [id, label] of Object.entries(coastalLabels)) metric(transferSection, label, transfer.scores[id] + "/25");
  } else transferSection.append(reportElement("p", "", "Not completed. No independent transfer score was recorded."));

  const survival = section("Simulated Survival Performance");
  const resources = reportElement("div", "learning-resources");
  for (const [key, label, unit] of [["energy", "Energy", "/100"], ["daylight", "Daylight", " min"], ["warmth", "Warmth", "/100"]]) {
    const card = reportElement("article", "expedition-card learning-insight");
    card.append(reportElement("h4", "", label), reportElement("strong", "learning-number", gameplay.finalResources[key] + unit));
    resources.append(card);
  }
  survival.append(resources);
  metric(survival, "Chapter completion", gameplay.chaptersCompleted + "/" + scenes.length);
  metric(survival, "Journey outcome", gameplay.survivalOutcome);

  const personalized = section("Personalized Learning");
  const strengths = [];
  if (didTransfer && transfer.scores.riskIdentification > 0)
    strengths.push("You identified " + transfer.scores.riskIdentification / 12.5 + " of 2 scored coastal risks.");
  if (didTransfer && transfer.scores.evidenceReasoning > 0)
    strengths.push("You recognized " + transfer.scores.evidenceReasoning / 12.5 + " of 2 relevant coastal observations.");
  if (learning.firstChoice.correct) strengths.push("Your first Yosemite route decision matched the Chapter 1 rubric.");
  if (learning.postTest.status === "completed" && learning.postTest.correct && !strengths.length)
    strengths.push("You answered " + learning.postTest.correct + " of " + learning.postTest.total + " post-test questions correctly.");
  const evidenceActionGap = didTransfer && transfer.scores.evidenceReasoning === 25 && transfer.scores.decisionAccuracy === 0;
  const missedPost = state.assessments.post.responses.find(response => !response.correct);
  const improvement = evidenceActionGap ? "You recognized two relevant coastal observations, but your first move did not address the risk they showed."
    : didTransfer && transfer.scores.decisionAccuracy === 0 ? "Revisit which immediate coastal risk your first move needed to address."
      : didTransfer && transfer.scores.equipmentPrioritization < 25 ? "Practice matching a tool to a specific coastal condition, such as route uncertainty or wind."
        : missedPost ? "Revisit " + assessmentObjectives[missedPost.objectiveId].toLowerCase() + " using the question you missed."
          : !didTransfer ? "An independent Coastal attempt would provide evidence about applying your decisions in a different setting."
            : "Try comparing two plausible actions when a new observation changes the situation.";
  const next = evidenceActionGap || (didTransfer && !transfer.scores.decisionAccuracy)
    ? "Name one observation, state the risk it shows, and explain how your next action would reduce that risk."
    : didTransfer && transfer.scores.equipmentPrioritization < 25
      ? "For each item you would carry, name the immediate problem it addresses and one limitation."
      : "Before committing, name one observation that would change your plan and what you would do in response.";
  const cards = reportElement("div", "learning-insight-grid");
  for (const [title, text] of [
    ["Demonstrated strengths", strengths.join(" ") || "There are too few scored responses in this session to identify a strength."],
    ["Area for improvement", improvement],
    ["Try this next time", next]
  ]) {
    const card = reportElement("article", "expedition-card learning-insight");
    card.append(reportElement("h4", "", title), reportElement("p", "", text));
    cards.append(card);
  }
  personalized.append(cards);
  metric(personalized, "First-choice strategy · Chapter 1", learning.firstChoice.total ?
    learning.firstChoice.correct + "/" + learning.firstChoice.total : "Not available");
  metric(personalized, "Yosemite evidence relevance", learning.evidence.assessed
    ? learning.evidence.matched + "/" + learning.evidence.assessed + " relevant · " + signed(learning.evidence.netPoints) + " net points"
    : "Not assessed");

  const activity = section("Exploration and Equipment Activity");
  metric(activity, "Environmental exploration", gameplay.cluesExplored + "/" + gameplay.totalClues + " clues · " + gameplay.fieldObservations + " field observations");
  metric(activity, "Equipment activity", gameplay.equipmentInspections + " inspections · " + gameplay.equipmentUses + " uses");
  if (learning.resourcePrioritization) metric(activity, "Chapter 2 priorities", learning.resourcePrioritization.map(item => item.name).join(" → ") || "No items staged");
  if (gameplay.mode === "practice") metric(activity, "Practice support", gameplay.hints + " hints · " + gameplay.retries + " retries");
  activity.append(reportElement("p", "learning-note", "These counts describe what you did during the session."));
  const seconds = Math.floor(gameplay.durationMs / 1000);
  $("reportSession").textContent = (gameplay.mode === "practice" ? "Practice Mode" : "Survival Mode") +
    " · " + Math.floor(seconds / 60) + " min " + seconds % 60 + " sec";
}

function renderAdventureEnding() {
  const {label, critical, thoughtful} = survivalOutcomeSummary();
  $('endingTitle').textContent = label;
  const first = state.decisions.find(decision => decision.kind === "strategy");
  const last = state.decisions.at(-1);
  const priorities = state.preparation?.priorities ?? [];
  const usedAtNight = new Set(state.equipmentUses.filter(use => use.scene === 3).map(use => use.item));
  const preparedAndUsed = priorities.filter(entry => usedAtNight.has(entry.item));
  const nameOf = id => backpackCatalog[id]?.name ?? id;
  $('endingDescription').textContent = first && last
    ? "Your journey began with “" + first.label + ".” You finished at " + (currentWorldLocation()?.name ?? "the last checkpoint") +
      " at " + simulatedTime(state.simulation.elapsedMinutes) + "."
    : "Your expedition recap reflects the chapters you completed.";
  document.body.dataset.journeyTone = thoughtful ? "quiet" : "difficult";
  const route = $("journeyRoute");
  route.replaceChildren();
  for (const decision of state.decisions) {
    const visits = state.world.navigationHistory.filter(visit => visit.chapter === decision.scene);
    const place = locationsById.get(decision.locationId ?? visits.at(-1)?.to ?? wildernessWorld.starts[decision.scene - 1]);
    const item = reportElement("li", "journey-route-step expedition-card");
    const photo = document.createElement("img");
    photo.src = place.asset;
    photo.alt = "";
    const copy = reportElement("div", "expedition-chapter-copy");
    const path = visits.map(visit => locationsById.get(visit.to)?.name).filter(Boolean);
    copy.append(reportElement("p", "expedition-label", "Chapter " + decision.scene + " · " + place.name),
      reportElement("h4", "", decision.scenario),
      reportElement("p", "expedition-choice", decision.nightPlan ? decision.nightPlan.labels.join(" · ") : decision.label),
      reportElement("p", "", decision.consequence));
    if (path.length > 1) copy.append(reportElement("p", "expedition-label", path.slice(0, 4).join(" → ") +
      (path.length > 4 ? " · +" + (path.length - 4) + " stops" : "")));
    item.append(photo, copy);
    route.append(item);
  }
  const equipmentNotes = [
    priorities.length ? "Quick access · " + priorities.map(entry => nameOf(entry.item)).join(" → ")
      : state.backpackAvailable ? "No items staged for quick access." : "The backpack was left behind.",
    preparedAndUsed.length ? "Prepared and used in Chapter 3 · " + preparedAndUsed.map(entry => nameOf(entry.item)).join(" · ")
      : usedAtNight.size ? "Used in Chapter 3 · " + [...usedAtNight].map(nameOf).join(" · ")
        : "No equipment use was recorded in Chapter 3."
  ];
  const conditions = state.equipmentState;
  if (state.equipmentUses.some(use => use.item === "flashlight"))
    equipmentNotes.push("Flashlight battery finished at " + conditions.flashlight.battery + "%.");
  if (conditions.jacket.equipped) equipmentNotes.push("The jacket was equipped at the end of the journey.");
  if (conditions.blanket.deployed) equipmentNotes.push("The emergency blanket was deployed.");
  if (conditions.water.remainingMl < initialEquipment().water.remainingMl)
    equipmentNotes.push("Water remaining · " + conditions.water.remainingMl + " mL.");
  for (const consequence of new Set(state.decisions.flatMap(decision => decision.equipmentConsequences)))
    equipmentNotes.push(consequence);
  $("journeyEquipment").replaceChildren(...equipmentNotes.map(note => reportElement("li", "", note)));
  $("journeyReflection").textContent = critical && last
    ? "You finished with " + state.resources.energy + " energy and " + state.resources.warmth + " warmth. Looking back at “" +
      (last.nightPlan?.labels.join(" · ") ?? last.label) + ",” what would you change earlier to keep more options open?"
    : preparedAndUsed.length
      ? "You put " + preparedAndUsed.map(entry => nameOf(entry.item)).join(" and ") +
        " within reach and used it during the final chapter. Which observation made that preparation useful?"
      : first ? "Your first response was “" + first.label + ".” Which observation would you verify before making that choice again?"
        : "Which observation would you look for first on another hike?";

  $('endingProgress').replaceChildren();
  ['Lost', 'Prepare', 'Night'].forEach((label, index) => {
    const complete = state.decisions.some(d => d.scene === index + 1);
    const item = reportElement('li', complete ? 'complete' : '');
    item.setAttribute('aria-label', label + (complete ? ': chapter completed' : ': not completed'));
    item.append(reportElement('span', 'progress-check', complete ? '✓' : String(index + 1)), reportElement('span', 'progress-label', label));
    $('endingProgress').append(item);
  });
  $('endingStatus').replaceChildren();
  [['energy', '⚡ Energy', 100], ['daylight', '☀ Daylight', 90], ['warmth', '♨ Warmth', 100]].forEach(([key, label, max]) => {
    const value = state.resources[key];
    const pill = reportElement('div', 'ending-resource');
    const meter = reportElement('span', 'ending-meter');
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', label.replace(/^[^ ]+ /, ''));
    meter.setAttribute('aria-valuenow', String(value));
    meter.setAttribute('aria-valuemin', '0');
    meter.setAttribute('aria-valuemax', String(max));
    const fill = reportElement('span', 'ending-meter-fill');
    fill.style.width = clamp(value, max) / max * 100 + '%';
    if (value / max < .25) fill.classList.add('low');
    meter.append(fill);
    pill.append(reportElement('span', 'ending-resource-label', label), meter, reportElement('strong', '', value + (key === 'daylight' ? ' min' : '')));
    $('endingStatus').append(pill);
  });

  $('learningReview').replaceChildren();
  state.decisions.forEach(d => {
    const kind = d.kind === "preparation" ? "Preparation" : d.kind === "night_plan" ? "Contextual plan" : d.safe ? "Safer decision" : "Riskier decision";
    const card = reportElement('details', 'journey-decision ' + (d.safe === false ? 'riskier' : 'safer'));
    const heading = reportElement('h3', '', d.label);
    const icon = reportElement('span', 'decision-mark', d.safe === false ? '!' : '✓');
    icon.setAttribute('aria-label', kind);
    heading.prepend(icon);
    const summary = reportElement('summary', 'journey-summary');
    summary.append(reportElement('span', 'journey-chapter', 'Chapter ' + d.scene + ' · ' + scenes[d.scene - 1].title), heading,
      reportElement('span', 'decision-outcome', kind),
      reportElement('span', 'decision-expand', 'What happened & next time'));
    card.append(summary);
    const detailBody = reportElement('div', 'journey-details');
    const happened = reportElement('div', 'ending-feedback-block');
    const consequence = reportElement('p', 'decision-consequence');
    consequence.append(reportElement('strong', '', 'What happened: '), document.createTextNode((d.consequence || scenes[d.scene - 1].choices[d.choice].result) + (d.equipmentConsequences.length ? ' ' + d.equipmentConsequences.join(' ') : '')));
    happened.append(consequence);
    const why = reportElement('p', 'decision-why');
    why.append(reportElement('strong', '', 'Why it mattered: '), document.createTextNode(d.reasoning || scenes[d.scene - 1].choices[d.choice].why));
    detailBody.append(happened, why);
    if (d.nightPlan) detailBody.append(reportElement("p", "", d.nightPlan.labels.join(" · ")));
    const takeaway = reportElement('p', 'practical-takeaway', 'Next time: ' + nextTimeAdvice(d.scene - 1, d.choice));
    const reason = d.learnerReasoning;
    const influences = reason.evidenceRelevance.selections.map(card => card.title);
    detailBody.append(
      reportElement("p", "", "Evidence selected: " + influences.join(" · ")),
      reportElement("p", "", evidenceRelevanceSummary(reason.evidenceRelevance))
    );
    detailBody.append(reportElement("p", "", d.reasoningFeedback), takeaway);
    card.append(detailBody);
    $('learningReview').append(card);
  });
}

function nextTimeAdvice(sceneIndex, choice) {
  const advice = [
    ['Verify tracks against reliable landmarks before committing to a route.', 'Keep pausing to check reliable evidence before moving.', 'Assess the terrain and your location before choosing a direction.'],
    null,
    null
  ];
  if (sceneIndex === 2) return "Recheck shelter, visibility, and energy before moving. Compare one conservative alternative with the plan you chose.";
  return sceneIndex === 1 ? "Stage the tool you expect to reach for first, then consider what staying unstaged will cost." : advice[sceneIndex][choice];
}

// Relevance means a factor bears on the chosen plan, including plans that are risky.
const evidenceRubric = [
  [
    ["clue:1:tracks", "clue:1:sign", "clue:1:sky", "field:ridge-slope", "resources"],
    ["clue:1:sign", "clue:1:phone", "clue:1:tracks", "clue:1:sky", "field:ridge-slope", "field:valley-landmark", "resources", "equipment"],
    ["clue:1:sign", "clue:1:tracks", "clue:1:sky", "field:ridge-slope", "resources"]
  ],
  null,
  null
];

function gearEvidenceMatches(sceneIndex, item) {
  if (sceneIndex === 0) return ["phone", "map", "compass", "flashlight"].includes(item);
  if (sceneIndex === 1) {
    return state.inventory.includes(item) || item === "flashlight" || item === "jacket" || item === "whistle";
  }
  if (["map", "compass", "flashlight"].includes(item)) return state.nightPlanDraft.location.startsWith("move:");
  if (item === "whistle" || item === "phone") return true;
  return ["jacket", "blanket", "water"].includes(item);
}

function evaluateEvidence(sceneIndex, choiceIndex, cards) {
  const relevant = sceneIndex === 1 ? [
    "clue:1:phone", "clue:1:sign", "clue:1:sky", "clue:2:map", "clue:2:flashlight", "clue:2:jacket",
    "clue:2:whistle", "field:rest-conditions", "field:viewpoint-light", "field:preparation-terrain", "equipment", "resources"
  ] : sceneIndex === 2 ? [
    "clue:3:ground", "clue:3:wind", "clue:3:clearing", "clue:3:supplies", "clue:1:sky", "clue:1:phone",
    "clue:2:flashlight", "clue:2:jacket", "clue:2:whistle", "field:night-trail-visibility", "field:night-windbreak",
    "equipment", "resources", ...(state.nightPlanDraft.location.startsWith("move:") ? ["clue:2:map", "clue:1:sign"] : [])
  ] : evidenceRubric[sceneIndex][choiceIndex];
  const selections = cards.map(({id, title, description}) => ({
    id, title, description,
    relevance: id === "guessed" || id === "priorKnowledge" ? "unscored" : (relevant.includes(id) || (id.startsWith("gear:") && gearEvidenceMatches(sceneIndex, id.slice(5)))) ? "matched" : "not_matched"
  }));
  return {
    rubricVersion:"yosemite_evidence_v2",
    netPoints: selections.reduce((points, card) => points + (card.relevance === "matched" ? 1 : card.relevance === "not_matched" ? -1 : 0), 0),
    matched:selections.filter(card => card.relevance === "matched").length,
    assessed:selections.filter(card => card.relevance !== "unscored").length,
    selections
  };
}

function evidenceRelevanceSummary(relevance) {
  if (!relevance.assessed) return "Evidence relevance · No scenario evidence selected for comparison.";
  return "Evidence relevance · " + relevance.matched + " of " + relevance.assessed +
    " relevant · " + signed(relevance.netPoints) + " net points (+1 relevant, −1 irrelevant).";
}

function decisionReasoningFeedback(sceneIndex, choiceIndex, response) {
  // Each entry connects a choice to an observation the learner could have selected.
  const connections = [
    [
      [[1, "tracks"], "You marked Footprints. They show that someone passed through, but they leave the route and destination uncertain."],
      [[1, "sign", "phone", "sky", "tracks"], "You marked a clue from the forest. Identify what it confirmed and what you still needed to verify before moving."],
      [[1, "sign", "sky", "tracks"], "You marked a forest clue. Consider what evidence would actually connect the downhill route to a road before spending daylight on it."]
    ],
    null,
    null
  ];
  if (response.evidenceRelevance.assessed && !response.evidenceRelevance.matched) {
    return learningCheckpoints[sceneIndex].reflection;
  }
  const [clues, message] = connections[sceneIndex][choiceIndex];
  const [chapter, ...ids] = clues;
  const factors = response.selectedFactors;
  if (factors.includes("guessed") && factors.length === 1 && !response.selectedEvidence.length) {
    return "When you’re unsure, name one thing you can verify and consider how it could change your plan.";
  }
  if (response.selectedEvidence.some(clue => clue.chapter === chapter && ids.includes(clue.clueId))) return message;
  if (factors.includes("equipment")) {
    return [
      "You marked equipment. Consider what a tool could verify about the route and what uncertainty would remain.",
      "You marked equipment. Name a tool you would keep and the specific problem it would help you handle.",
      "You marked equipment. Check what gear is still accessible and how it affects your options after dark."
    ][sceneIndex];
  }
  if (factors.includes("resources")) {
    return [
      "You marked survival resources. Compare the daylight and energy this plan uses with what it could establish about your route.",
      "You marked survival resources. Consider how much time the plan leaves to prepare for cold and darkness.",
      "You marked survival resources. At zero daylight, compare the energy and warmth this plan spends with what it offers in return."
    ][sceneIndex];
  }
  if (response.selectedEvidence.length) return "You marked a clue. Explain how it supports this particular plan and what it leaves uncertain.";
  return "You marked previous knowledge. Name the rule you used and check whether the conditions here support applying it.";
}

function setGameStage(stage) {
  document.body.dataset.gameStage = stage;
  if (stage === "feedback") updateFeedbackClearance();
  if (stage === "exploration" || stage === "feedback") updateMissionProgress();
  // Inactive exploration controls must not remain keyboard targets behind a focused view.
  for (const selector of ['#lookViewport', '#gameDock', '.scene-bottom']) {
    document.querySelector(selector).inert = stage !== 'exploration';
  }
  if (stage !== 'exploration') {
    $("evidenceJournal").open = false;
    $("worldMap").open = false;
    $('inventoryPanel').hidden = true;
    $('cluePanel').hidden = true;
  }
}

function updateConsequenceContext(before, after) {
  const rows = [];
  const change = (label, from, to) => {
    if (from !== to) rows.push(label + ": " + from + " → " + to);
  };
  change("Light", before.environment.light, after.environment.light);
  change("Visibility", before.environment.visibility, after.environment.visibility);
  change("Exposure", before.environment.wind, after.environment.wind);
  change("Temperature", before.environment.temperatureC + " °C", after.environment.temperatureC + " °C");
  const first = before.equipment.conditions;
  const last = after.equipment.conditions;
  change("Flashlight battery", first.flashlight.battery + "%", last.flashlight.battery + "%");
  if (first.flashlight.on !== last.flashlight.on) rows.push(last.flashlight.on ? "Flashlight switched on" : "Flashlight switched off");
  change("Phone battery", first.phone.battery + "%", last.phone.battery + "%");
  change("Water", first.water.remainingMl + " mL", last.water.remainingMl + " mL");
  if (last.blanket.deployed) rows.push("Emergency blanket · Deployed");
  if (last.jacket.equipped) rows.push("Jacket · Equipped");
  $("impactContext").replaceChildren(...rows.map(text => reportElement("li", "", text)));
  $("impactDetails").hidden = rows.length === 0;
  $("impactDetails").open = false;
}

function presentDecisionFeedback() {
  setGameStage('feedback');
  $('feedbackBody').scrollTop = 0;
  const decision = state.decisions.at(-1);
  const relevance = decision.learnerReasoning.evidenceRelevance;
  const factors = relevance.selections.map(selection => selection.title).join(" · ");
  $('evidenceFeedback').textContent = factors ? "You selected " + factors + "." : "";
  $('evidenceFeedback').hidden = !factors;
  $('reasoningFeedback').textContent = decision.reasoningFeedback;
  $('feedbackTakeaway').textContent = nextTimeAdvice(state.scene, state.selectedChoices[state.scene]);
  $("retryPlanBtn").hidden = state.mode !== "practice";
  $('feedbackBody').focus({preventScroll: true});
}

function showChapterTransition() {
  if (!currentCheckpointComplete()) return;
  setGameStage('transition');
  $('feedbackPanel').hidden = true;
  $('chapterTransition').hidden = false;
  $('transitionTitle').textContent = scenes[state.scene].title;
  $('transitionSummary').textContent = currentLearningCheckpoint().objective + " · " + currentLearningCheckpoint().reflection;
  $('transitionProgress').replaceChildren();
  ['Lost', 'Prepare', 'Night'].forEach((label, i) => {
    const item = reportElement('li', i <= state.scene ? 'complete' : '');
    item.append(reportElement('span', '', i <= state.scene ? '✓' : String(i + 1)), document.createTextNode(label));
    $('transitionProgress').append(item);
  });
  $('transitionNext').textContent = state.scene === 1
    ? "Up next · " + scenes[2].title + " · " +
      (state.resources.daylight > 0 ? state.resources.daylight + " min daylight remaining." : "Night has fallen.")
    : state.scene === 0 ? 'Up next · ' + scenes[1].title : 'Your adventure review is ready.';
  $('transitionNextBtn').textContent = state.scene < 2 ? 'Continue to Next Chapter →' : 'View Adventure Summary →';
  $('transitionTitle').focus({preventScroll: true});
}

function requestHome() {
  if (state.decisions.length || state.events.length || document.body.dataset.screen === "evaluation") $("homeDialog").showModal();
  else home();
}
function openDecision(focusTarget = $("closeDecisionBtn")) {
  $("decisionChapter").textContent = practiceRetry ? "Practice retry · Journey resources stay unchanged" : "Chapter " + (state.scene + 1) + " · " + currentLearningCheckpoint().objective;
  $("explorationNudge").hidden = true;
  setGameStage("decision");
  noteLearningEncounter("checkpoint_opened", currentLearningCheckpoint().id);
  const environment = survivalEnvironment();
  const location = worldIsActive() ? locationsById.get(state.world.currentLocationId)?.name : null;
  $("decisionLearningFocus").textContent = (location ? location + " · " : environment.light + " · ") + currentLearningCheckpoint().focus;
  $("decisionPanel").hidden = false;
  renderPlanEvidence();
  updatePlanActions();
  if (!focusTarget || focusTarget.hidden || focusTarget.disabled) {
    focusTarget = state.scene === 2 ? $("nightPlanOptions").querySelector("input:checked, input")
      : $("choices").children[pendingChoice] ?? $("closeDecisionBtn");
  }
  focusTarget.focus({preventScroll:true});
}

function requestPlan() {
  if (currentCheckpointComplete() || document.body.dataset.gameStage !== "exploration") return;
  const uniqueCluesExplored = exploredForScene().length;
  const observations = Object.entries(state.world.observations)
    .filter(([id]) => locationsById.get(id)?.chapter === state.scene + 1)
    .reduce((count, [, entries]) => count + entries.length, 0);
  const exploredCount = uniqueCluesExplored + observations;
  if (mode !== "practice" || exploredCount >= 2) {
    openDecision();
    return;
  }

  const reminderId = state.explorationReminders.length + 1;
  state.explorationReminders.push({
    reminderId, chapter: state.scene + 1, uniqueCluesExplored, fieldObservations: observations, response: null
  });
  logEvent("exploration_reminder_shown", { reminderId, uniqueCluesExplored });
  setGameStage("nudge");
  $("nudgeMessage").textContent = exploredCount === 0
    ? "Take a moment to inspect something nearby, or continue with what you know."
    : "Try comparing one more observation with what you already noticed, or continue with your plan.";
  $("explorationNudge").hidden = false;
  $("nudgeTitle").focus();
}

function respondToNudge(response) {
  if (document.body.dataset.gameStage !== "nudge") return;
  const reminder = state.explorationReminders[state.explorationReminders.length - 1];
  reminder.response = response;
  logEvent("exploration_reminder_responded", { ...reminder });
  $("explorationNudge").hidden = true;
  if (response === "skipped") openDecision();
  else returnToExploration();
}

function returnToExploration() {
  if (practiceRetry) { finishPracticeRetry(); return; }
  $("decisionPanel").hidden = true;
  setGameStage("exploration");
  $("decideBtn").focus();
}

function checkpointDraftReady() {
  if (state.scene === 1) return canEditPreparation();
  if (state.scene === 2) return nightPlanSelection().every(Boolean);
  return Boolean(scenes[0].choices[pendingChoice]);
}

function renderPlanEvidence() {
  const cards = $("evidenceCards");
  const previousSelections = new Set([...selectedEvidenceCards.values()].map(card => card.equipmentId ?? card.id));
  selectedEvidenceCards.clear();
  cards.replaceChildren();
  evidenceOptions.clear();

  const discovered = [];
  const shownEquipment = new Set();
  for (let index = state.scene; index >= 0; index--) {
    for (const clue of discoveredCluesFor(index).slice().reverse()) {
      const chapter = index + 1;
      const equipmentId = (chapter === 2 && equipment[clue.id]) || clue.id === "phone" ? clue.id : null;
      if (chapter === 2 && equipmentId && !state.backpackAvailable) continue;
      if (equipmentId) shownEquipment.add(equipmentId);
      const description = equipmentId && state.backpackAvailable ? equipmentInspection(equipmentId) :
        clueCardNotes[clue.id] ?? state.discoveredDescriptions[index][clue.id].split(" Think about")[0];
      discovered.push({id:"clue:" + chapter + ":" + clue.id, chapter, clueId:clue.id, equipmentId,
        title:equipmentId ? backpackCatalog[equipmentId].name : clue.name, description, icon:clue.id});
    }
  }
  {
    for (const [locationId, notes] of Object.entries(state.world.observations)) {
      const place = locationsById.get(locationId);
      if (!place || place.chapter > state.scene + 1) continue;
      for (const note of notes) discovered.push({id:"field:" + note.id, chapter:place.chapter, fieldObservationId:note.id,
        title:note.name, description:note.description, icon:place.objects.find(object => object.id === note.id)?.icon ?? "ground"});
    }
  }
  if (state.backpackAvailable) {
    const inspectedGear = new Set(state.equipmentInspections.map(entry => entry.item));
    for (const item of ["phone", "flashlight", "map", "compass", "water", "jacket", "blanket", "whistle"]) {
      if (inspectedGear.has(item) && !shownEquipment.has(item)) discovered.push({id:"gear:" + item, equipmentId:item, title:backpackCatalog[item].name,
        description:equipmentInspection(item), icon:item});
    }
  }
  for (const card of discovered) addEvidenceCard(card);

  const gear = state.inventory.map(id => equipment[id].name);
  const equipmentContext = gear.length ? "Quick access: " + gear.join(", ") + "." : "Backpack available. No gear in quick access.";
  const {energy, daylight, warmth} = state.resources;
  if (state.backpackAvailable) addEvidenceCard({id:"equipment", title:reasoningFactors.equipment, description:equipmentContext, icon:"backpack"});
  const observedHere = state.world.inspections.findLast(entry =>
    entry.kind === "observation" && locationsById.get(entry.locationId)?.chapter === state.scene + 1) ??
    state.world.inspections.findLast(entry => entry.locationId === currentWorldLocation()?.id);
  const observed = observedHere?.observedConditions;
  addEvidenceCard({id:"resources", title:reasoningFactors.resources,
    description:energy + " energy · " + daylight + " min daylight · " + warmth + " warmth" +
      (observed ? " · Last observed " + observed.time + " at " + locationsById.get(observedHere.locationId).name + ": " + observed.temperatureC + " °C, " + observed.terrain.toLowerCase() : ""),
    icon:"resources"});
  addEvidenceCard({id:"priorKnowledge", title:reasoningFactors.priorKnowledge,
    description:"Something I learned or practiced before this journey.", icon:"knowledge"});
  addEvidenceCard({id:"guessed", title:reasoningFactors.guessed,
    description:"I went with my instinct or was unsure. This choice does not affect your evidence score.", icon:"compass"});

  cards.dataset.observed = discovered.map(card => card.id).join("|");
  for (const button of cards.children) {
    const card = evidenceOptions.get(button.dataset.factor);
    if (previousSelections.has(card.equipmentId ?? card.id)) selectedEvidenceCards.set(card.id, card);
  }
  updateEvidenceBoard();
}

const selectedEvidenceCards = new Map();
const evidenceOptions = new Map();

function addEvidenceCard(card) {
  evidenceOptions.set(card.id, card);
  const button = reportElement("button", "evidence-card" + (card.id === "guessed" ? " evidence-instinct" : ""));
  button.type = "button";
  button.dataset.factor = card.id;
  const icon = reportElement("span", "evidence-card-icon");
  icon.innerHTML = objectArt(card.icon);
  const copy = reportElement("span", "evidence-card-copy");
  copy.append(reportElement("strong", "", card.title), reportElement("small", "", card.description));
  button.append(icon, copy);
  button.onclick = () => {
    if (selectedEvidenceCards.delete(card.id)) {
      updateEvidenceBoard();
      return;
    }
    if (card.id === "guessed" || selectedEvidenceCards.has("guessed")) selectedEvidenceCards.clear();
    if (selectedEvidenceCards.size === 2) {
      $("evidenceStatus").textContent = "2 of 2 selected. Deselect a factor to pick another.";
      return;
    }
    selectedEvidenceCards.set(card.id, card);
    updateEvidenceBoard();
  };
  $("evidenceCards").append(button);
}

function updateEvidenceBoard() {
  const count = selectedEvidenceCards.size;
  const instinct = selectedEvidenceCards.has("guessed");
  for (const button of $("evidenceCards").children) {
    const id = button.dataset.factor;
    const selected = selectedEvidenceCards.has(id);
    button.setAttribute("aria-pressed", String(selected));
  }
  $("evidenceStatus").textContent = count + " of 2 selected" +
    (instinct ? " · Instinct or unsure" : "");
  updatePlanCommit();
}

function updatePlanCommit() {
  const missing = [];
  if (state.scene === 0 && !checkpointDraftReady()) missing.push("Choose an action.");
  if (state.scene === 1 && !canEditPreparation()) missing.push("Preparation is unavailable.");
  if (state.scene === 2) {
    const remaining = nightPlanSelection().filter(option => !option).length;
    if (remaining) missing.push("Choose " + remaining + " more " + (remaining === 1 ? "night-plan option." : "night-plan options."));
  }
  if (!validEvidenceSelection()) missing.push("Choose a factor or select Instinct or unsure.");
  const completed = currentCheckpointComplete() && !practiceRetry;
  $("planRequirement").textContent = completed ? "This plan has already been committed." : missing.join(" ");
  $("planRequirement").hidden = !completed && missing.length === 0;
  $("submitReasoningBtn").disabled = completed || missing.length > 0 || !checkpointDraftReady();
}

function validEvidenceSelection() {
  const count = selectedEvidenceCards.size;
  return count >= 1 && count <= 2 && (!selectedEvidenceCards.has("guessed") || count === 1);
}

function submitReasoning() {
  if (document.body.dataset.gameStage !== "decision" || (currentCheckpointComplete() && !practiceRetry) || !validEvidenceSelection()) return;
  if (!checkpointDraftReady()) return;
  const index = state.scene === 0 ? pendingChoice : null;
  const cards = [...selectedEvidenceCards.values()];
  const selectedEvidence = cards.filter(card => card.clueId).map(({chapter,clueId}) => ({chapter,clueId}));
  const selectedFieldObservations = cards.filter(card => card.fieldObservationId).map(card => card.fieldObservationId);
  const selectedFactors = cards.filter(card => !card.clueId && !card.fieldObservationId).map(card => card.id);
  const reasoning = {
    selectedEvidence,
    selectedFieldObservations,
    selectedFactors,
    noCluesUsed: selectedEvidence.length === 0 && selectedFieldObservations.length === 0,
    offeredFactors: Array.from($("evidenceCards").children, button => button.dataset.factor),
    discoveredFactors: $("evidenceCards").dataset.observed.split("|").filter(Boolean),
    evidenceRelevance: evaluateEvidence(state.scene, index, cards)
  };
  if (practiceRetry) { recordPracticeRetry(index, reasoning); return; }
  if (!decide(index, reasoning)) return;
  $("practiceRetryResult").hidden = true;
  presentDecisionFeedback();
}

function lookRange(viewport) {
  return viewport.scrollWidth - viewport.clientWidth;
}

let lookViewFraction = .5;

function updateFlashlightAim() {
  const beam = $("flashlightBeam");
  const aim = 39 + 22 * lookViewFraction;
  beam.style.setProperty("--beam-x", aim + "%");
  const viewport = $("lookViewport");
  const world = $("worldLandscape");
  if (world.clientWidth) $("scenePhoto").style.setProperty("--world-beam-x",
    100 * (viewport.scrollLeft + viewport.clientWidth * aim / 100) / world.clientWidth + "%");
  const bounds = $("lookViewport").getBoundingClientRect();
  for (const marker of $("hotspots").children) {
    const target = marker.getBoundingClientRect();
    const x = bounds.width ? (target.left + target.width / 2 - bounds.left) / bounds.width * 100 : -100;
    marker.classList.toggle("beam-lit", equipmentIsActive("flashlight") && (state.resources.daylight <= 35 || state.scene === 2) && Math.abs(x - aim) <= 30);
  }
}

function updateLookControls() {
  const viewport = $("lookViewport");
  alignPhotoMarkers();
  const range = lookRange(viewport);
  const offset = viewport.scrollLeft;
  if (range > 0) lookViewFraction = offset / range;
  $("lookLeftBtn").setAttribute("aria-disabled", String(offset <= 1));
  $("lookRightBtn").setAttribute("aria-disabled", String(offset >= range - 1));
  const orientation = $("viewOrientation");
  if (!orientation.hidden) {
    const direction = lookViewFraction < .38 ? "Left" : lookViewFraction > .62 ? "Right" : "Ahead";
    $("viewDirection").textContent = direction;
    orientation.style.setProperty("--view-angle", ((lookViewFraction - .5) * 100) + "deg");
    orientation.setAttribute("aria-label", "View direction: " + direction.toLowerCase());
  }
  const bounds = viewport.getBoundingClientRect();
  const markers = [...$("hotspots").children];
  const shifts = markers.map(marker => {
    const markerBounds = marker.getBoundingClientRect();
    const center = (markerBounds.left + markerBounds.right) / 2;
    const inset = 62;
    return center >= bounds.left && center <= bounds.right
      ? Math.max(bounds.left + inset, Math.min(center, bounds.right - inset)) - center
      : 0;
  });
  markers.forEach((marker, index) => marker.style.setProperty("--label-shift", shifts[index] + "px"));
  if (inspectedItem === "compass" && !$("inventoryPanel").hidden) renderItemDetail();
  updateFlashlightAim();
}

function setupLookNavigation() {
  const viewport = $("lookViewport");
  const dock = $("gameDock");
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      $("game").style.setProperty("--dock-height", dock.offsetHeight + "px");
      if (state) alignPhotoMarkers();
    }).observe(dock);
  }
  viewport.addEventListener("focusin", event => {
    const marker = event.target.closest(".hotspot");
    if (!marker) return;
    const view = viewport.getBoundingClientRect();
    const target = marker.getBoundingClientRect();
    const gutter = 16;
    if (target.left < view.left + gutter) viewport.scrollLeft += target.left - view.left - gutter;
    else if (target.right > view.right - gutter) viewport.scrollLeft += target.right - view.right + gutter;
  });
  let drag = null;
  const look = direction => {
    viewport.scrollLeft += direction * Math.ceil(lookRange(viewport) / 3);
    updateLookControls();
  };

  $("lookLeftBtn").onclick = () => look(-1);
  $("lookRightBtn").onclick = () => look(1);
  $("worldBackBtn").onclick = () => travelInDirection("backward");
  $("worldForwardBtn").onclick = () => travelInDirection("forward");

  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
        document.body.dataset.screen !== "game" || document.body.dataset.gameStage !== "exploration" ||
        event.target.closest?.("input,textarea,select,[contenteditable]") || document.querySelector("dialog[open]") ||
        $("worldMap").open || $("evidenceJournal").open || !$("inventoryPanel").hidden || !$("cluePanel").hidden) return;
    const key = event.key.toLowerCase();
    if (["a","arrowleft","d","arrowright"].includes(key)) {
      event.preventDefault();
      look(key === "a" || key === "arrowleft" ? -1 : 1);
    } else if (worldIsActive() && ["w","arrowup","s","arrowdown"].includes(key)) {
      event.preventDefault();
      if (!event.repeat) travelInDirection(key === "w" || key === "arrowup" ? "forward" : "backward");
    }
  });
  viewport.addEventListener("scroll", updateLookControls, { passive: true });
  window.addEventListener("resize", () => {
    if (!viewport.clientWidth) return;
    viewport.scrollLeft = Math.max(0, lookRange(viewport)) * lookViewFraction;
    updateLookControls();
  });

  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button")) return;
    drag = { pointerId: event.pointerId, startX: event.clientX, startOffset: viewport.scrollLeft };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", event => {
    if (drag?.pointerId !== event.pointerId) return;
    viewport.scrollLeft = drag.startOffset - (event.clientX - drag.startX);
  });
  viewport.addEventListener("lostpointercapture", () => {
    drag = null;
    viewport.classList.remove("is-dragging");
  });
}

function updateFeedbackClearance() {
  const game = $("game");
  const {bottom} = game.querySelector(".hud").getBoundingClientRect();
  if (bottom > 0) game.style.setProperty("--feedback-hud-bottom", Math.ceil(bottom) + "px");
}

function setupImmersion() {
  setupLookNavigation();
  const hud = $("game").querySelector(".hud");
  const positionOutcome = () => {
    updateFeedbackClearance();
    if (hud.offsetHeight) $("game").style.setProperty("--hud-bottom", (hud.offsetTop + hud.offsetHeight) + "px");
  };
  if (typeof ResizeObserver === "function") new ResizeObserver(positionOutcome).observe(hud);
  window.addEventListener("resize", positionOutcome);
  $("storyBtn").onclick=()=>{$("storyDialogTitle").textContent=$("sceneTitle").textContent;$("storyDialogText").textContent=$("sceneStory").textContent;$("storyDialog").showModal();};
  document.querySelectorAll(".mode").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
  $("quickHintBtn").onclick=()=>{openDecision();$("hintBtn").click();};
  $("howBtn").onclick=()=>$("howDialog").showModal();
  $("settingsBtn").onclick=()=>$("settingsDialog").showModal();
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  $("confirmHomeBtn").onclick=()=>{$("homeDialog").close();home();};
  $("reduceMotion").onchange=e=>document.body.classList.toggle("reduce-motion",e.target.checked);
  $("highContrast").onchange=e=>document.body.classList.toggle("high-contrast",e.target.checked);
  $("backpackBtn").onclick=openBackpack;
  $("closeInventoryBtn").onclick = closeBackpack;
  $("prepareBtn").onclick = () => changePreparedItem(inspectedItem);
  $("planBackpackBtn").onclick = openBackpack;
  $("useEquipmentBtn").onclick = () => useEquipment(inspectedItem, "backpack");
  $("mapLandmarkSelect").onchange = describeMapLandmark;
  $("compassLeftBtn").onclick = () => turnInspectionCompass(-1);
  $("compassRightBtn").onclick = () => turnInspectionCompass(1);
  $("mapZoomOut").onclick = () => updatePaperMapZoom(-.5);
  $("mapZoomIn").onclick = () => updatePaperMapZoom(.5);
  $("closeEquipmentMapBtn").onclick = () => $("equipmentMap").close();
  $("equipmentMap").addEventListener("close", () => {
    if (mapUse && state) recordEquipmentAction(mapUse.item, "closed", mapUse.source, false);
    mapUse = null;
  });
  $("decideBtn").onclick = requestPlan;
  $("closeDecisionBtn").onclick = returnToExploration;
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || document.body.dataset.screen !== "game" || document.querySelector("dialog[open]")) return;
    const stage = document.body.dataset.gameStage;
    if (stage === "nudge") respondToNudge("followed");
    else if (stage === "plan-preparation") closeBackpack();
    else if (stage === "decision") returnToExploration();
    else if (!$("inventoryPanel").hidden) $("closeInventoryBtn").click();
    else if (!$("cluePanel").hidden) $("closeClueBtn").click();
    else if ($("worldMap").open) {
      $("worldMap").open = false;
      $("worldMap").querySelector("summary").focus();
    } else if ($("evidenceJournal").open) {
      $("evidenceJournal").open = false;
      $("evidenceJournal").querySelector("summary").focus();
    }
  });
}
init();
setupImmersion();

const landscapeAssets = [{"name": "yosemite-welcome.jpg", "url": "assets/yosemite-welcome.jpg", "source": "https://www.pexels.com/photo/yosemite-tunnel-view-19374168/", "author": "Soly Moses", "license": "https://www.pexels.com/license/", "downloadUrl": "https://images.pexels.com/photos/19374168/pexels-photo-19374168.jpeg?auto=compress&cs=tinysrgb&w=2400"}, {"name": "yosemite-valley.jpg", "url": "assets/yosemite-valley.jpg", "source": "https://unsplash.com/photos/7vyTATsnkrk", "author": "Spencer Plouzek", "license": "https://unsplash.com/license", "downloadUrl": "https://images.unsplash.com/photo-1755128368298-198903712688?auto=format&fit=crop&w=2200&q=90"}, {"name": "sunlit-trail.jpg", "url": "assets/sunlit-trail.jpg", "source": "https://unsplash.com/photos/ATgYB4Vo_xk", "author": "Volodymyr Grytsiuk", "license": "https://unsplash.com/license", "downloadUrl": "https://images.unsplash.com/photo-1758201680237-6a0937b1ec59?auto=format&fit=crop&w=2200&q=90"}, {"name": "yosemite-golden.jpg", "url": "assets/yosemite-golden.jpg", "source": "https://unsplash.com/photos/pIyanw6rSiQ", "author": "Christian Vasile", "license": "https://unsplash.com/license", "downloadUrl": "https://images.unsplash.com/photo-1522416442209-b6838360ba0a?auto=format&fit=crop&w=2200&q=90"}, {"name": "yosemite-sunset.jpg", "url": "assets/yosemite-sunset.jpg", "source": "https://unsplash.com/photos/W39_ydNElDc", "author": "Max Fomin", "license": "https://unsplash.com/license", "downloadUrl": "https://images.unsplash.com/photo-1692296505770-2dd9c8af331a?auto=format&fit=crop&w=2400&q=90"}, {"name": "yosemite-night.jpg", "url": "assets/yosemite-night.jpg", "source": "https://unsplash.com/photos/mA6ZjlOmnZw", "author": "Sam Goodgame", "license": "https://unsplash.com/license", "downloadUrl": "https://images.unsplash.com/photo-1526776421092-e9f040410d89?auto=format&fit=crop&w=2400&q=90"}, {"name": "photo-1536579031226-1444346d8c23.jpg", "url": "assets/photo-1536579031226-1444346d8c23.jpg", "source": "https://unsplash.com/photos/t8tzs7SYooE", "author": "Kevin Bosc", "license": "https://unsplash.com/license"}, {"name": "yosemite-moonrise.jpg", "url": "assets/yosemite-moonrise.jpg", "downloadUrl": "https://images.unsplash.com/photo-1502657877623-f66bf489d236?auto=format&fit=crop&w=2400&q=90", "source": "https://unsplash.com/photos/O0R5XZfKUGQ", "author": "Casey Horner", "license": "https://unsplash.com/license"}];
const chapterTwoPhotos = [
  {
    "name": "chapter2-resting-point.jpg",
    "url": "assets/chapter2-resting-point.jpg",
    "source": "https://www.pexels.com/photo/rock-boulders-on-mountain-with-trees-1841778/",
    "author": "Daniel Lee",
    "license": "https://www.pexels.com/license/",
    "changes": "Resized for gameplay"
  },
  {
    "name": "chapter2-rocky-viewpoint.jpg",
    "url": "assets/chapter2-rocky-viewpoint.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Yosemite_from_Glacier_Point.jpg",
    "author": "Paulvoge",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Resized for gameplay. This image remains under CC BY-SA 4.0."
  },
  {
    "name": "chapter2-terrain-inspection.jpg",
    "url": "assets/chapter2-terrain-inspection.jpg",
    "source": "https://unsplash.com/photos/hMykbKJc2A0",
    "author": "gibblesmash asdf",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay"
  }
];
const chapterThreePhotos = [
  {
    "name": "chapter3-wooded-footpath.jpg",
    "url": "assets/chapter3-wooded-footpath.jpg",
    "source": "https://unsplash.com/photos/sequoia-tree-trunks-in-forest-pAiKevWDuhQ",
    "author": "Annie Spratt",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay"
  },
  {
    "name": "chapter3-forest-clearing.jpg",
    "url": "assets/chapter3-forest-clearing.jpg",
    "source": "https://www.pexels.com/photo/stunning-view-of-lyell-canyon-in-yosemite-41029434/",
    "author": "William Croucher",
    "license": "https://www.pexels.com/license/",
    "changes": "Resized for gameplay"
  }
];
const refreshedPhotos = [
  {
    "name": "chapter1-forest-junction.jpg",
    "url": "assets/chapter1-forest-junction.jpg",
    "source": "https://unsplash.com/photos/sunlit-forest-path-with-tall-pine-trees--eoMrEraLvo",
    "author": "Reinis Brūzītis",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay. Illustrative woodland."
  },
  {
    "name": "chapter1-deep-forest.jpg",
    "url": "assets/chapter1-deep-forest.jpg",
    "source": "https://unsplash.com/photos/sunlit-dirt-path-in-pine-forest-bQqBuKhyOMI",
    "author": "Robert Mertl",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay. Illustrative woodland."
  },
  {
    "name": "chapter1-granite-ridge.jpg",
    "url": "assets/chapter1-granite-ridge.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Sentinel_Dome_side_Yosemite_CA_2023-07-16_09-54-49_1.jpg",
    "author": "G. Edward Johnson",
    "license": "https://creativecommons.org/licenses/by/4.0/",
    "changes": "Uses the resized Commons rendition."
  },
  {
    "name": "chapter2-granite-footpath.jpg",
    "url": "assets/chapter2-granite-footpath.jpg",
    "source": "https://unsplash.com/photos/hMykbKJc2A0",
    "author": "gibblesmash asdf",
    "license": "https://unsplash.com/license",
    "changes": "Cropped and resized for gameplay."
  },
  {
    "name": "chapter3-evening-trail.jpg",
    "url": "assets/chapter3-evening-trail.jpg",
    "source": "https://unsplash.com/photos/a-sunlit-path-winds-through-a-dense-pine-forest-nowjx1WRIuM",
    "author": "Reinis Brūzītis",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay. Illustrative woodland."
  },
  {
    "name": "coastal-trail-photo.jpg",
    "url": "assets/coastal-trail-photo.jpg",
    "source": "https://unsplash.com/photos/misty-coastal-cliffs-overlooking-the-ocean-waves-AoNkf6YKYXs",
    "author": "Ars M",
    "license": "https://unsplash.com/license",
    "changes": "Resized for gameplay. Illustrative coastal setting."
  }
];
for (const asset of [...landscapeAssets, ...chapterTwoPhotos, ...chapterThreePhotos, ...refreshedPhotos]) {
  const credit = document.createElement("div");
  const source = reportElement("a", "", asset.author + " · " + asset.name);
  source.href = asset.source;
  source.target = "_blank";
  source.rel = "noopener";
  const license = reportElement("a", "", "License");
  license.href = asset.license;
  license.target = "_blank";
  license.rel = "noopener";
  credit.append(source, " · ", license);
  if (asset.changes) credit.append(" · " + asset.changes);
  $("photoCredits").append(credit);
}

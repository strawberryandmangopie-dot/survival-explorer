"use strict";

const nightPlanDimensions = {
  location: "Location and Shelter",
  warmth: "Warmth and Resource Protection",
  signaling: "Signaling and Rescue"
};

function nightPlanChoices(context) {
  const {nearby, shelterObserved, jacketWorn, whistleReady} = context;
  const location = [
    {id:"pause", label:"Pause and assess", note:"Check the ground where you are."},
    {id:"exposed", label:"Wait where you are", note:"Stay put without changing cover."}
  ];
  if (shelterObserved) location.push({id:"shelter", label:"Use the windbreak",
    note:"Settle near the tree line you checked."});
  for (const place of nearby) location.push({id:"move:" + place.id, label:"Return to " + place.name,
    note:"Go back along the route you traveled."});

  const warmth = [
    {id:"conserve", label:"Conserve energy", note:"Keep your layers on and limit movement."},
    {id:"pace", label:"Pace to stay warm", note:"Stay active near your chosen spot."}
  ];
  if (jacketWorn) warmth.push({id:"insulate", label:"Rely on your jacket",
    note:"Keep your jacket on and limit movement."});

  const signaling = [
    {id:"listen", label:"Pause and listen", note:"Wait without sending a new signal."},
    {id:"voice", label:"Call out", note:"Give a brief call and listen."}
  ];
  if (whistleReady) signaling.push({id:"whistle", label:"Use the whistle",
    note:"Signal briefly with your whistle."});
  return {location, warmth, signaling};
}

function evaluateNightPlan(plan, context) {
  const moving = plan.location.startsWith("move:");
  const {site, daylight, energy, warmth, jacketWorn, blanketDeployed, beamMinutes, heardSignal} = context;
  const destination = moving ? context.nearby.find(place => "move:" + place.id === plan.location) : site;
  const lowLight = daylight <= 25;
  const exposed = destination.conditions.exposure === "open";
  const windbreak = plan.location === "shelter";
  const blanketHelps = blanketDeployed && !moving && plan.warmth !== "pace";
  const movementMinutes = moving ? (destination.conditions.roughTravel ? 5 : 3) : 0;
  const beamSupportsMove = moving && lowLight && beamMinutes >= movementMinutes;
  const locationReview = windbreak
    ? {fit:"supported", feedback:"You use an inspected windbreak and remain close to known ground."}
    : moving
      ? {fit:lowLight && !beamSupportsMove || energy <= 40 ? "reconsider" : "tradeoff",
        feedback:"You return to a visited location. " + (beamSupportsMove
          ? "The working beam helps on the nearby route."
          : lowLight ? "Fading light makes the route harder to check." : "You spend time and energy moving before settling.")}
      : plan.location === "exposed" && exposed
        ? {fit:"reconsider", feedback:"You avoid travel, but leave the breeze and exposed ground unaddressed."}
        : {fit:"supported", feedback:"You avoid committing to more travel while you assess the ground nearby."};

  const warmthReview = plan.warmth === "pace"
    ? {fit:energy <= 55 || destination.conditions.roughTravel || lowLight ? "reconsider" : "tradeoff",
      feedback:"Pacing uses energy. Uneven ground, limited light, and fatigue can make it harder to sustain."}
    : {fit:!jacketWorn && !blanketHelps && (warmth <= 55 || (exposed && !windbreak)) ? "tradeoff" : "supported",
      feedback:blanketHelps ? "Your deployed emergency blanket reduces modeled heat loss while you stay still." : jacketWorn ? "Your equipped jacket limits modeled heat loss as you reduce movement."
        : "Reducing exposure conserves energy. You have no jacket on, so cooling remains a concern."};

  const signalingReview = plan.signaling === "whistle"
    ? {fit:"supported", feedback:"You signal briefly with the accessible whistle, then listen. A reply is uncertain."}
    : plan.signaling === "voice"
      ? {fit:energy <= 40 ? "reconsider" : "tradeoff", feedback:"A brief call sends a signal but uses energy. No reply is assumed."}
      : {fit:heardSignal ? "supported" : "tradeoff", feedback:heardSignal
        ? "You listen after your earlier whistle signal. No reply is assumed."
        : "Listening saves energy, but this plan sends no new signal."};

  const minutes = 4 + movementMinutes;
  const energyCost = (moving ? (beamSupportsMove ? 2 : lowLight ? 5 : 3) : 0) +
    (plan.warmth === "pace" ? 5 : 0) + (plan.signaling === "voice" ? 3 : plan.signaling === "whistle" ? 1 : 0);
  const warmthCost = Math.max(0, (exposed ? 5 : 3) + (moving ? 2 : 0) +
    (plan.warmth === "pace" ? -1 : 0) - (windbreak ? 3 : 0) - (jacketWorn ? 3 : 0) - (blanketHelps ? 2 : 0));
  return {
    destinationId:destination.id,
    minutes, energyCost, warmthCost, beamSupportsMove,
    suitability:{location:locationReview, warmth:warmthReview, signaling:signalingReview}
  };
}

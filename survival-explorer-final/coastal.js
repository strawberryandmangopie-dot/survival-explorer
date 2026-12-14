"use strict";

const coastalScenario = {
  id: "coastal_fog_v3",
  rubricVersion: "coastal_transfer_v1",
  environment: { visibility: "Patchy coastal fog", tide: "Rising", terrain: "Bluff trail above narrow beach", daylightMinutes: 120 },
  observations: [
    { id:"fog", name:"Fog bank", icon:"sky", x:56, y:26, detail:"Fog repeatedly hides the next bend. You cannot see the route beyond it." },
    { id:"tide", name:"Waterline", icon:"wind", x:67, y:68, detail:"Successive waves reach farther up the narrow beach. The gap between the water and the bluff is shrinking." },
    { id:"marker", name:"Trail marker", icon:"sign", x:32, y:54, detail:"A marker is visible behind your position. No route marking is visible on the descent." },
    { id:"prints", name:"Footprints", icon:"tracks", x:23, y:78, detail:"Some prints lead down the slope. Their age and destination are unknown." }
  ],
  inventory: [
    { id:"map", name:"Paper trail map", detail:"Dry and readable. Shows the marked upper trail and a junction, but no live position." },
    { id:"jacket", name:"Wind shell", detail:"Dry and packed. A layer for the cool coastal wind." },
    { id:"phone", name:"Phone", detail:"8% battery, no cellular service, and no saved trail map." },
    { id:"water", name:"Water bottle", detail:"250 mL remaining in a closed bottle." }
  ],
  risks: [
    { id:"darkness", label:"Immediate darkness" },
    { id:"route", label:"Losing the marked route in fog" },
    { id:"tide", label:"Being cut off by the rising tide" },
    { id:"water", label:"Running out of water on the next stretch" }
  ],
  decisions: [
    { id:"continue", label:"Continue around the bend to look for the next marker.",
      feedback:"Moving beyond the visible marker adds route uncertainty while the next bend is hidden." },
    { id:"pause", label:"Pause on the marked upper trail and verify your position before moving.",
      feedback:"This gives you a chance to check a known marker against the map while staying clear of the narrow beach." },
    { id:"descend", label:"Take the descent to the beach and follow the shoreline.",
      feedback:"The descent is unmarked, and the rising tide may cut off a low route beneath the bluff." }
  ],
  keyedRisks: ["route", "tide"],
  keyedDecision: "pause",
  keyedEvidence: ["fog", "tide", "marker"],
  keyedGear: ["map", "jacket"]
};

function newCoastalDraft() {
  return { startedAt:new Date().toISOString(), observations:[], inspectedEquipment:[], risks:[], decision:null, evidence:[], equipment:[] };
}

function scoreCoastalTransfer(draft) {
  const {keyedRisks, keyedDecision, keyedEvidence, keyedGear} = coastalScenario;
  const hits = (selected, key) => [...new Set(selected)].filter(id => key.includes(id));
  const identifiedRisks = hits(draft.risks, keyedRisks);
  const relevantEvidence = hits(draft.evidence.filter(id => draft.observations.includes(id)), keyedEvidence);
  const appropriateEquipment = hits(draft.equipment, keyedGear);
  const scores = {
    riskIdentification: identifiedRisks.length * 12.5,
    decisionAccuracy: draft.decision === keyedDecision ? 25 : 0,
    evidenceReasoning: relevantEvidence.length * 12.5,
    equipmentPrioritization: appropriateEquipment.length * 12.5
  };
  return {scores, total:Object.values(scores).reduce((sum, value) => sum + value, 0),
    identifiedRisks, relevantEvidence, appropriateEquipment};
}

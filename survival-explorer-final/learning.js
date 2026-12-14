const assessmentObjectives = Object.freeze({
  LO1: "Risk Identification",
  LO2: "Evidence-based Decision Making",
  LO3: "Resource Prioritization",
  LO4: "Knowledge Transfer"
});

const learningObjectives = ["Risk Assessment", "Resource Prioritization", "Adaptive Decision-Making"];

const learningCheckpoints = [
  {
    id: "chapter-1-decision",
    objective: learningObjectives[0], objectiveIds:["LO1", "LO2"],
    focus: "What can you verify about the route from where you are?",
    reflection: "Compare what the landscape actually showed with what you assumed about the route."
  },
  {
    id: "chapter-2-decision",
    objective: learningObjectives[1], objectiveIds:["LO3"],
    focus: "Which supplies matter most as conditions change?",
    reflection: "Consider which problem each tool solves and which risks remain."
  },
  {
    id: "chapter-3-decision",
    objective: learningObjectives[2], objectiveIds:["LO1", "LO2", "LO3"],
    focus: "How do darkness and your remaining resources change the plan?",
    reflection: "Compare the uncertainty of moving with the conditions you can check nearby."
  }
];

const locationHintPrompts = {
  "forest-junction": "Look at what the sign can actually tell you. Which part of the route is still uncertain?",
  "trailhead": "Compare the shape of the valley with what you can verify nearby. Does recognizing a landmark also identify a path?",
  "deep-forest": "What do the marks on the ground tell you? Think about what they cannot establish about where a route leads.",
  "rocky-ridge": "Look at the fading light and exposed terrain. What could you see clearly enough to verify?"
};

function practiceCheckpointHint({chapter, locationId, prepared, backpackAvailable, flashlightOn, daylight, fallback}) {
  if (chapter === 1) return locationHintPrompts[locationId] ?? fallback;
  if (chapter === 2) {
    return prepared.length < 2
      ? "Inspect a few tools before deciding whether to fill a slot. What need could each tool meet?"
      : "Compare your prepared tools. What can each do after dark, and what does it leave uncertain?";
  }
  if (!backpackAvailable) return "Look at what you can verify nearby without the backpack. What could change if you keep moving?";
  if (daylight === 0 && flashlightOn) return "The beam shows nearby details. How far does that evidence support your plan?";
  return "Compare the visibility and exposure around you with what you can verify about the route ahead.";
}

function summarizeEvaluation({assessment, performance, transfer, transferStatus}) {
  const strategies = performance.filter(row => row.kind === "strategy");
  const relevance = performance.map(row => row.learnerReasoning.evidenceRelevance);
  return {
    knowledge: {...assessment},
    reasoning: {
      decisionsWithReasoning: relevance.length,
      matchedFactors: relevance.reduce((total, result) => total + result.matched, 0),
      assessedFactors: relevance.reduce((total, result) => total + result.assessed, 0),
      netPoints: relevance.reduce((total, result) => total + result.netPoints, 0)
    },
    application: {
      nightPlanReviewed: performance.some(row => row.kind === "night_plan"),
      saferDecisions: strategies.filter(row => row.firstChoiceCorrect).length,
      committedDecisions: strategies.length,
      decisionsWithHints: strategies.filter(row => row.hintsUsed > 0).length
    },
    transfer: {
      status: transferStatus,
      strategyCorrect: transfer?.correct ?? null,
      observationCorrect: transfer?.reasonCorrect ?? null,
      context: transfer?.context ?? null,
      total: transfer?.total ?? null,
      scores: transfer?.scores ?? null
    }
  };
}

# Proposed learning evaluation

This is a study plan. Participant testing and learning effectiveness have not been established.

## Peer-testing session

Budget approximately 15–20 minutes initially and use a pilot to check timing. Introduce the purpose, participation choices, what data is collected, how voluntary sharing works, and the approved retention and deletion process. Use neutral facilitator prompts and note any assistance outside the game separately.

1. Open **Start Assessment Session**, which selects Practice Mode.
2. Complete the pre-test and all three Yosemite chapters. Review the Adventure Complete survival recap, then continue to the post-test.
3. Submit the independent Foggy Coastal Trail challenge to open the Learning Dashboard and answer review.
4. Invite participants to open PeerSurvey if configured. Allow voluntary JSON sharing through the approved private channel.
5. Offer Survival Mode after assessment. Treat its results as a separate exploratory session, outside the standardized comparison.

The app keeps data in the current session and does not upload results. Exported files contain an anonymous session identifier, not an account or participant name. Keep exports private, minimize data collection, and avoid asking for identifying details in the survey. Check applicable institutional requirements before recruiting or sharing data.

Configure PeerSurvey in `index.html` by setting the `content` of `learning-feedback-survey` to the published HTTPS URL. An empty or invalid value hides the link. The app opens the URL without appending results or an identifier. Treat survey responses separately unless an approved procedure explicitly links them.

## Proposed comparison

| Element | Experimental group | Control group |
|---|---|---|
| Baseline | Same five-item pre-test before instruction | Same five-item pre-test before instruction |
| Instruction | Yosemite chapters in Practice Mode with the standard settings | Matched hiking-safety reading from the official NPS sources below |
| Assessment | Same parallel post-test and independent Coastal Trail prompts | Same parallel post-test and independent Coastal Trail prompts |
| Experience survey | Same engagement and effort items after assessment | Same engagement and effort items after assessment |

Prepare a reading packet covering recognizing hazards, verifying a route with evidence, prioritizing supplies, and adapting when conditions change. Match the core concepts and allotted learning time while retaining the normal differences between interactive and reading formats. Omit assessment questions and keyed answers from the packet. Use the same wording, evidence, equipment conditions, and scoring rubrics when administering Coastal Trail to both groups. For a study, deliver the assessments identically to both groups using an approved separate assessment procedure where needed. The app has no study-control gameplay mode.

If feasible, assign participants randomly before instruction. Keep devices, facilitator prompts, setting, allotted time, and the order of assessments comparable. Withhold answer reviews until both the post-test and transfer are submitted. Define inclusion, handling of missing results, and any group comparisons before collecting data. Record deviations. Treat the short forms as pilot measures and avoid claiming they are psychometrically equivalent without evidence.

## Planned measures

- **Learning gain:** post-test percentage minus pre-test percentage. Summarize paired completed forms and report missing assessments separately.
- **Transfer:** compare the 0–100 total and the four 25-point dimensions for risk, decision, evidence, and equipment. Keep this separate from Yosemite survival outcomes.
- **Engagement:** use the same five-point items in both groups on attention, interest, and willingness to continue. Include an optional comment about usability or confusion.
- **Time:** record instruction time, assessment time, and completion separately using the same procedure. The game's total session duration includes assessment and should not stand in for instruction time alone.
- **Learning costs:** record learner time and reported mental effort, facilitator setup or support time, and material or delivery costs using comparable definitions. Keep cost measures separate from achievement scores.

For a small peer pilot, report completion counts, observed usability issues, and descriptive results with denominators. Do not combine developer regression checks with participant data.

## Official NPS reading sources

- [Yosemite National Park Hiking Safety](https://www.nps.gov/yose/planyourvisit/hikingsafety.htm)
- [NPS Ten Essentials](https://www.nps.gov/articles/10essentials.htm)
- [NPS Outdoor Emergency Plan](https://home.nps.gov/articles/gtgemergencyplan.htm)

// Fictional exploration graph. Coordinates describe the schematic only.
const worldLocation = (location) => ({
  active: false,
  chapter: 1,
  sceneClues: [],
  clues: [],
  objects: [],
  trail: {},
  learningEvents: [],
  conditions: { environment: null, resources: null },
  ...location
});

const wildernessWorld = {
  starts: ["forest-junction", "resting-point", "night-woods"],
  locations: [
    worldLocation({
      id: "trailhead", name: "Trailhead", active: true,
      asset: "assets/yosemite-valley.jpg", photoAspect:2200/1464, x: 16, y: 61, elevation:1530,
      conditions: {environment:"Open overlook", resources:null},
      neighbors: ["forest-junction"],
      trail: {forward: {to:"forest-junction", x:55, y:82}},
      objects: [{
        id: "valley-landmark", name: "Valley Landmark", icon: "ground", x: 46, y: 50,
        cue: "Observe the valley", closeup: "48% 45%",
        text: "Two cliff faces frame the valley. Their shape is recognizable from here, but does not identify which trail you are on."
      }],
      learningEvents: ["chapter-1-decision"]
    }),
    worldLocation({
      id: "forest-junction", name: "Forest Junction", active: true,
      asset: "assets/chapter1-forest-junction.jpg", photoAspect:1.5, x: 48, y: 48, elevation:1570,
      conditions: {environment:"Wooded junction", resources:null},
      neighbors: ["trailhead", "deep-forest", "rocky-ridge"],
      trail: {forward: {to:"deep-forest", x:69, y:69}, backward: {to:"trailhead", x:42, y:86}, branch: {to:"rocky-ridge", x:32, y:69}},
      clues: [{
        id: "sign", name: "Trail Sign", x: 51, y: 66, cue: "Inspect a trail-side object",
        text: "The wooden sign is damaged. One arrow is missing, and the remaining direction is unclear."
      }],
      learningEvents: ["chapter-1-decision"]
    }),
    worldLocation({
      id: "deep-forest", name: "Deep Forest", active: true,
      asset: "assets/chapter1-deep-forest.jpg", photoAspect:1.5, x: 83, y: 49, elevation:1550,
      conditions: {environment:"Dense canopy", resources:null},
      neighbors: ["forest-junction"],
      trail: {backward: {to:"forest-junction", x:48, y:88}},
      clues: [
        {
          id: "phone", name: "Phone", x: 61, y: 71, cue: "Check your phone by the trail",
          text: "No cellular signal. Battery: 18%. You may still have offline information, but cannot assume a call will connect."
        },
        {
          id: "tracks", name: "Footprints", x: 39, y: 79, cue: "Inspect the ground",
          text: "Several footprints cross the muddy ground. You cannot tell when they were made or where they lead."
        }
      ],
      learningEvents: ["chapter-1-decision"]
    }),
    worldLocation({
      id: "rocky-ridge", name: "Rocky Ridge", active: true, asset: "assets/chapter1-granite-ridge.jpg", photoAspect:1280/853,
      conditions: {environment:"Exposed ridge", wind:"Gusts on the exposed ridge", terrain:"Steep exposed rock", roughTravel:true},
      x: 32, y: 16, elevation:1700, neighbors: ["forest-junction"],
      trail: {backward: {to:"forest-junction", x:56, y:90}},
      clues: [{
        id: "sky", name: "Sky", x: 44, y: 38, cue: "Observe the light above the ridge", closeup: "35% 24%",
        text: "The sun is nearing the mountain ridge. You have limited daylight to make a plan."
      }],
      objects: [{
        id: "ridge-slope", name: "Rocky Slope", icon: "ground", x: 74, y: 71,
        cue: "Inspect the exposed slope", closeup: "79% 60%",
        text: "Exposed rock and a steep slope are visible. From here you cannot confirm a safe way across."
      }],
      learningEvents: ["chapter-1-decision"]
    }),
    worldLocation({
      id:"resting-point", name:"Resting Point", chapter:2, active:true,
      asset:"assets/chapter2-resting-point.jpg", photoAspect:1.5, x:38, y:72, elevation:1580,
      neighbors:["viewpoint","terrain-inspection"], trail:{forward:{to:"viewpoint",x:71,y:62},branch:{to:"terrain-inspection",x:34,y:83}},
      conditions:{environment:"Rocky woodland edge", terrain:"Granite slabs, boulders, and low brush"}, learningEvents:["chapter-2-decision"],
      objects:[{id:"rest-conditions",name:"Resting Rocks",icon:"ground",x:50,y:69,cue:"Inspect the resting rocks",closeup:"50% 70%",naturalFeature:true,
        text:"Broad granite slabs lie beside low brush and boulders. The flatter rock offers a place to pause and check your gear and remaining daylight. The exposed edge offers little shelter."}]
    }),
    worldLocation({
      id:"viewpoint", name:"Rocky Viewpoint", chapter:2, active:true,
      asset:"assets/chapter2-rocky-viewpoint.jpg", photoAspect:1920/1439, x:52, y:24, elevation:1680,
      neighbors:["resting-point","terrain-inspection"], trail:{backward:{to:"resting-point",x:37,y:83},forward:{to:"terrain-inspection",x:70,y:82}},
      conditions:{environment:"Open view of the valley", wind:"Breeze at the open viewpoint", terrain:"Exposed valley overlook"}, learningEvents:["chapter-2-decision"],
      objects:[{id:"viewpoint-light",name:"Light Over the Valley",icon:"sky",x:49,y:44,cue:"Watch the light over the valley",closeup:"45% 43%",naturalFeature:true,
        text:"Rock faces and trees provide features to compare while there is light. As visibility drops, distant landmarks become harder to distinguish. An open view alone cannot confirm where the trail goes."}]
    }),
    worldLocation({
      id:"terrain-inspection", name:"Terrain Inspection Area", chapter:2, active:true,
      asset:"assets/chapter2-granite-footpath.jpg", photoAspect:1.6, x:79, y:64, elevation:1550,
      neighbors:["resting-point","viewpoint"], trail:{backward:{to:"viewpoint",x:71,y:47},branch:{to:"resting-point",x:70,y:85}},
      conditions:{environment:"Rocky wooded footpath", terrain:"Uneven stone steps among granite blocks", roughTravel:true}, learningEvents:["chapter-2-decision"],
      objects:[{id:"preparation-terrain",name:"Uneven Stone Footpath",icon:"ground",x:57,y:70,cue:"Inspect the uneven stone footpath",closeup:"58% 74%",naturalFeature:true,
        text:"Rock steps and loose stones interrupt the narrow dirt path between boulders. These uneven surfaces are easier to miss as the light fades."}]
    }),
    worldLocation({id:"riverbank", name:"Riverbank", asset:"assets/yosemite-valley-river-waterfall.jpg",x:88,y:85,neighbors:[]}),
    worldLocation({
      id:"night-woods",name:"Wooded Footpath",chapter:3,active:true,asset:"assets/sunlit-trail.jpg", photoAspect:2200/1650,
      x:80,y:78,elevation:1540,neighbors:["forest-clearing"],trail:{forward:{to:"forest-clearing",x:46,y:64}},
      conditions:{environment:"Uneven wooded footpath", terrain:"Roots and uneven ground", roughTravel:true, exposure:"wooded"},
      sceneClues:["ground","supplies"], clueAnchors:{ground:[55,79],supplies:[33,71]}, learningEvents:["chapter-3-decision"],
      objects:[{id:"night-trail-visibility",name:"Trail Visibility",icon:"ground",x:62,y:68,cue:"Inspect visibility along the footpath",
        closeup:"52% 65%",naturalFeature:true,text:"Roots and changes in height interrupt the footpath. Check how far you can actually distinguish the terrain."}]
    }),
    worldLocation({
      id:"forest-clearing",name:"Forest Clearing",chapter:3,active:true,asset:"assets/chapter3-forest-clearing.jpg", photoAspect:1.5,
      x:91,y:42,elevation:1570,neighbors:["night-woods"],trail:{backward:{to:"night-woods",x:48,y:85}},
      conditions:{environment:"Small opening in the canopy",wind:"Breeze through the clearing",terrain:"Open forest floor",exposure:"open"},
      sceneClues:["wind","clearing"], clueAnchors:{wind:[64,65],clearing:[49,74]}, learningEvents:["chapter-3-decision"],
      objects:[{id:"night-windbreak",name:"Windbreak Edge",icon:"clearing",x:36,y:67,cue:"Inspect the tree line at the clearing edge",
        closeup:"36% 67%",naturalFeature:true,text:"Trunks and low growth along the edge break some of the breeze. Check the ground and overhead hazards before settling."}]
    })
  ]
};

const locationsById = new Map(wildernessWorld.locations.map(location => [location.id, location]));
const activeWorldClues = wildernessWorld.locations.filter(location => location.active && location.chapter === 1).flatMap(location => location.clues);

function worldRoutes(locationId) {
  const current = locationsById.get(locationId);
  return (current?.neighbors ?? [])
    .map(id => locationsById.get(id))
    .filter(location => location?.active && location.chapter === current.chapter);
}

// Forward and backward are authored along the trail, independent of the camera.
function worldTrailRoute(locationId, direction) {
  const marker = locationsById.get(locationId)?.trail[direction];
  if (!marker) return null;
  const destination = worldRoutes(locationId).find(location => location.id === marker.to);
  return destination ? {...marker, destination} : null;
}

function newWorldState() {
  return { currentLocationId: null, visitedLocationIds: [], discoveries: {}, observations: {}, inspections: [], navigationHistory: [] };
}

// Arrival at the starting point counts as a visit, but does not count as travel.
function summarizeWorldExploration(world) {
  const locations = wildernessWorld.locations.filter(location => location.active);
  const arrivals = new Map();
  let moves = 0;
  let revisits = 0;
  for (const visit of world.navigationHistory) {
    arrivals.set(visit.to, (arrivals.get(visit.to) ?? 0) + 1);
    if (visit.from !== null && !visit.chapterHandoff) moves++;
    if (!visit.firstVisit) revisits++;
  }
  return {
    activeLocationCount: locations.length,
    visitedLocationCount: world.visitedLocationIds.length,
    moves,
    revisits,
    locations: locations.map(location => ({
      id: location.id,
      name: location.name,
      visits: arrivals.get(location.id) ?? 0,
      cluesDiscovered: world.discoveries[location.id]?.length ?? 0,
      cluesAvailable: location.clues.length,
      inspections: world.inspections.filter(inspection => inspection.locationId === location.id).length
    }))
  };
}

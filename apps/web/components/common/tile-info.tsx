import {
  buildingLabels,
  HARVEST_SECONDS,
} from "@/components/common/build-menu";
import { DetailsPanel } from "@/components/common/details-panel";
import { resourceLabels } from "@/components/common/resource-icon";
import { BUILDINGS, isFinished, type Building } from "@/game/config/buildings";
import { OBJECT_RESOURCES } from "@/game/config/resources";
import type {
  ObjectType,
  StructureType,
  TerrainType,
  Tile,
} from "@/game/config/starter-map";
import { RESIDENT_COST, RESIDENTS } from "@/game/config/units";

const terrainLabels: Record<TerrainType, string> = {
  water: "Water",
  sand: "Sand",
  grass: "Grass",
  forest: "Forest",
  rock: "Rock",
  metal: "Metal plating",
  circuit: "Circuit floor",
  dock: "Port",
  "dock-metal": "Port",
  pavement: "Pavement",
  road: "Road",
};

const objectLabels: Record<ObjectType, string> = {
  "tree-pine": "Pine tree",
  "tree-round": "Broadleaf tree",
  bush: "Berry bush",
  "rock-small": "Small rock",
  "rock-large": "Large rock",
  scrap: "Scrap pile",
  wreck: "Machine wreck",
  crystal: "Energy crystal",
  "power-core": "Power core",
};

const structureLabels: Record<StructureType, string> = {
  charger: "Robot charger",
  tower: "Tower",
  apartment: "Apartments",
  greenhouse: "Greenhouse",
  fountain: "Fountain",
  market: "Market",
};

function describeBuilding(building: Building): string {
  const name = buildingLabels[building.type];
  const label =
    building.owner === "robots" ? `Robot ${name.toLowerCase()}` : name;
  if (isFinished(building)) return label;
  const done = building.progress / BUILDINGS[building.type].ticks;
  return `${label}, ${Math.floor(done * 100)}% built`;
}

/** What a finished building does for its owner. */
function getEffect({
  type,
  owner,
  hasResident,
}: Building): readonly [string, string] | undefined {
  switch (type) {
    case "house":
      return [
        owner === "robots" ? "Robot" : "Settler",
        hasResident
          ? "Moved in"
          : `Waiting for ${RESIDENT_COST} ${RESIDENTS[owner]?.supply}`,
      ];
    case "farm":
      return ["Grows", `Food every ${HARVEST_SECONDS} s`];
    case "workshop":
      return ["Effect", "Faster gathering"];
    case "dog-house":
      return ["Home of", "Your dog"];
    default:
      return undefined;
  }
}

function describeObject({ object, regrowth, structure }: Tile): string {
  if (structure) return structureLabels[structure];
  if (object) return objectLabels[object.type];
  if (regrowth) return `${objectLabels[regrowth.type]}, coming back`;
  return "None";
}

interface TileInfoProps {
  tile: Tile;
  onClose: () => void;
}

/** Details of the selected tile. */
export function TileInfo({ tile, onClose }: TileInfoProps) {
  const { object, building } = tile;
  const effect =
    building && isFinished(building) ? getEffect(building) : undefined;
  return (
    <DetailsPanel
      title={terrainLabels[tile.terrain]}
      details={[
        ["Height", tile.height],
        building
          ? ["Building", describeBuilding(building)]
          : ["Object", describeObject(tile)],
        ...(effect ? [effect] : []),
        ...(object
          ? [
              [
                `${resourceLabels[OBJECT_RESOURCES[object.type].resource]} left`,
                object.amount,
              ] as const,
            ]
          : []),
      ]}
      hint={
        tile.structure === "market"
          ? "Send a settler here to swap metal and energy for food, wood or stone."
          : building?.type === "farm"
            ? "Gives 1 food at a time, 2 in autumn and none in winter."
            : undefined
      }
      onClose={onClose}
    />
  );
}

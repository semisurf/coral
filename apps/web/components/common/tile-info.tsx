import { buildingLabels } from "@/components/common/build-menu";
import { DetailsPanel } from "@/components/common/details-panel";
import { resourceLabels } from "@/components/common/resource-icon";
import { BUILDINGS, isFinished, type Building } from "@/game/config/buildings";
import { OBJECT_RESOURCES } from "@/game/config/resources";
import type { ObjectType, TerrainType, Tile } from "@/game/config/starter-map";
import { SETTLER_FOOD_COST } from "@/game/config/units";

const terrainLabels: Record<TerrainType, string> = {
  water: "Water",
  sand: "Sand",
  grass: "Grass",
  forest: "Forest",
  rock: "Rock",
  metal: "Metal plating",
  circuit: "Circuit floor",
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

function describeBuilding(building: Building): string {
  const label = buildingLabels[building.type];
  if (isFinished(building)) return label;
  const done = building.progress / BUILDINGS[building.type].ticks;
  return `${label}, ${Math.floor(done * 100)}% built`;
}

function describeObject({ object, regrowth }: Tile): string {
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
  return (
    <DetailsPanel
      title={terrainLabels[tile.terrain]}
      details={[
        ["Height", tile.height],
        building
          ? ["Building", describeBuilding(building)]
          : ["Object", describeObject(tile)],
        ...(building?.type === "house" && isFinished(building)
          ? [
              [
                "Settler",
                building.hasSettler
                  ? "Moved in"
                  : `Waiting for ${SETTLER_FOOD_COST} food`,
              ] as const,
            ]
          : []),
        ...(object
          ? [
              [
                `${resourceLabels[OBJECT_RESOURCES[object.type].resource]} left`,
                object.amount,
              ] as const,
            ]
          : []),
      ]}
      onClose={onClose}
    />
  );
}

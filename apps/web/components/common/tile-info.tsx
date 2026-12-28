import { DetailsPanel } from "@/components/common/details-panel";
import { resourceLabels } from "@/components/common/resource-counter";
import { NATURE_RESOURCES } from "@/game/config/resources";
import type { NatureType, TerrainType, Tile } from "@/game/config/starter-map";

const terrainLabels: Record<TerrainType, string> = {
  water: "Water",
  sand: "Sand",
  grass: "Grass",
  forest: "Forest",
  rock: "Rock",
};

const objectLabels: Record<NatureType, string> = {
  "tree-pine": "Pine tree",
  "tree-round": "Broadleaf tree",
  bush: "Berry bush",
  "rock-small": "Small rock",
  "rock-large": "Large rock",
};

interface TileInfoProps {
  tile: Tile;
  onClose: () => void;
}

/** Details of the selected tile. */
export function TileInfo({ tile, onClose }: TileInfoProps) {
  const { object } = tile;
  return (
    <DetailsPanel
      title={terrainLabels[tile.terrain]}
      details={[
        ["Height", tile.height],
        ["Object", object ? objectLabels[object.type] : "None"],
        ...(object
          ? [
              [
                `${resourceLabels[NATURE_RESOURCES[object.type].resource]} left`,
                object.amount,
              ] as const,
            ]
          : []),
      ]}
      onClose={onClose}
    />
  );
}

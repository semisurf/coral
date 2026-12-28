import { X } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import type { NatureType, TerrainType } from "@/game/config/starter-map";
import type { SelectedTile } from "@/game/input/selection";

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
  tile: SelectedTile;
  onClose: () => void;
}

/** Details of the selected tile. */
export function TileInfo({ tile, onClose }: TileInfoProps) {
  return (
    <Panel className="w-56 flex-col items-stretch gap-1 p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">
          {terrainLabels[tile.terrain]}
        </h2>
        <IconButton
          label="Clear selection"
          tooltipSide="left"
          size="icon-sm"
          onClick={onClose}
        >
          <X />
        </IconButton>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&_dd]:text-right [&_dt]:text-muted-foreground">
        <dt>Height</dt>
        <dd>{tile.height}</dd>
        <dt>Object</dt>
        <dd>{tile.object ? objectLabels[tile.object] : "None"}</dd>
      </dl>
    </Panel>
  );
}

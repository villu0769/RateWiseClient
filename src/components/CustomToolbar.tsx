import React, { useCallback } from "react";
import { Toolbar, ToolbarButton, FilterPanelTrigger } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FilterListIcon from "@mui/icons-material/FilterList";

interface CustomToolbarProps {
  showAddButton?: boolean;
  onAddClick?: () => void;
  setFilterButtonEl: React.Dispatch<
    React.SetStateAction<HTMLButtonElement | null>
  >;
}

const CustomToolbar: React.FC<CustomToolbarProps> = ({
  showAddButton = false,
  onAddClick,
  setFilterButtonEl,
}) => {
  const handleSetFilterButtonEl = useCallback(
    (el: HTMLButtonElement | null) => {
      if (el) setFilterButtonEl(el);
    },
    [setFilterButtonEl]
  );

  return (
    <Toolbar>
      {showAddButton && onAddClick && (
        <Tooltip title="Add record">
          <ToolbarButton onClick={onAddClick}>
            <AddIcon fontSize="small" />
          </ToolbarButton>
        </Tooltip>
      )}
      <Tooltip title="Filters">
        <FilterPanelTrigger
          render={<ToolbarButton />}
          ref={handleSetFilterButtonEl}
        >
          <FilterListIcon fontSize="small" />
        </FilterPanelTrigger>
      </Tooltip>
    </Toolbar>
  );
};

export default CustomToolbar;

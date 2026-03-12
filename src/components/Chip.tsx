import React, { forwardRef } from "react";

export type ChipProps = {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
};

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ label, selected, onClick, className }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className={`chip ${selected ? "chip--selected" : ""} ${className ?? ""}`}
        onClick={onClick}
      >
        {label}
      </button>
    );
  }
);

Chip.displayName = "Chip";


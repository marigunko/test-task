import React, { useLayoutEffect, useRef, useState } from "react";
import { Chip } from "./Chip";

export type ChipItem = {
  id: string;
  label: string;
};

export type ChipListProps = {
  items: ChipItem[];
  onChangeSelectedIds?: (ids: string[]) => void;
  overflowLabel?: string;
};

export const ChipList: React.FC<ChipListProps> = ({
  items,
  onChangeSelectedIds,
  overflowLabel = "..."
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [visibleIds, setVisibleIds] = useState<string[]>(() => items.map((item) => item.id));
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const overflowButtonRef = useRef<HTMLButtonElement | null>(null);

  const registerChipRef = (id: string) => (el: HTMLButtonElement | null) => {
    if (!el) {
      chipRefs.current.delete(id);
    } else {
      chipRefs.current.set(id, el);
    }
  };

  const toggleSelected = (id: string) => {
    setSelected((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      onChangeSelectedIds?.(next);
      return next;
    });
  };

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;

      const availableWidth = container.clientWidth;
      if (availableWidth === 0) return;

      const chips = items
        .map((item) => ({
          id: item.id,
          el: chipRefs.current.get(item.id)
        }))
        .filter((x) => x.el) as { id: string; el: HTMLButtonElement }[];

      if (chips.length === 0) return;

      const overflowButtonWidth = overflowButtonRef.current?.offsetWidth ?? 40;
      const gap = 8;

      let used = 0;
      const nextVisible: string[] = [];

      chips.forEach((chip, index) => {
        const chipWidth = chip.el.offsetWidth;
        const nextUsed = index === 0 ? chipWidth : used + gap + chipWidth;

        if (nextUsed <= availableWidth) {
          used = nextUsed;
          nextVisible.push(chip.id);
        }
      });

      const hasOverflow = nextVisible.length < items.length;

      if (hasOverflow) {
        let currentUsed = used;
        while (nextVisible.length > 0 && currentUsed + gap + overflowButtonWidth > availableWidth) {
          const lastId = nextVisible[nextVisible.length - 1];
          const lastChip = chips.find((c) => c.id === lastId);
          if (!lastChip) {
            nextVisible.pop();
            continue;
          }
          const lastWidth = lastChip.el.offsetWidth;
          currentUsed -= nextVisible.length === 1 ? lastWidth : lastWidth + gap;
          nextVisible.pop();
        }
      }

      setVisibleIds(nextVisible);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [items]);

  const overflowItems = items.filter((item) => !visibleIds.includes(item.id));

  return (
    <div className="chip-list-wrapper">
      <div className="chip-list" ref={containerRef}>
        {items.map((item) => {
          const isVisible = visibleIds.includes(item.id);
          return (
            <Chip
              key={item.id}
              label={item.label}
              selected={selected.includes(item.id)}
              onClick={() => toggleSelected(item.id)}
              ref={registerChipRef(item.id) as never}
              className={isVisible ? "" : "chip--hidden-measure"}
            />
          );
        })}
        {overflowItems.length > 0 && (
          <button
            type="button"
            className="chip chip--overflow"
            ref={overflowButtonRef}
            onClick={() => setIsPopupOpen((v) => !v)}
          >
            {overflowLabel}
          </button>
        )}
      </div>
      {isPopupOpen && overflowItems.length > 0 && (
        <div className="chip-popup" onMouseLeave={() => setIsPopupOpen(false)}>
          <div className="chip-popup-inner">
            {overflowItems.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                selected={selected.includes(item.id)}
                onClick={() => toggleSelected(item.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


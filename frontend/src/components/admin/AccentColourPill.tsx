import { useState, useRef, useEffect } from "react";
import Sketch from "@uiw/react-color-sketch";
import { cn } from "@/lib/utils";

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

function isValidHex(hex: string): boolean {
  return HEX_REGEX.test(hex);
}

function getTextColour(hex: string): string {
  if (!isValidHex(hex)) return "#000000";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#000000" : "#ffffff";
}

interface AccentColourPillProps {
  colour: string;
  onChange?: (hex: string) => void;
  className?: string;
}

function toUpperHex(hex: string): string {
  return hex.toUpperCase();
}

export default function AccentColourPill({ colour, onChange, className }: AccentColourPillProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [displayColour, setDisplayColour] = useState(toUpperHex(colour));
  const [pendingColour, setPendingColour] = useState(toUpperHex(colour));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayColour(toUpperHex(colour));
    setPendingColour(toUpperHex(colour));
  }, [colour]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        // Dismiss without saving — revert pending to the last confirmed colour
        setPendingColour(displayColour);
        setShowPicker(false);
      }
    }
    if (showPicker) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPicker, displayColour]);

  function handleConfirm() {
    // Commit the pending colour: update display state and fire the mutation.
    setDisplayColour(pendingColour);
    onChange?.(pendingColour);
    setShowPicker(false);
  }

  function handleCancel() {
    // Discard — reset pending back to whatever was last confirmed.
    setPendingColour(displayColour);
    setShowPicker(false);
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-flex flex-col items-center gap-1.5", className)}
    >
      <button
        type="button"
        onClick={() => setShowPicker((p) => !p)}
        className="inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2 text-xs font-bold transition-opacity hover:opacity-90"
        style={{
          backgroundColor: displayColour,
          color: getTextColour(displayColour),
        }}
      >
        {displayColour}
      </button>
      {showPicker && (
        <div className="absolute top-full z-50 mt-1 flex flex-col items-stretch">
          <Sketch
            color={pendingColour}
            onChange={(c) => setPendingColour(c.hex.toUpperCase())}
          />
          <div className="flex gap-2 rounded-b-md border border-t-0 border-gray-200 bg-white px-3 py-2">
            <button
              type="button"
              // stopPropagation prevents the click-outside handler from also
              // firing and reverting the colour before handleConfirm runs.
              onMouseDown={(e) => e.stopPropagation()}
              onClick={handleConfirm}
              className="flex-1 rounded-md bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={handleCancel}
              className="flex-1 rounded-md bg-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

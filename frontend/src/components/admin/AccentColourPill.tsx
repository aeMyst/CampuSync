import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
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

export default function AccentColourPill({
  colour,
  onChange,
  className,
}: AccentColourPillProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(toUpperHex(colour));
  const [displayColour, setDisplayColour] = useState(toUpperHex(colour));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const upper = toUpperHex(colour);
    setDisplayColour(upper);
  }, [colour]);

  useEffect(() => {
    if (isEditing) {
      setInputValue(displayColour);
      inputRef.current?.focus();
    }
  }, [isEditing, displayColour]);

  const applyChange = () => {
    let trimmed = inputValue.trim().toUpperCase();
    if (trimmed && !trimmed.startsWith("#")) {
      trimmed = `#${trimmed}`;
    }
    if (isValidHex(trimmed)) {
      setDisplayColour(trimmed);
      // TODO: call PUT /api/universities/${id} with updated accent colour once endpoint is connected
      onChange?.(trimmed);
    } else {
      setInputValue(displayColour);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      applyChange();
    }
    if (e.key === "Escape") {
      setInputValue(displayColour);
      setIsEditing(false);
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2 text-xs font-bold transition-opacity hover:opacity-90"
        style={{
          backgroundColor: displayColour,
          color: getTextColour(displayColour),
        }}
      >
        {displayColour}
      </button>
      {isEditing && (
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value.toUpperCase())}
          onBlur={applyChange}
          onKeyDown={handleKeyDown}
          className="h-8 w-24 px-2 py-1 text-xs"
          placeholder="#000000"
        />
      )}
    </div>
  );
}

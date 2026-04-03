import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { parseICS } from "@/utils/icsParser";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

interface UploadScheduleProps {
  onUpload: (events: CalendarEvent[]) => void;
}

export default function UploadSchedule({ onUpload }: UploadScheduleProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [count, setCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".ics")) {
      setStatus("error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const events = parseICS(content);
        onUpload(events);
        setCount(events.length);
        setStatus("success");
        setTimeout(() => setStatus("idle"), 3000);
      } catch {
        setStatus("error");
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <div>
        <h2 className="font-bold text-base">Upload Your Schedule</h2>
        <p className="text-xs text-gray-400">(.ics file)</p>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 cursor-pointer transition-colors ${
          isDragging
            ? "border-university-accent bg-university-accent/10"
            : "border-university-accent/50 bg-university-accent/5 hover:bg-university-accent/10"
        }`}
      >
        <Upload className="w-8 h-8 text-gray-400" />
        <p className="text-sm font-semibold text-center text-gray-700">
          Drag and drop your .ics file here
        </p>
        <p className="text-sm text-gray-500">
          or <span className="font-bold text-gray-700">browse files</span>
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".ics"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = ""; // reset so same file can be re-uploaded
        }}
      />
      {status === "success" && (
        <p className="text-xs text-green-500 mt-1">
          ✓ {count} event{count !== 1 ? "s" : ""} added
        </p>
      )}
      {status === "error" && (
        <p className="text-xs text-red-400 mt-1">
          Invalid file. Please upload a .ics file.
        </p>
      )}
    </div>
  );
}

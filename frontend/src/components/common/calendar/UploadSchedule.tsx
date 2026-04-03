import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useImportIcs } from "@/hooks/calendar/useCalendarMutations";

export default function UploadSchedule() {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const importIcs = useImportIcs();

    const handleFile = (file: File) => {
        if (!file.name.endsWith(".ics")) {
            return;
        }
        importIcs.mutate(file);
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
                    e.target.value = "";
                }}
            />

            {importIcs.isPending && (
                <p className="text-xs text-gray-400 mt-1 animate-pulse">Importing…</p>
            )}
            {importIcs.isSuccess && (
                <p className="text-xs text-green-500 mt-1">✓ Events imported successfully</p>
            )}
            {importIcs.isError && (
                <p className="text-xs text-red-400 mt-1">Failed to import. Please try again.</p>
            )}
        </div>
    );
}
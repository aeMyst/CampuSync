import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import * as Portal from "@radix-ui/react-portal";
import { X } from "lucide-react";

interface ConfirmationModalProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "default" | "danger";
}

export default function ConfirmationModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  variant = "default",
}: ConfirmationModalProps) {
  if (!open) return null;

  const titleClass = variant === "danger" ? "text-red-600" : "text-university-accent";
  const confirmClass =
    variant === "danger"
      ? "bg-red-600 text-white border-red-600 hover:bg-red-600/90"
      : "border-university-accent text-university-accent hover:bg-university-accent/10";
  const cancelClass =
    variant === "danger"
      ? "border-gray-300 text-gray-700 hover:bg-gray-100"
      : "bg-university-accent text-white border-university-accent hover:bg-university-accent/90";

  return (
    <Portal.Root>
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4">
        <Card
          className="w-full max-w-md border-university-accent/20"
          onClick={(event) => event.stopPropagation()}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className={`text-xl ${titleClass}`}>{title}</CardTitle>
              <button
                type="button"
                className="rounded-sm text-gray-400 hover:text-gray-600"
                onClick={onCancel}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700">{message}</p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className={cancelClass}
                onClick={onCancel}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={confirmClass}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Portal.Root>
  );
}
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ConfirmationModalProps {
  open: boolean;
  title: string;
  message: string;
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
      ? "border-red-500 text-red-500 hover:bg-red-500/10"
      : "border-university-accent text-university-accent hover:bg-university-accent/10";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <Card
        className="w-full max-w-md border-university-accent/20"
        onClick={(event) => event.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className={`text-xl ${titleClass}`}>{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-700">{message}</p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent"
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
  );
}
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ConfirmationModalProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <Card
        className="w-full max-w-md border-university-accent/20"
        onClick={(event) => event.stopPropagation()}
      >
        <CardHeader>
          <CardTitle className="text-xl text-university-accent">{title}</CardTitle>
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
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent hover:bg-university-accent/10"
              onClick={onConfirm}
            >
              Confirm
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export default function VideoModal({ isOpen, onClose, title }: VideoModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full" data-testid="modal-video">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Watch our step-by-step installation guide to learn how to properly install your memorial stone.
          </DialogDescription>
        </DialogHeader>
        <div className="aspect-video w-full bg-slate-100 rounded-lg flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-lg font-semibold">Installation Video</h3>
            <p className="text-slate-600 max-w-md mx-auto">
              This step-by-step video guide shows you exactly how to install your memorial stone. 
              The process is simple and can be completed in just a few steps with basic tools.
            </p>
            <div className="bg-slate-50 p-4 rounded-lg text-left max-w-lg mx-auto">
              <h4 className="font-medium mb-2">What you'll need:</h4>
              <ul className="text-sm space-y-1 text-slate-600">
                <li>• Spade for digging</li>
                <li>• Level tool</li>
                <li>• Sand for leveling base</li>
                <li>• Water for cleaning</li>
              </ul>
            </div>
            <p className="text-sm text-slate-500">
              Video coming soon - detailed installation guide available with your order
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
import { useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import installationVideo from "@assets/DIY Installation Video_1758968858423.mp4";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export default function VideoModal({ isOpen, onClose, title }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isOpen && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full" data-testid="modal-video">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Watch our step-by-step installation guide to learn how to properly install your memorial stone.
          </DialogDescription>
        </DialogHeader>
        <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
          <video
            ref={videoRef}
            className="w-full h-full"
            controls
            preload="metadata"
            playsInline
            data-testid="video-installation"
          >
            <source src={installationVideo} type="video/mp4" />
            <p className="text-white p-4">
              Your browser does not support the video tag. 
              <a href={installationVideo} download className="underline ml-2">
                Download the installation video instead
              </a>
            </p>
          </video>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg mt-4">
          <h4 className="font-medium mb-2">What you'll need:</h4>
          <ul className="text-sm space-y-1 text-slate-600">
            <li>• Spade for digging</li>
            <li>• Level tool</li>
            <li>• Sand for leveling base</li>
            <li>• Water for cleaning</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
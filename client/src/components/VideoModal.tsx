import { useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import installationVideo from "@assets/DIY Installation Video_1758968858423.mp4";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export default function VideoModal({ isOpen, onClose, title }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { t } = useLanguage();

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
            {t('homepage.videoModal.description')}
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
              {t('homepage.videoModal.downloadFallback')} 
              <a href={installationVideo} download className="underline ml-2">
                {t('homepage.videoModal.downloadLink')}
              </a>
            </p>
          </video>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg mt-4">
          <h4 className="font-medium mb-2">{t('homepage.videoModal.toolsNeeded')}</h4>
          <ul className="text-sm space-y-1 text-slate-600">
            <li>• {t('homepage.videoModal.tools.spade')}</li>
            <li>• {t('homepage.videoModal.tools.level')}</li>
            <li>• {t('homepage.videoModal.tools.sand')}</li>
            <li>• {t('homepage.videoModal.tools.concrete')}</li>
            <li>• {t('homepage.videoModal.tools.water')}</li>
            <li>• {t('homepage.videoModal.tools.pins')}</li>
            <li>• {t('homepage.videoModal.tools.glue')}</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
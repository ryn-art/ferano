import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ImageModalProps {
  src: string;
  alt: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ImageModal({ src, alt, isOpen, onClose }: ImageModalProps) {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-2 md:p-4"
      onClick={onClose}
      data-testid="image-modal-overlay"
    >
      <div className="relative w-full h-full max-w-[95vw] max-h-[95vh] md:max-w-[90vw] md:max-h-[90vh] flex items-center justify-center">
        <Button
          variant="outline"
          size="icon"
          className="absolute top-2 right-2 md:-top-2 md:-right-2 z-10 bg-white hover:bg-gray-100 border-white shadow-lg"
          onClick={onClose}
          data-testid="button-close-modal"
        >
          <X className="h-4 w-4" />
        </Button>
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          data-testid="modal-image"
        />
      </div>
    </div>
  );
}

export function useImageModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState("");
  const [imageAlt, setImageAlt] = useState("");

  const openModal = (src: string, alt: string) => {
    setImageSrc(src);
    setImageAlt(alt);
    setIsOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsOpen(false);
    setImageSrc("");
    setImageAlt("");
    document.body.style.overflow = 'unset';
  };

  return {
    isOpen,
    imageSrc,
    imageAlt,
    openModal,
    closeModal,
  };
}
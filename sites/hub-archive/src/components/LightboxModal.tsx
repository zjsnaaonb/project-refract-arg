import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { EvidencePhoto } from '../data/snapshots.ts';
import { ArchivalArtwork } from './ArchivalArtwork.tsx';

interface LightboxModalProps {
  art: EvidencePhoto | null;
  onClose: () => void;
}

/**
 * Fullscreen archival artwork viewer rendered into document.body via a Portal
 * so ancestor transforms/animations never hijack fixed viewport positioning.
 */
export const LightboxModal: React.FC<LightboxModalProps> = ({ art, onClose }) => {
  useEffect(() => {
    if (!art) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [art, onClose]);

  if (!art) return null;

  return createPortal(
    <div
      className="apple-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={art.title}
      onClick={onClose}
    >
      <div className="apple-lightbox-dialog card-pop" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lightbox-close-btn"
          onClick={onClose}
          aria-label="关闭大图"
        >
          <X size={18} />
        </button>
        <div className="lightbox-svg-stage">
          <ArchivalArtwork id={art.id} />
        </div>
        <div className="lightbox-caption">
          <strong>{art.title}</strong>
          <span>{art.caption}</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

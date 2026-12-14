import React from 'react';
import { BreakwaterArtwork } from './artworks/BreakwaterArtwork.tsx';
import { CorridorArtwork } from './artworks/CorridorArtwork.tsx';
import { LedgerArtwork } from './artworks/LedgerArtwork.tsx';
import { RefractPrismArtwork } from './artworks/RefractPrismArtwork.tsx';

export type ArtworkId =
  | 'photo-breakwater-2004'
  | 'photo-corridor-2019'
  | 'photo-ledger-1996'
  | 'photo-desk-lchen';

interface ArchivalArtworkProps {
  id: ArtworkId;
  className?: string;
}

/**
 * Dispatcher for the four intricate, museum-grade vector SVG artworks of 《白汐折镜》.
 */
export const ArchivalArtwork: React.FC<ArchivalArtworkProps> = ({ id, className = '' }) => {
  switch (id) {
    case 'photo-breakwater-2004':
      return <BreakwaterArtwork className={className} />;
    case 'photo-corridor-2019':
      return <CorridorArtwork className={className} />;
    case 'photo-ledger-1996':
      return <LedgerArtwork className={className} />;
    case 'photo-desk-lchen':
      return <RefractPrismArtwork className={className} />;
  }
};

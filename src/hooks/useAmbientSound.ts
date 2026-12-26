"use client";

import { useAmbientSoundContext } from "@/components/audio/AmbientSoundProvider";

/**
 * Shared hook to read & control VYBORA's optional voxel ambient soundtrack
 * and register active video/voice media sources for automatic muting.
 */
export function useAmbientSound() {
  return useAmbientSoundContext();
}

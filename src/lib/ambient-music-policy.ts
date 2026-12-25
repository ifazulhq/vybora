/**
 * Pure audio arbitration helpers for VYBORA's optional ambient voxel soundtrack.
 * Ensures background music always yields to video/voice/embed audio.
 */

export interface MediaAudioSnapshot {
  tagName: string;
  paused: boolean;
  ended: boolean;
  muted: boolean;
  volume: number;
  hasLiveAudioTrack: boolean;
}

/**
 * Returns true if ambient background music should be silenced right now.
 */
export function shouldMuteAmbientForMedia(
  soundEnabled: boolean,
  activeSourceCount: number
): boolean {
  return soundEnabled && activeSourceCount > 0;
}

/**
 * Determines whether a YouTube player state should silence ambient music.
 * YouTube PlayerState.PLAYING === 1.
 */
export function shouldYouTubeMuteAmbient(
  playerState: number | null,
  isMuted: boolean,
  volume: number
): boolean {
  if (playerState !== 1) return false;
  if (isMuted) return false;
  return volume > 0;
}

/**
 * Determines whether a native HTML <audio> or <video> element is actively
 * emitting original sound and should auto-mute background music.
 */
export function shouldDomMediaMuteAmbient(media: MediaAudioSnapshot): boolean {
  const tag = media.tagName.toUpperCase();
  if (tag !== "AUDIO" && tag !== "VIDEO") return false;
  if (media.paused || media.ended || media.muted || media.volume <= 0) {
    return false;
  }
  if (tag === "VIDEO" && !media.hasLiveAudioTrack) {
    return false;
  }
  return true;
}

/**
 * Original peaceful voxel-inspired chord palette (Hz).
 * Original progression: Fmaj7 -> G6 -> Em7 -> Am9 -> Dm9 -> Cmaj9
 */
export const VOXEL_CHORD_PROGRESSION: ReadonlyArray<{
  pad: readonly [number, number, number];
  arpeggio: readonly number[];
}> = [
  { pad: [174.61, 220.0, 261.63], arpeggio: [349.23, 440.0, 523.25, 659.25] }, // Fmaj7
  { pad: [196.0, 246.94, 329.63], arpeggio: [392.0, 493.88, 587.33, 659.25] }, // G6
  { pad: [164.81, 246.94, 293.66], arpeggio: [329.63, 392.0, 493.88, 587.33] }, // Em7
  { pad: [220.0, 261.63, 329.63], arpeggio: [440.0, 523.25, 659.25, 493.88] }, // Am9
  { pad: [146.83, 220.0, 261.63], arpeggio: [293.66, 349.23, 440.0, 523.25] }, // Dm9
  { pad: [130.81, 196.0, 246.94], arpeggio: [261.63, 329.63, 392.0, 493.88] }, // Cmaj9
];

/**
 * Sparkling ascending voxel chime played when ambient sound turns ON (Hz).
 */
export const SOUND_ON_CHIME_HZ: readonly number[] = [523.25, 659.25, 783.99, 1046.5];

/**
 * Gentle descending wooden pop played when ambient sound turns OFF (Hz).
 */
export const SOUND_OFF_CHIME_HZ: readonly number[] = [392.0, 261.63];

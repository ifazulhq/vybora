/**
 * Original Neon Nexus voxel avatar catalog stored locally in /public/avatars/.
 * Zero external tracking URLs or copyrighted characters.
 */

export interface CatalogAvatar {
  id: string;
  label: string;
  accent: string;
  src: string;
}

export const AVATAR_CATALOG: readonly CatalogAvatar[] = [
  { id: "void-explorer", label: "Void Explorer", accent: "#914CFF", src: "/avatars/void-explorer.svg" },
  { id: "cyan-nomad", label: "Cyan Nomad", accent: "#00D5FF", src: "/avatars/cyan-nomad.svg" },
  { id: "pink-synth", label: "Pink Synth", accent: "#FF4FC8", src: "/avatars/pink-synth.svg" },
  { id: "gold-monarch", label: "Gold Monarch", accent: "#FFD23F", src: "/avatars/gold-monarch.svg" },
  { id: "mint-droid", label: "Mint Droid", accent: "#2CE59B", src: "/avatars/mint-droid.svg" },
  { id: "prism-mage", label: "Prism Mage", accent: "#914CFF", src: "/avatars/prism-mage.svg" },
  { id: "star-cat", label: "Star Cat", accent: "#FF4FC8", src: "/avatars/star-cat.svg" },
  { id: "nova-fox", label: "Nova Fox", accent: "#FFD23F", src: "/avatars/nova-fox.svg" },
  { id: "obsidian-knight", label: "Obsidian Knight", accent: "#00D5FF", src: "/avatars/obsidian-knight.svg" },
  { id: "solar-panda", label: "Solar Panda", accent: "#2CE59B", src: "/avatars/solar-panda.svg" },
  { id: "jade-owl", label: "Jade Owl", accent: "#2CE59B", src: "/avatars/jade-owl.svg" },
  { id: "aurora-ghost", label: "Aurora Phantom", accent: "#00D5FF", src: "/avatars/aurora-ghost.svg" },
] as const;

export const CATALOG_AVATAR_PATHS: ReadonlySet<string> = new Set(
  AVATAR_CATALOG.map((avatar) => avatar.src)
);

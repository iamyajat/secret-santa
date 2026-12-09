export interface CritterProfile {
  id: string;
  name: string;
  species: string;
  tagline: string;
  image: string;
  accentBg: string;
  pinColor: string;
}

export const CRITTERS: CritterProfile[] = [
  {
    id: "barnaby-bear",
    name: "Barnaby Bear",
    species: "Bear",
    tagline: "Chief Cocoa Taster & Hug Expert",
    image: "/art/critters/bear.jpg",
    accentBg: "#E3F2EE",
    pinColor: "#C94A4A",
  },
  {
    id: "pip-bunny",
    name: "Pip the Bunny",
    species: "Bunny",
    tagline: "Earmuff Enthusiast & Ribbon Tier",
    image: "/art/critters/bunny.jpg",
    accentBg: "#FBE6E6",
    pinColor: "#3D6B4E",
  },
  {
    id: "ollie-fox",
    name: "Ollie the Fox",
    species: "Fox",
    tagline: "Clever Clue-Dropper & Scarf Collector",
    image: "/art/critters/fox.jpg",
    accentBg: "#FDF1D6",
    pinColor: "#E5A93B",
  },
  {
    id: "mimi-kitty",
    name: "Mimi the Kitty",
    species: "Kitty",
    tagline: "Professional Box-Inspector",
    image: "/art/critters/kitty.jpg",
    accentBg: "#EFE8F8",
    pinColor: "#C94A4A",
  },
  {
    id: "rascal-raccoon",
    name: "Rascal Raccoon",
    species: "Raccoon",
    tagline: "Machine Crank Mechanic & Candy Thief",
    image: "/art/critters/raccoon.jpg",
    accentBg: "#E2F1E8",
    pinColor: "#3D6B4E",
  },
  {
    id: "pippin-hamster",
    name: "Pippin Hamster",
    species: "Hamster",
    tagline: "Tiny Helper with Big Holiday Spirit",
    image: "/art/critters/hamster.jpg",
    accentBg: "#E3F0FB",
    pinColor: "#E5A93B",
  },
  {
    id: "rudy-reindeer",
    name: "Rudy Reindeer",
    species: "Reindeer",
    tagline: "Jingle-Bell Express Delivery",
    image: "/art/critters/reindeer.jpg",
    accentBg: "#FDECE2",
    pinColor: "#C94A4A",
  },
  {
    id: "hazel-hedgehog",
    name: "Hazel Hedgehog",
    species: "Hedgehog",
    tagline: "Keeper of Secret Wax-Sealed Letters",
    image: "/art/critters/hedgehog.jpg",
    accentBg: "#FBF5D9",
    pinColor: "#3D6B4E",
  },
];

export const DEFAULT_CRITTER_ID = CRITTERS[0].id;

export function getCritter(id?: string | null): CritterProfile {
  return CRITTERS.find((c) => c.id === id) ?? CRITTERS[0];
}

export function getRandomCritterId(): string {
  return CRITTERS[Math.floor(Math.random() * CRITTERS.length)].id;
}

const FESTIVE_WORDS = [
  "HOLLY",
  "COCOA",
  "FROST",
  "JINGLE",
  "TINSEL",
  "MITTEN",
  "GINGER",
  "COOKIE",
  "SLEIGH",
  "SPARK",
  "PINE",
  "CHIMNEY",
  "SNOWY",
  "RIBBON",
  "CANDY",
  "STARRY",
];

export function generateCabinCode(): string {
  const word = FESTIVE_WORDS[Math.floor(Math.random() * FESTIVE_WORDS.length)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${word}-${num}`;
}

export const WISHLIST_PROMPTS = [
  "Coziest winter treat or drink?",
  "Favorite color or aesthetic?",
  "A tiny everyday luxury I'd love?",
  "Hobbies or obsessions right now?",
];

export const GIFT_STATUS_META = {
  IDEA: {
    label: "Brainstorming Ideas",
    shortLabel: "Thinking",
    santaHint: "Your Secret Santa is plotting something cozy...",
    color: "#F9DC8C",
  },
  BOUGHT: {
    label: "Gift Picked!",
    shortLabel: "Picked",
    santaHint: "Your Secret Santa has picked out your gift!",
    color: "#B8E0D2",
  },
  WRAPPED: {
    label: "Wrapped & Ready!",
    shortLabel: "Wrapped",
    santaHint: "Your Secret Santa has wrapped your gift with a bow!",
    color: "#F4C2C2",
  },
  DELIVERED: {
    label: "Delivered to Tree!",
    shortLabel: "Delivered",
    santaHint: "Your Secret Santa's gift is ready for Gift Day!",
    color: "#A8D5BA",
  },
} as const;

export type GiftStatusKey = keyof typeof GIFT_STATUS_META;

export const brand = "Avara",
  city = "Visakhapatnam";
export const contact = {
  phone: "",
  email: "",
  whatsapp: "",
  map: "",
  address: "",
  embed: "",
  socials: {} as Record<string, string>,
};

export const projects = [
  {
    id: "horizon",
    name: "The Horizon",
    photo: "sky",
    type: "High-rise apartments",
    detail:
      "Look past the planted balconies to the hills beyond Visakhapatnam. Bronze fins shade the windows and cast long shadows across pale stone.",
    features: "Planted terraces · Landscaped podium",
    status: "Concept",
    brochure: "",
  },
  {
    id: "grove",
    name: "The Grove",
    photo: "garden",
    type: "Courtyard apartments",
    detail:
      "The way home runs through a garden. Apartments face a quiet courtyard, with terracotta screens that filter morning light and shelter balconies from view.",
    features: "Garden walks · Shared courtyard",
    status: "Concept",
    brochure: "",
  },
];
export const pictures = [
  ["facade", "Sunlight on planted balconies", "Architecture"],
  ["walk", "A sheltered walk along the courtyard", "Gardens"],
  ["room", "The living room at dusk", "Interiors"],
  ["sky", "The Horizon overlooking the bay", "Architecture"],
  ["garden", "The Grove garden path", "Gardens"],
  ["terrace", "A terrace facing the bay", "Interiors"],
];
export type Home = {
  slug: string;
  name: string;
  project?: string;
  type?: string;
  location?: string;
  photos: string[];
  description: string;
  featured?: boolean;
  status?: string;
  availability?: string;
  configuration?: string;
  area?: number;
  specs?: Record<string, string>;
  plans?: { label: string; src: string }[];
  amenities?: string[];
  tour?: string;
  video?: string;
  interactivePlan?: string;
  nearby?: string;
  map?: string;
  embed?: string;
  brochure?: string;
};
const inventory: Home[] = [
  {
    slug: "terrace-home",
    name: "The Terrace Home",
    project: "horizon",
    featured: true,
    photos: ["terrace", "room", "sky", "facade"],
    description:
      "A covered terrace extends the living space outdoors. This concept explores how a deep balcony can screen the afternoon sun while keeping views open towards the hills.",
  },
  {
    slug: "garden-home",
    name: "The Garden Home",
    project: "grove",
    featured: true,
    photos: ["garden", "walk", "grove-close"],
    description:
      "The garden path and shaded entrance guide this courtyard apartment concept. Planting softens the transition between shared walkways and the privacy of home.",
  },
  {
    slug: "sunset-home",
    name: "The Sunset Home",
    project: "horizon",
    featured: true,
    photos: ["room", "facade", "sky"],
    description:
      "This apartment study puts the living room at the centre of the home. Wide openings bring daylight across the seating area and connect the room to a sheltered balcony.",
  },
];
export const homes = inventory.map((h) => {
  const parent = projects.find((p) => p.id === h.project);
  return {
    ...h,
    parent,
    type: h.type || parent?.type.replace(/s$/, "") || "",
    location: h.location || city,
    status: h.status || parent?.status,
    brochure: h.brochure || parent?.brochure,
  };
});
export type Property = (typeof homes)[number];

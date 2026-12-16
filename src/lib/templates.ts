// The 12 IdentityOS templates. Each is a genuinely different design preset.

export type TemplateId =
  | "the-executive"
  | "the-minimalist"
  | "the-creative"
  | "the-developer"
  | "the-founder"
  | "the-photographer"
  | "the-academic"
  | "the-consultant"
  | "the-creator"
  | "the-editorial"
  | "the-modern-dark"
  | "the-luxury-portfolio";

export type TemplateCategory =
  | "Professional"
  | "Creative"
  | "Minimal"
  | "Bold"
  | "Editorial";

export type TemplateTheme = {
  accentColor: string;
  layout: "classic" | "minimal" | "editorial" | "dark" | "bold";
  font: "sans" | "serif" | "mono";
  radius: string;
  bgStyle: "plain" | "paper" | "soft" | "dark";
};

export type Template = {
  id: TemplateId;
  name: string;
  description: string;
  category: TemplateCategory;
  theme: TemplateTheme;
  /** A short visual preview hint for the picker card */
  preview: {
    bg: string;
    fg: string;
    accent: string;
  };
};

export const TEMPLATES: Template[] = [
  {
    id: "the-executive",
    name: "The Executive",
    description: "For senior leaders and executives. Sharp, authoritative, serif-driven.",
    category: "Professional",
    theme: {
      accentColor: "#1A1A1A",
      layout: "classic",
      font: "serif",
      radius: "0px",
      bgStyle: "plain",
    },
    preview: { bg: "#FFFFFF", fg: "#171717", accent: "#1A1A1A" },
  },
  {
    id: "the-minimalist",
    name: "The Minimalist",
    description: "Just you and your work. Centered, spacious, nothing extra.",
    category: "Minimal",
    theme: {
      accentColor: "#171717",
      layout: "minimal",
      font: "sans",
      radius: "0px",
      bgStyle: "plain",
    },
    preview: { bg: "#F9F9F8", fg: "#171717", accent: "#171717" },
  },
  {
    id: "the-creative",
    name: "The Creative",
    description: "For designers and artists. Playful violet accent, soft corners, expressive.",
    category: "Creative",
    theme: {
      accentColor: "#7657F6",
      layout: "classic",
      font: "sans",
      radius: "24px",
      bgStyle: "soft",
    },
    preview: { bg: "#F0ECFF", fg: "#171717", accent: "#7657F6" },
  },
  {
    id: "the-developer",
    name: "The Developer",
    description: "For engineers. Monospace type, code-like structure, minimal decoration.",
    category: "Professional",
    theme: {
      accentColor: "#16865B",
      layout: "classic",
      font: "mono",
      radius: "4px",
      bgStyle: "plain",
    },
    preview: { bg: "#FFFFFF", fg: "#171717", accent: "#16865B" },
  },
  {
    id: "the-founder",
    name: "The Founder",
    description: "For entrepreneurs. Bold, direct, violet accent, modern energy.",
    category: "Bold",
    theme: {
      accentColor: "#7657F6",
      layout: "classic",
      font: "sans",
      radius: "12px",
      bgStyle: "plain",
    },
    preview: { bg: "#FFFFFF", fg: "#171717", accent: "#7657F6" },
  },
  {
    id: "the-photographer",
    name: "The Photographer",
    description: "For photographers. Gallery-first, dark background, work shines.",
    category: "Creative",
    theme: {
      accentColor: "#D99A35",
      layout: "dark",
      font: "sans",
      radius: "0px",
      bgStyle: "dark",
    },
    preview: { bg: "#101114", fg: "#F8F8F6", accent: "#D99A35" },
  },
  {
    id: "the-academic",
    name: "The Academic",
    description: "For researchers and academics. Serif, paper-like, citation-ready.",
    category: "Editorial",
    theme: {
      accentColor: "#1A1A1A",
      layout: "editorial",
      font: "serif",
      radius: "2px",
      bgStyle: "paper",
    },
    preview: { bg: "#F4F1EC", fg: "#171717", accent: "#1A1A1A" },
  },
  {
    id: "the-consultant",
    name: "The Consultant",
    description: "For consultants and advisors. Confident, professional, trustworthy.",
    category: "Professional",
    theme: {
      accentColor: "#7657F6",
      layout: "classic",
      font: "sans",
      radius: "8px",
      bgStyle: "plain",
    },
    preview: { bg: "#FFFFFF", fg: "#171717", accent: "#7657F6" },
  },
  {
    id: "the-creator",
    name: "The Creator",
    description: "For content creators. Bold accent, soft background, personality-forward.",
    category: "Creative",
    theme: {
      accentColor: "#D94B55",
      layout: "classic",
      font: "sans",
      radius: "24px",
      bgStyle: "soft",
    },
    preview: { bg: "#FFE8EA", fg: "#171717", accent: "#D94B55" },
  },
  {
    id: "the-editorial",
    name: "The Editorial",
    description: "Magazine-inspired. Serif headlines, generous whitespace, refined.",
    category: "Editorial",
    theme: {
      accentColor: "#171717",
      layout: "editorial",
      font: "serif",
      radius: "0px",
      bgStyle: "plain",
    },
    preview: { bg: "#FFFFFF", fg: "#171717", accent: "#171717" },
  },
  {
    id: "the-modern-dark",
    name: "The Modern Dark",
    description: "Dark and confident. For developers, product people, design technologists.",
    category: "Bold",
    theme: {
      accentColor: "#7657F6",
      layout: "dark",
      font: "sans",
      radius: "12px",
      bgStyle: "dark",
    },
    preview: { bg: "#101114", fg: "#F8F8F6", accent: "#7657F6" },
  },
  {
    id: "the-luxury-portfolio",
    name: "The Luxury Portfolio",
    description: "Refined gold accent, serif type, sharp corners. For high-end work.",
    category: "Editorial",
    theme: {
      accentColor: "#D99A35",
      layout: "editorial",
      font: "serif",
      radius: "0px",
      bgStyle: "paper",
    },
    preview: { bg: "#F4F1EC", fg: "#171717", accent: "#D99A35" },
  },
];

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Professional",
  "Creative",
  "Minimal",
  "Bold",
  "Editorial",
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
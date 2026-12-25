
export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
  "Federal Capital Territory",
] as const;

export type AccountTab = "personal" | "address" | "pickers" | "support";

export const ACCOUNT_NAV: { id: AccountTab; label: string }[] = [
  { id: "personal", label: "Personal Information" },
  { id: "address", label: "Manage Address" },
  { id: "pickers", label: "My Pickers" },
  { id: "support", label: "Support & Help" },
];

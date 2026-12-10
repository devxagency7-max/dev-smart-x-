export const ADMIN_TABS = [
  "overview",
  "leads",
  "settings",
  "config",
  "projects",
  "services",
  "clients",
  "products",
  "blog",
  "testimonials",
  "team",
] as const;

export type AdminTab = (typeof ADMIN_TABS)[number];

export function isAdminTab(value: string | null): value is AdminTab {
  return !!value && (ADMIN_TABS as readonly string[]).includes(value);
}

export const productRoles = {
  'Vast CMS': ['CE', 'Distributor'],
  'Vast Connect': ['Customer', 'CustomerPoint'],
} as const;

export type Product = keyof typeof productRoles;
export type AppRole = (typeof productRoles)[Product][number];

export function roleLabel(role: AppRole) {
  return role === 'CustomerPoint' ? 'Customer Point' : role;
}

export function allowsRole(product: Product, role: unknown): role is AppRole {
  return productRoles[product].some(candidate => candidate === role);
}

export function parseRole(value: unknown): AppRole | undefined {
  if (typeof value !== 'string') return;
  const key = value.trim().toLowerCase().replace(/[ _-]/g, '');
  return Object.values(productRoles).flat().find(role => role.toLowerCase() === key);
}

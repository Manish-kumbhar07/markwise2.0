export const WORKSPACE_ROLES = [
  'OWNER',
  'CONTENT_CREATOR',
  'BRAND_REVIEWER',
  'LEGAL_REVIEWER',
  'PUBLISHER',
  'VIEWER',
] as const;

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export function normalizeWorkspaceRole(value: string | null | undefined): WorkspaceRole {
  return WORKSPACE_ROLES.includes(value as WorkspaceRole)
    ? (value as WorkspaceRole)
    : 'VIEWER';
}

export function canApproveContent(role: WorkspaceRole): boolean {
  return role === 'OWNER' || role === 'BRAND_REVIEWER' || role === 'LEGAL_REVIEWER';
}

export function canManageGovernance(role: WorkspaceRole): boolean {
  return role === 'OWNER' || role === 'BRAND_REVIEWER' || role === 'LEGAL_REVIEWER';
}

export function roleLabel(role: WorkspaceRole): string {
  return role
    .split('_')
    .map((part) => `${part.slice(0, 1)}${part.slice(1).toLowerCase()}`)
    .join(' ');
}

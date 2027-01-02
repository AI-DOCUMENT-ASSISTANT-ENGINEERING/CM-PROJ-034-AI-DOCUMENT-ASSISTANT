export interface WorkspaceProfile {
  displayName: string;
  role: string;
  avatarDataUrl?: string;
}

export const DEFAULT_WORKSPACE_PROFILE: WorkspaceProfile = {
  displayName: "Elena Brooks",
  role: "ProofPage Reviewer Workspace",
};

export function isWorkspaceProfile(value: unknown): value is WorkspaceProfile {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.displayName === "string" &&
    typeof profile.role === "string" &&
    (profile.avatarDataUrl === undefined ||
      (typeof profile.avatarDataUrl === "string" &&
        /^data:image\/(jpeg|png|webp);base64,/.test(profile.avatarDataUrl)))
  );
}

export function getProfileInitials(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "U";
  return words.length === 1
    ? words[0].slice(0, 2).toUpperCase()
    : `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

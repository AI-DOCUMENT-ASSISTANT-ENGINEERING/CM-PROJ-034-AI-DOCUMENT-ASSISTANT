"use client";

import Image from "next/image";
import type { WorkspaceProfile } from "../types/profile";
import { getProfileInitials } from "../types/profile";

interface ProfileAvatarProps {
  profile: WorkspaceProfile;
  size: "small" | "large";
  className?: string;
}

const SIZE_CLASSES = {
  small: "h-10 w-10 text-xs ring-2",
  large: "h-16 w-16 text-base ring-4",
} as const;

export function ProfileAvatar({ profile, size, className = "" }: ProfileAvatarProps) {
  const sizeInPixels = size === "large" ? 64 : 40;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dcd8f7] font-semibold text-[#514694] ring-white/80 ${SIZE_CLASSES[size]} ${className}`}
    >
      {profile.avatarDataUrl ? (
        <Image
          src={profile.avatarDataUrl}
          alt=""
          fill
          sizes={`${sizeInPixels}px`}
          unoptimized
          className="object-cover"
        />
      ) : (
        <span>{getProfileInitials(profile.displayName)}</span>
      )}
    </span>
  );
}

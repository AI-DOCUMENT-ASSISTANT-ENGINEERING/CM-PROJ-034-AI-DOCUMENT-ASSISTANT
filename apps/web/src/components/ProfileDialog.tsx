"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, X } from "lucide-react";
import type { WorkspaceProfile } from "../types/profile";
import { AnimatedReveal } from "./reactbits/ReactBits";
import { ProfileAvatar } from "./ProfileAvatar";

const MAX_AVATAR_BYTES = 512 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ProfileDialogProps {
  profile: WorkspaceProfile;
  onClose: () => void;
  onSave: (profile: WorkspaceProfile) => boolean;
}

export function ProfileDialog({ profile, onClose, onSave }: ProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(profile);
  const [avatarError, setAvatarError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Profile photos must be 512 KB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const avatarDataUrl = reader.result;
      if (typeof avatarDataUrl !== "string" || !avatarDataUrl.startsWith("data:image/")) {
        setAvatarError("The selected image could not be loaded.");
        return;
      }
      setDraft((current) => ({ ...current, avatarDataUrl }));
      setAvatarError("");
    };
    reader.onerror = () => setAvatarError("The selected image could not be read.");
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextProfile = {
      ...draft,
      displayName: draft.displayName.trim(),
      role: draft.role.trim(),
    };
    if (!nextProfile.displayName || !nextProfile.role) return;
    if (onSave(nextProfile)) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="profile-dialog-title"
      aria-describedby="profile-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="profile-dialog"
    >
      <AnimatedReveal className="w-full">
      <section className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] border border-[#e4ddd7] bg-[#fcf9f7] shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#e4ddd7] px-6 py-5">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#857f79]">
              Workspace settings
            </p>
            <h2 id="profile-dialog-title" className="font-display text-xl font-semibold text-[#171615]">
              Edit profile
            </h2>
            <p id="profile-dialog-description" className="mt-1 text-sm text-[#5c5752]">
              Update how your profile appears in this workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#5c5752] hover:bg-[#f1ebe6] hover:text-[#171615]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <div className="flex items-center gap-4">
            <ProfileAvatar profile={draft} size="large" className="ring-[#e9e4de]" />
            <div className="space-y-1.5">
              <label
                htmlFor="profile-photo"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e4ddd7] bg-white px-3.5 py-2 text-xs font-semibold text-[#171615] transition-colors hover:bg-[#f7f3ef]"
              >
                <Camera className="h-3.5 w-3.5" />
                Change photo
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="sr-only"
              />
              <p className="text-[11px] text-[#857f79]">JPG, PNG, or WebP · up to 512 KB</p>
              {draft.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft((current) => ({ ...current, avatarDataUrl: undefined }));
                    setAvatarError("");
                  }}
                  className="text-[11px] font-medium text-[#76594e] underline underline-offset-2"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          {avatarError && (
            <p role="alert" className="rounded-xl bg-[#fdf2f4] px-3 py-2 text-xs text-[#8a1c31]">
              {avatarError}
            </p>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-[#45403b]">
                Display name
              </label>
              <input
                id="profile-name"
                value={draft.displayName}
                onChange={(event) => setDraft((current) => ({ ...current, displayName: event.target.value }))}
                required
                maxLength={60}
                autoComplete="name"
                autoFocus
                className="w-full rounded-xl border border-[#d8cfc7] bg-white px-3.5 py-2.5 text-sm text-[#171615] placeholder:text-[#857f79] focus:border-[#171615] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-role" className="mb-1.5 block text-xs font-semibold text-[#45403b]">
                Role or workspace label
              </label>
              <input
                id="profile-role"
                value={draft.role}
                onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value }))}
                required
                maxLength={80}
                className="w-full rounded-xl border border-[#d8cfc7] bg-white px-3.5 py-2.5 text-sm text-[#171615] placeholder:text-[#857f79] focus:border-[#171615] focus:outline-none"
              />
            </div>
          </div>

          <p className="rounded-xl bg-[#f1ebe6] px-3.5 py-3 text-xs leading-relaxed text-[#5c5752]">
            Profile details are saved only in this browser and are not synced to an account or backend.
          </p>

          <footer className="flex justify-end gap-2 border-t border-[#e4ddd7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#5c5752] hover:bg-[#f1ebe6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#171615] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2c2a28]"
            >
              Save profile
            </button>
          </footer>
        </form>
      </section>
      </AnimatedReveal>
    </dialog>
  );
}

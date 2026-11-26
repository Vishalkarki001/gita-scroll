"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, KeyRound, Loader2, Trash2, X } from "lucide-react";
import { changePassword, deleteAccount, updateProfile, useAccount, type ProfileError } from "@/lib/account";
import { checkNewPassword, checkPhoto, MAX_NAME } from "@/lib/auth-validation";
import { useI18n } from "@/i18n/client";
import type { Dict } from "@/i18n/dictionaries";
import { formErrorText } from "@/components/auth/errors";
import { FormError, PasswordField, primaryButton, secondaryButton, TextField } from "@/components/auth/Fields";
import { Avatar } from "./Avatar";

function profileErrorText(err: ProfileError, t: Dict): string {
  switch (err) {
    case "photoRead":
      return t.account.errPhotoRead;
    case "upload":
      return t.account.errUpload;
    case "save":
    case "signedOut":
      return t.account.errSave;
    default:
      return formErrorText(err, t.auth, t.account);
  }
}

/** Bottom sheet: name + photo, change password (email accounts), delete account. */
export function ProfileSheet({ onClose }: { onClose: () => void }) {
  const account = useAccount();
  const { t } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (account.status !== "signedIn") return null;
  const me = account.account;

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md items-end" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button type="button" aria-label={t.common.close} className="absolute inset-0 bg-ink/45" onClick={onClose} />
      <div className="sheet-enter paper pb-safe scroll-area relative max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border-t border-line px-6 pt-3 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-center justify-between">
          <h2 id="profile-title" className="font-display text-2xl">
            {t.account.profileTitle}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.common.close} className="-mr-2 rounded-full p-2 text-muted hover:bg-surface-2">
            <X size={20} aria-hidden />
          </button>
        </div>

        <ProfileForm key={me.id} name={me.name ?? ""} avatarUrl={me.avatarUrl} label={me.name || me.email} />

        <hr className="my-7 border-line" />
        {me.provider === "email" ? <PasswordForm /> : <p className="text-sm text-muted">{t.account.googleNoPassword}</p>}

        <hr className="my-7 border-line" />
        <DeleteAccount />
      </div>
    </div>
  );
}

function ProfileForm({ name: initialName, avatarUrl, label }: { name: string; avatarUrl: string | null; label: string }) {
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  // undefined = keep current photo, null = remove it, File = upload this one
  const [photo, setPhoto] = useState<File | null | undefined>(undefined);
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Object URL for the picked file's preview; released when replaced or when the sheet closes.
  const objectUrl = useRef<string | null>(null);
  const releasePreview = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };
  useEffect(() => releasePreview, []);

  const changed = name.trim() !== initialName.trim() || photo !== undefined;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy || !changed) return;
    setError(null);
    setSaved(false);
    setBusy(true);
    const err = await updateProfile(name, photo);
    setBusy(false);
    if (err) return setError(profileErrorText(err, t));
    setPhoto(undefined);
    setSaved(true);
  }

  return (
    <form onSubmit={save} noValidate className="mt-5 space-y-5">
      <div className="flex items-center gap-4">
        <Avatar url={preview} label={name || label} size={72} />
        <div className="flex flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-semibold hover:border-accent/50"
          >
            <Camera size={15} aria-hidden /> {preview ? t.account.changePhoto : t.account.addPhoto}
          </button>
          {preview && (
            <button
              type="button"
              onClick={() => {
                releasePreview();
                setPhoto(null);
                setPreview(null);
              }}
              className="px-1 text-xs font-semibold text-muted hover:text-ink"
            >
              {t.account.removePhoto}
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            const bad = checkPhoto(f);
            if (bad) return setError(formErrorText(bad, t.auth, t.account));
            setError(null);
            releasePreview();
            objectUrl.current = URL.createObjectURL(f);
            setPreview(objectUrl.current);
            setPhoto(f);
          }}
        />
      </div>

      <TextField label={t.auth.name} autoComplete="name" maxLength={MAX_NAME} value={name} onChange={(e) => setName(e.target.value)} />

      {error && <FormError>{error}</FormError>}
      {saved && !changed && (
        <p role="status" className="text-sm font-semibold text-accent">
          {t.account.saved}
        </p>
      )}
      <button type="submit" className={primaryButton} disabled={busy || !changed}>
        {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
        {t.account.save}
      </button>
    </form>
  );
}

function PasswordForm() {
  const { t } = useI18n();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setDone(false);
    if (!current) return setError(t.account.errWrongPassword);
    const bad = checkNewPassword(next, confirm);
    if (bad) return setError(formErrorText(bad, t.auth, t.account));
    setBusy(true);
    const err = await changePassword(current, next);
    setBusy(false);
    if (err === "wrongPassword") return setError(t.account.errWrongPassword);
    if (err) return setError(t.account.errSave);
    setCurrent("");
    setNext("");
    setConfirm("");
    setDone(true);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h3 className="flex items-center gap-2 font-display text-xl">
        <KeyRound size={18} className="text-accent" aria-hidden /> {t.account.passwordTitle}
      </h3>
      <PasswordField label={t.account.currentPassword} autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <PasswordField label={t.auth.newPassword} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint={t.auth.passwordHint} />
      <PasswordField label={t.auth.confirmPassword} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      {error && <FormError>{error}</FormError>}
      {done && (
        <p role="status" className="text-sm font-semibold text-accent">
          {t.account.passwordChanged}
        </p>
      )}
      <button type="submit" className={secondaryButton} disabled={busy}>
        {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
        {t.account.changePassword}
      </button>
    </form>
  );
}

function DeleteAccount() {
  const { t, href } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <section>
      <h3 className="font-display text-xl">{t.account.deleteTitle}</h3>
      <p className="mt-1 text-sm text-muted">{t.account.deleteText}</p>
      {error && (
        <div className="mt-3">
          <FormError>{error}</FormError>
        </div>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          if (!confirm(t.account.deleteConfirm)) return;
          setBusy(true);
          setError(null);
          const err = await deleteAccount(href("/"));
          if (err) {
            setBusy(false);
            setError(t.account.errSave);
          }
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-accent/50 py-2.5 text-sm font-semibold text-accent hover:bg-accent-soft disabled:opacity-50"
      >
        {busy ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Trash2 size={15} aria-hidden />}
        {t.account.deleteButton}
      </button>
    </section>
  );
}

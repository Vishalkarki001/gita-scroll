"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Camera, KeyRound, Loader2, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { changePassword, deleteAccount, signOut, updateProfile, useAccount, type ProfileError } from "@/lib/account";
import { checkNewPassword, checkPhoto, MAX_NAME } from "@/lib/auth-validation";
import { flash } from "@/lib/flash";
import { useI18n } from "@/i18n/client";
import type { Dict } from "@/i18n/dictionaries";
import { formErrorText } from "@/components/auth/errors";
import { PasswordField, primaryButton, secondaryButton, TextField } from "@/components/auth/Fields";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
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

/**
 * The account drawer (shadcn Drawer): who you are, edit name + photo, change password (email
 * accounts), admin panel link for admins, logout and delete account. Results show as toasts.
 */
export function ProfileDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const account = useAccount();
  const { t, href } = useI18n();
  const [leaving, setLeaving] = useState(false);
  if (account.status !== "signedIn") return null;
  const me = account.account;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent aria-describedby={undefined}>
        <div className="scroll-area overflow-y-auto px-6 pb-8" data-vaul-no-drag>
          <DrawerHeader className="px-0">
            <div className="flex items-center gap-3.5">
              <Avatar url={me.avatarUrl} label={me.name || me.email} size={52} />
              <div className="min-w-0">
                <DrawerTitle className="truncate leading-tight">{me.name || me.email.split("@")[0]}</DrawerTitle>
                <DrawerDescription className="truncate">{me.email}</DrawerDescription>
              </div>
            </div>
          </DrawerHeader>

          <div className={`grid gap-2 ${me.isAdmin ? "grid-cols-2" : "grid-cols-1"}`}>
            {me.isAdmin && (
              <Link href={href("/admin")} onClick={() => onOpenChange(false)} className={`${secondaryButton} h-10`}>
                <ShieldCheck size={15} aria-hidden /> Admin panel
              </Link>
            )}
            <button
              type="button"
              disabled={leaving}
              className={`${secondaryButton} h-10`}
              onClick={async () => {
                setLeaving(true);
                flash("success", t.auth.logoutDone);
                await signOut(href("/login"));
              }}
            >
              {leaving ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LogOut size={15} aria-hidden />} {t.account.logout}
            </button>
          </div>

          <hr className="my-6 border-line" />
          <h3 className="font-display text-xl">{t.account.profileTitle}</h3>
          <ProfileForm key={me.id} name={me.name ?? ""} avatarUrl={me.avatarUrl} label={me.name || me.email} />

          <hr className="my-7 border-line" />
          {me.provider === "email" ? <PasswordForm /> : <p className="text-sm text-muted">{t.account.googleNoPassword}</p>}

          <hr className="my-7 border-line" />
          <DeleteAccount />
        </div>
      </DrawerContent>
    </Drawer>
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

  // Object URL for the picked file's preview; released when replaced or when the drawer closes.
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
    setBusy(true);
    const err = await updateProfile(name, photo);
    setBusy(false);
    if (err) return void toast.error(profileErrorText(err, t));
    setPhoto(undefined);
    toast.success(t.account.saved);
  }

  return (
    <form onSubmit={save} noValidate className="mt-4 space-y-5">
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
            if (bad) return void toast.error(formErrorText(bad, t.auth, t.account));
            releasePreview();
            objectUrl.current = URL.createObjectURL(f);
            setPreview(objectUrl.current);
            setPhoto(f);
          }}
        />
      </div>

      <TextField label={t.auth.name} autoComplete="name" maxLength={MAX_NAME} value={name} onChange={(e) => setName(e.target.value)} />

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
  const [confirmPw, setConfirmPw] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!current) return void toast.error(t.account.errWrongPassword);
    const bad = checkNewPassword(next, confirmPw);
    if (bad) return void toast.error(formErrorText(bad, t.auth, t.account));
    setBusy(true);
    const err = await changePassword(current, next);
    setBusy(false);
    if (err === "wrongPassword") return void toast.error(t.account.errWrongPassword);
    if (err) return void toast.error(t.account.errSave);
    setCurrent("");
    setNext("");
    setConfirmPw("");
    toast.success(t.account.passwordChanged);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h3 className="flex items-center gap-2 font-display text-xl">
        <KeyRound size={18} className="text-accent" aria-hidden /> {t.account.passwordTitle}
      </h3>
      <PasswordField label={t.account.currentPassword} autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <PasswordField label={t.auth.newPassword} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint={t.auth.passwordHint} />
      <PasswordField label={t.auth.confirmPassword} autoComplete="new-password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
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

  return (
    <section>
      <h3 className="font-display text-xl">{t.account.deleteTitle}</h3>
      <p className="mt-1 text-sm text-muted">{t.account.deleteText}</p>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          if (!confirm(t.account.deleteConfirm)) return;
          setBusy(true);
          flash("success", t.account.deleted);
          const err = await deleteAccount(href("/login"));
          if (err) {
            setBusy(false);
            sessionStorage.removeItem("gita-scroll:flash");
            toast.error(t.account.errSave);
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

"use client";

import Link from "next/link";
import { startTransition, useActionState, useId, useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PASSWORD_MIN } from "@/lib/validations/auth";
import {
  loginAction,
  registerAction,
  requestPasswordResetAction,
  resetPasswordAction,
  type AuthFormState,
} from "@/server/actions/auth";

const control = "h-11 text-base sm:text-sm";

type Action = (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;

/**
 * Обгортка форми: onSubmit + startTransition замість action={...},
 * бо React 19 скидає поля форми після action, а при помилці введене треба зберегти.
 */
function useAuthForm(action: Action) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(action, {});
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }
  const fieldError = (key: string) => state.fieldErrors?.[key]?.[0];
  return { state, pending, onSubmit, fieldError };
}

function FormField({
  label,
  error,
  hint,
  action,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  action?: ReactNode;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function PasswordInput({
  name,
  autoComplete,
  ...props
}: {
  id: string;
  name: string;
  autoComplete: "current-password" | "new-password";
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        {...props}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        maxLength={200}
        className={cn(control, "pr-11")}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Сховати пароль" : "Показати пароль"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function FormAlert({ state }: { state: AuthFormState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
        {state.message}
      </p>
    );
  }
  return null;
}

function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" className="h-11 w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : null}
      {children}
    </Button>
  );
}

function EmailField({ error, defaultValue }: { error?: string; defaultValue?: string }) {
  return (
    <FormField label="Email" error={error}>
      {(props) => (
        <Input
          {...props}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          maxLength={254}
          defaultValue={defaultValue}
          className={control}
        />
      )}
    </FormField>
  );
}

// ───────────── Форми ─────────────

export function LoginForm({ callbackUrl, notice }: { callbackUrl: string; notice?: string }) {
  const { state, pending, onSubmit, fieldError } = useAuthForm(loginAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {notice && !state.error ? <FormAlert state={{ message: notice }} /> : <FormAlert state={state} />}
      <EmailField error={fieldError("email")} defaultValue={state.email} />
      <FormField
        label="Пароль"
        error={fieldError("password")}
        action={
          <Link href="/forgot-password" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Забули пароль?
          </Link>
        }
      >
        {(props) => <PasswordInput {...props} name="password" autoComplete="current-password" />}
      </FormField>
      <SubmitButton pending={pending}>Увійти</SubmitButton>
    </form>
  );
}

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const { state, pending, onSubmit, fieldError } = useAuthForm(registerAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <FormAlert state={state} />
      <FormField label="Ім'я (необов'язково)" error={fieldError("name")}>
        {(props) => <Input {...props} name="name" autoComplete="name" maxLength={80} placeholder="Олена" className={control} />}
      </FormField>
      <EmailField error={fieldError("email")} defaultValue={state.email} />
      <FormField label="Пароль" error={fieldError("password")} hint={`Щонайменше ${PASSWORD_MIN} символів`}>
        {(props) => <PasswordInput {...props} name="password" autoComplete="new-password" />}
      </FormField>
      <FormField label="Підтвердіть пароль" error={fieldError("confirmPassword")}>
        {(props) => <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" />}
      </FormField>
      <SubmitButton pending={pending}>Зареєструватися</SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { state, pending, onSubmit, fieldError } = useAuthForm(requestPasswordResetAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <FormAlert state={state} />
      <EmailField error={fieldError("email")} defaultValue={state.email} />
      <SubmitButton pending={pending}>Надіслати посилання</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { state, pending, onSubmit, fieldError } = useAuthForm(resetPasswordAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormAlert state={state} />
      <FormField label="Новий пароль" error={fieldError("password")} hint={`Щонайменше ${PASSWORD_MIN} символів`}>
        {(props) => <PasswordInput {...props} name="password" autoComplete="new-password" />}
      </FormField>
      <FormField label="Підтвердіть пароль" error={fieldError("confirmPassword")}>
        {(props) => <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" />}
      </FormField>
      <SubmitButton pending={pending}>Зберегти пароль</SubmitButton>
    </form>
  );
}

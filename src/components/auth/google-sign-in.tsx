import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { isGoogleEnabled } from "@/lib/auth";
import { signInWithGoogle } from "@/server/actions/auth";

/** Кнопка «Продовжити з Google» + роздільник; нічого не рендерить, якщо Google не налаштовано. */
export function GoogleSignIn({ callbackUrl }: { callbackUrl: string }) {
  if (!isGoogleEnabled) return null;
  return (
    <>
      <form action={signInWithGoogle}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <Button type="submit" variant="outline" className="h-11 w-full">
          <GoogleIcon />
          Продовжити з Google
        </Button>
      </form>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" />
        або
        <Separator className="flex-1" />
      </div>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp, type AuthState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signUp,
    {}
  );

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        <Field label="Email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </Field>
        <Field label="Password">
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </Field>

        {state.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full py-2">
          {pending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      {state.ok ? (
        <p className="rounded-lg border border-border bg-accent-soft/40 p-3 text-sm">
          Check your email for a confirmation link, then sign in.
        </p>
      ) : null}

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}

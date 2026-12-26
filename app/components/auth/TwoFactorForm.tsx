"use client";

import { useState, type FormEvent } from "react";
import { useTwoFactor } from "@/lib/auth/hooks";
import { getErrorMessage } from "@/redux/config/errors";
import type { User } from "@/redux/types";
import { ErrorText, SubmitButton, TextField } from "./AuthFields";

/** The emailed 6-digit code, for accounts with two-factor on. */
export default function TwoFactorForm({
  challenge,
  rememberMe = true,
  onSignedIn,
  onBack,
}: {
  challenge: string;
  rememberMe?: boolean;
  onSignedIn: (user: User) => void;
  onBack: () => void;
}) {
  const [verify, { isLoading }] = useTwoFactor();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const valid = /^\d{6}$/.test(code);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid || isLoading) return;
    setError("");
    try {
      const { user } = await verify({ challenge, code, rememberMe });
      if (user) onSignedIn(user);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="text-center text-sm text-neutral-600">
        We emailed you a 6-digit code. Enter it to finish signing in.
      </p>
      <TextField
        label="Sign-in code"
        name="code"
        autoComplete="one-time-code"
        autoFocus
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
          setError("");
        }}
        placeholder="6-digit code"
      />
      {error && <ErrorText>{error}</ErrorText>}
      <SubmitButton disabled={!valid} loading={isLoading} loadingText="Checking...">
        Verify
      </SubmitButton>
      <button
        type="button"
        onClick={onBack}
        className="mx-auto block text-xs font-medium text-corisio-blue hover:underline"
      >
        Back to sign in
      </button>
    </form>
  );
}

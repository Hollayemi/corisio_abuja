"use client";

import { useState, type FormEvent } from "react";
import useOpenAuth from "@/app/components/auth/useOpenAuth";
import {
  ErrorText,
  OrDivider,
  PasswordField,
  SubmitButton,
  TextField,
} from "@/app/components/auth/AuthFields";
import GoogleSignIn from "@/app/components/auth/GoogleSignIn";
import TwoFactorForm from "@/app/components/auth/TwoFactorForm";
import { useGoogleLogin, useLogin, useLogout, type SignInResult } from "@/lib/auth/hooks";
import { destinationFor, NO_DASHBOARD_ACCESS } from "@/lib/auth/staff";
import { isValidEmail } from "@/lib/auth/validation";
import { getErrorMessage } from "@/redux/config/errors";
import type { User } from "@/redux/types";
import { CheckboxField } from "./AdminAuthFields";

export default function AdminLoginForm({
  callbackUrl,
  initialError = "",
}: {
  /** The page they were trying to reach, if any. Only followed if their role allows it. */
  callbackUrl?: string;
  initialError?: string;
}) {
  const openAuth = useOpenAuth();

  const [login, { isLoading: loggingIn }] = useLogin();
  const [googleLogin, { isLoading: googleLoggingIn }] = useGoogleLogin();
  const logout = useLogout();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState(initialError);
  const [challenge, setChallenge] = useState("");

  const loading = loggingIn || googleLoggingIn;
  const valid = isValidEmail(email) && password.length > 0;

  /** Runs after either sign in method succeeds. */
  async function handleSignedIn(user: User) {
    const destination = destinationFor(user, callbackUrl);

    // Customers share this sign in, but have no dashboard
    if (!destination) {
      await logout();
      setChallenge("");
      setError(NO_DASHBOARD_ACCESS);
      return;
    }

    // A full page load, so nothing cached for the previous account survives
    window.location.replace(destination);
  }

  async function handleResult(result: SignInResult) {
    if (result.user) await handleSignedIn(result.user);
    else setChallenge(result.challenge);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid || loading) return;

    setError("");
    try {
      await handleResult(await login({ email: email.trim(), password, rememberMe: remember }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleGoogle(idToken: string) {
    setError("");
    try {
      await handleResult(await googleLogin({ idToken }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (challenge) {
    return (
      <TwoFactorForm
        challenge={challenge}
        rememberMe={remember}
        onSignedIn={handleSignedIn}
        onBack={() => setChallenge("")}
      />
    );
  }

  return (
    <>
      <GoogleSignIn onCredential={handleGoogle} onError={setError} disabled={loading} />

      <div className="my-6">
        <OrDivider />
      </div>

      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="Enter your email address"
        />

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          placeholder="Enter password"
        />

        <div className="flex items-center justify-between">
          <CheckboxField
            label="Keep me signed in"
            name="remember"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <button
            type="button"
            onClick={() => openAuth("forgot")}
            className="text-xs font-medium text-corisio-blue hover:underline focus-visible:outline-2 focus-visible:outline-corisio-blue"
          >
            Forget Password
          </button>
        </div>

        {error && <ErrorText>{error}</ErrorText>}

        <SubmitButton disabled={!valid} loading={loading} loadingText="Signing in...">
          Sign In
        </SubmitButton>
      </form>
    </>
  );
}

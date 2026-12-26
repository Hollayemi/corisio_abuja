"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useAppDispatch } from "@/redux/hooks";
import {
  authApi,
  useCreateStoreMutation,
  useForgotPasswordMutation,
  useGetAuthUserQuery,
  useGoogleLoginMutation,
  useLoginMutation,
  useRegisterMutation,
  useResetPasswordMutation,
  useVerifyTwoFactorMutation,
} from "@/redux/slices/authApi";
import type {
  ApiError,
  AuthPayload,
  GoogleRequest,
  LoginRequest,
  RegisterRequest,
  TwoFactorRequest,
  User,
} from "@/redux/types";
import { endSession, readSession, sessionChanged, subscribeSession } from "./token";
import { disablePush } from "@/lib/push";

/**
 * Auth hooks, built on the RTK Query endpoints in redux/slices/authApi.ts.
 *
 * The session cookie (see ./token.ts) says *whether* someone is signed in;
 * GET /users/me (cached by RTK Query) says *who*. After signing out,
 * <AuthSync /> in redux/provider.tsx then clears every cached query.
 */

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

const noopSubscribe = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(noopSubscribe, () => true, () => false);
const useToken = () =>
  useSyncExternalStore(subscribeSession, readSession, () => null);

/**
 * Who is signed in.
 *
 *   const { user, status, isAuthenticated } = useAuth();
 *
 * `status` is "loading" until the browser has read the cookie (and, when
 * there is one, until /users/me answers), so first paint matches the server.
 */
export function useAuth() {
  const hydrated = useHydrated();
  const token = useToken();

  const query = useGetAuthUserQuery(undefined, { skip: !hydrated || !token });
  const user: User | null = token ? (query.data?.data ?? null) : null;

  let status: AuthStatus;
  if (!hydrated) status = "loading";
  else if (!token) status = "unauthenticated";
  else if (user) status = "authenticated";
  else if (query.isError) status = "unauthenticated";
  else status = "loading";

  return {
    user,
    status,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}

/** Re-read the user from the backend, e.g. after editing the profile. */
export function useRefreshUser() {
  const dispatch = useAppDispatch();
  return useCallback(
    () => dispatch(authApi.util.invalidateTags(["Auth"])),
    [dispatch],
  );
}

/** Returns a function that signs out. */
export function useLogout() {
  return useCallback(async () => {
    // The next person on this browser mustn't get this account's notifications
    await disablePush();
    await endSession();
  }, []);
}

/* ------------------------------------------------------------------ */
/* Sign in / register                                                  */
/* ------------------------------------------------------------------ */

/** A finished sign in, or the second step still to do (a code sent by email). */
export type SignInResult =
  | { user: User; challenge?: never }
  | { challenge: string; user?: never };

/**
 * The proxy has set the cookies by now. Loads the user from /users/me so everything
 * downstream (where to send them, dashboard access) works from the full record,
 * whatever slimmer user object the login endpoint returns.
 */
function useFinishSignIn() {
  const dispatch = useAppDispatch();

  return useCallback(
    async (payload: AuthPayload): Promise<SignInResult> => {
      if (payload.twoFactorRequired) return { challenge: payload.challenge };
      sessionChanged();

      try {
        const res = await dispatch(
          authApi.endpoints.getAuthUser.initiate(undefined, { forceRefetch: true }),
        ).unwrap();
        return { user: res.data };
      } catch {
        return { user: payload.user };
      }
    },
    [dispatch],
  );
}

/**
 * LoginDto. Same shape as an RTK Query mutation hook:
 *
 *   const [login, { isLoading }] = useLogin();
 *   try { const { user, challenge } = await login({ email, password, rememberMe }); } catch (e) { getErrorMessage(e) }
 */
export function useLogin() {
  const [loginRequest, state] = useLoginMutation();
  const finish = useFinishSignIn();

  const login = useCallback(
    async (dto: LoginRequest) => finish((await loginRequest(dto).unwrap()).data),
    [loginRequest, finish],
  );

  return [login, { isLoading: state.isLoading }] as const;
}

/** GoogleDto: pass the ID token from Google Identity Services. */
export function useGoogleLogin() {
  const [googleRequest, state] = useGoogleLoginMutation();
  const finish = useFinishSignIn();

  const googleLogin = useCallback(
    async (dto: GoogleRequest) => finish((await googleRequest(dto).unwrap()).data),
    [googleRequest, finish],
  );

  return [googleLogin, { isLoading: state.isLoading }] as const;
}

/** The second step of signing in, for accounts with two-factor on. */
export function useTwoFactor() {
  const [verifyRequest, state] = useVerifyTwoFactorMutation();
  const finish = useFinishSignIn();

  const verify = useCallback(
    async (dto: TwoFactorRequest) => finish((await verifyRequest(dto).unwrap()).data),
    [verifyRequest, finish],
  );

  return [verify, { isLoading: state.isLoading }] as const;
}

const SIGN_IN_AFTER_REGISTER_FAILED =
  "Your account was created, but we couldn't sign you in. Please log in.";

/** RegisterDto, then signs the new account straight in. Resolves with the user. */
export function useRegister() {
  const [registerRequest, registerState] = useRegisterMutation();
  const [loginRequest, loginState] = useLoginMutation();
  const finish = useFinishSignIn();

  const register = useCallback(
    async (dto: RegisterRequest): Promise<User> => {
      await registerRequest(dto).unwrap();

      let result: SignInResult;
      try {
        const res = await loginRequest({
          email: dto.email,
          password: dto.password,
          rememberMe: true,
        }).unwrap();
        result = await finish(res.data);
      } catch {
        result = {} as SignInResult;
      }

      if (!result.user) {
        throw {
          status: 0,
          message: SIGN_IN_AFTER_REGISTER_FAILED,
          messages: [SIGN_IN_AFTER_REGISTER_FAILED],
        } satisfies ApiError;
      }
      return result.user;
    },
    [registerRequest, loginRequest, finish],
  );

  return [register, { isLoading: registerState.isLoading || loginState.isLoading }] as const;
}

/* ------------------------------------------------------------------ */
/* Plain RTK Query mutations, re-exported so pages import auth from one place */
/* ------------------------------------------------------------------ */

export {
  useCreateStoreMutation as useCreateStore,
  useForgotPasswordMutation as useForgotPassword,
  useResetPasswordMutation as useResetPassword,
};


"use client";

import { createAuthClient } from "better-auth/react";

/** Browser-side auth client. Talks to `/api/auth/*` on the same origin. */
export const authClient = createAuthClient();

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-posta veya şifre hatalı.",
  INVALID_EMAIL: "Geçerli bir e-posta adresi girin.",
  USER_ALREADY_EXISTS: "Bu e-posta ile zaten bir hesap var. Giriş yapmayı deneyin.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Bu e-posta ile zaten bir hesap var. Giriş yapmayı deneyin.",
  PASSWORD_TOO_SHORT: "Şifre en az 8 karakter olmalı.",
  PASSWORD_TOO_LONG: "Şifre çok uzun.",
};

export function authErrorMessage(error: { code?: string; status?: number } | null): string {
  if (!error) return "";
  if (error.code && ERROR_MESSAGES[error.code]) return ERROR_MESSAGES[error.code];
  if (error.status === 429) return "Çok fazla deneme yapıldı. Biraz bekleyip tekrar deneyin.";
  return "Bir şeyler ters gitti. Lütfen tekrar deneyin.";
}

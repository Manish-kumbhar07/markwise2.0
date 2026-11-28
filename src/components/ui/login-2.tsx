"use client";

import React, { useState, type JSX, type SVGProps } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const GoogleIcon = (
  props: JSX.IntrinsicAttributes & SVGProps<SVGSVGElement>
) => (
  <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M3.06364 7.50914C4.70909 4.24092 8.09084 2 12 2C14.6954 2 16.959 2.99095 18.6909 4.60455L15.8227 7.47274C14.7864 6.48185 13.4681 5.97727 12 5.97727C9.39542 5.97727 7.19084 7.73637 6.40455 10.1C6.2045 10.7 6.09086 11.3409 6.09086 12C6.09086 12.6591 6.2045 13.3 6.40455 13.9C7.19084 16.2636 9.39542 18.0227 12 18.0227C13.3454 18.0227 14.4909 17.6682 15.3864 17.0682C16.4454 16.3591 17.15 15.3 17.3818 14.05H12V10.1818H21.4181C21.5364 10.8363 21.6 11.5182 21.6 12.2273C21.6 15.2727 20.5091 17.8363 18.6181 19.5773C16.9636 21.1046 14.7 22 12 22C8.09084 22 4.70909 19.7591 3.06364 16.4909C2.38638 15.1409 2 13.6136 2 12C2 10.3864 2.38638 8.85911 3.06364 7.50914Z" />
  </svg>
);

export interface Login2Props {
  title?: string;
  subtitle?: string;
  badgeText?: string;
  email?: string;
  onEmailChange?: (value: string) => void;
  emailPlaceholder?: string;
  password?: string;
  onPasswordChange?: (value: string) => void;
  minPasswordLength?: number;
  passwordAutoComplete?: string;
  passwordHint?: string;
  disabled?: boolean;
  isLoading?: boolean;
  submitLabel?: string;
  loadingLabel?: string;
  onSubmit?: (
    e: React.FormEvent<HTMLFormElement>,
    values: { email: string; password: string }
  ) => void | Promise<void>;
  showGoogleAuth?: boolean;
  onGoogleSignIn?: () => void;
  googleHref?: string;
  topSlot?: React.ReactNode;
  alertSlot?: React.ReactNode;
  secondaryActionSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
  className?: string;
}

export const Login2 = ({
  title = "Log in or create account",
  subtitle,
  badgeText,
  email: controlledEmail,
  onEmailChange,
  emailPlaceholder = "you@enterprise.com",
  password: controlledPassword,
  onPasswordChange,
  minPasswordLength = 6,
  passwordAutoComplete = "current-password",
  passwordHint,
  disabled = false,
  isLoading = false,
  submitLabel = "Sign in",
  loadingLabel = "Signing in...",
  onSubmit,
  showGoogleAuth = true,
  onGoogleSignIn,
  googleHref,
  topSlot,
  alertSlot,
  secondaryActionSlot,
  footerSlot,
  className,
}: Login2Props) => {
  const [internalEmail, setInternalEmail] = useState("");
  const [internalPassword, setInternalPassword] = useState("");
  const [standaloneNotice, setStandaloneNotice] = useState<string | null>(null);

  const emailValue = controlledEmail !== undefined ? controlledEmail : internalEmail;
  const passwordValue =
    controlledPassword !== undefined ? controlledPassword : internalPassword;

  const handleEmailChange = (value: string) => {
    if (onEmailChange) {
      onEmailChange(value);
    } else {
      setInternalEmail(value);
    }
  };

  const handlePasswordChange = (value: string) => {
    if (onPasswordChange) {
      onPasswordChange(value);
    } else {
      setInternalPassword(value);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStandaloneNotice(null);
    if (onSubmit) {
      await onSubmit(e, { email: emailValue, password: passwordValue });
      return;
    }
    if (!emailValue.trim() || !passwordValue) {
      setStandaloneNotice("Please enter your work email and password.");
      return;
    }
    setStandaloneNotice("Submitted credentials. Connect an auth handler to continue.");
  };

  const handleGoogleClick = () => {
    if (onGoogleSignIn) {
      onGoogleSignIn();
      return;
    }
    setStandaloneNotice(
      "Google SSO is not enabled for this workspace. Sign in with your work email and password above."
    );
  };

  const isDisabled = disabled || isLoading;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 transition-colors",
        className
      )}
    >
      {topSlot ? <div className="w-full max-w-md mb-3">{topSlot}</div> : null}

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl">
        {badgeText ? (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white dark:text-[#ECF4EF] flex items-center justify-center shadow-xs">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-xs uppercase tracking-wider font-bold text-[#256B4C] dark:text-[#A7ECC5]">
              {badgeText}
            </span>
          </div>
        ) : null}

        <h2
          id="login-title"
          className={cn(
            "text-2xl font-bold text-foreground font-serif",
            !badgeText && "text-center"
          )}
        >
          {title}
        </h2>

        {subtitle ? (
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}

        <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
          <div>
            <Label
              htmlFor="email-login-02"
              className="text-xs font-semibold text-foreground"
            >
              Work Email Address
            </Label>
            <Input
              type="email"
              id="email-login-02"
              name="email-login-02"
              autoComplete="email"
              required
              disabled={isDisabled}
              value={emailValue}
              onChange={(e) => handleEmailChange(e.target.value)}
              placeholder={emailPlaceholder}
              className="mt-1.5 rounded-xl bg-background/80 text-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password-login-02"
                className="text-xs font-semibold text-foreground"
              >
                Password
              </Label>
              {passwordHint ? (
                <span className="text-[11px] text-muted-foreground">
                  {passwordHint}
                </span>
              ) : null}
            </div>
            <Input
              type="password"
              id="password-login-02"
              name="password-login-02"
              autoComplete={passwordAutoComplete}
              required
              minLength={minPasswordLength}
              disabled={isDisabled}
              value={passwordValue}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 rounded-xl bg-background/80 text-xs"
            />
          </div>

          {alertSlot}

          {standaloneNotice ? (
            <p
              role="status"
              className="rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground"
            >
              {standaloneNotice}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isDisabled}
            className="mt-2 w-full rounded-xl py-2.5 text-xs font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{loadingLabel}</span>
              </>
            ) : (
              <>
                <span>{submitLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </Button>
        </form>

        {showGoogleAuth ? (
          <>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  or with
                </span>
              </div>
            </div>

            {googleHref ? (
              <Button
                variant="outline"
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2"
                asChild
              >
                <a href={googleHref}>
                  <GoogleIcon className="size-4" aria-hidden={true} />
                  <span className="text-xs font-medium">
                    Sign in with Google
                  </span>
                </a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                disabled={isDisabled}
                onClick={handleGoogleClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2"
              >
                <GoogleIcon className="size-4" aria-hidden={true} />
                <span className="text-xs font-medium">Sign in with Google</span>
              </Button>
            )}
          </>
        ) : null}

        {secondaryActionSlot ? (
          <div className="mt-4 text-center">{secondaryActionSlot}</div>
        ) : null}

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          By signing in, you agree to our{" "}
          <Link
            href="/terms"
            className="underline underline-offset-4 hover:text-foreground transition-colors"
          >
            terms of service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4 hover:text-foreground transition-colors"
          >
            privacy policy
          </Link>
          .
        </p>

        {footerSlot ? (
          <div className="mt-5 pt-4 border-t border-border">{footerSlot}</div>
        ) : null}
      </div>
    </div>
  );
};

import type { User } from "@supabase/supabase-js";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Compass, Luggage, Map, UserRound } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Button from "./Button";
import "./navigation.css";
import Surface from "./Surface";

const APP_LOGO_SRC = "/logo.svg";

export interface AppHeaderProps {
  /**
   * Currently authenticated user, if any.
   */
  authUser: User | null;

  /**
   * Whether an auth operation is in progress (sign in/out)
   */
  isAuthBusy: boolean;

  /**
   * Which page is currently active. Controls which nav buttons are shown.
   */
  activePage?: "home" | "trips" | "demo";

  /**
   * Display name for the currently authenticated user.
   */
  travelerName: string;

  /**
   * Callback when user clicks the logo/home button.
   */
  onNavigateHome: () => void;

  /**
   * Callback when user clicks profile in the account menu.
   */
  onOpenProfile: () => void;

  /**
   * Callback when user clicks "Saved trips" in the nav.
   */
  onOpenSavedTrips: () => void;

  /**
   * Callback when user clicks "Sign out" in the account menu.
   */
  onSignOut: () => Promise<void>;

  /**
   * Callback when unauthenticated user clicks "Sign in".
   */
  onSignIn?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activePage,
  authUser,
  isAuthBusy,
  travelerName,
  onNavigateHome,
  onOpenProfile,
  onOpenSavedTrips,
  onSignOut,
  onSignIn,
}) => {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const fallbackInitial = travelerName.charAt(0).toUpperCase();
  const avatarUrl = authUser?.user_metadata?.avatar_url as string | undefined;

  // Handle menu dismissal on outside click and Escape key
  useEffect(() => {
    if (!isAccountMenuOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isAccountMenuOpen]);

  return (
    <header className="poreia-nav">
      <button
        className="brand"
        type="button"
        onClick={onNavigateHome}
        aria-label="Go to home page"
      >
        <img src={APP_LOGO_SRC} alt="" width={36} height={36} />
        Poreia
      </button>
      <nav aria-label="Main">
        <Link
          href="/"
          aria-current={activePage === "home" ? "page" : undefined}
        >
          <Compass /> <span>Plan a trip</span>
        </Link>
        <Link
          href="/demo"
          aria-current={activePage === "demo" ? "page" : undefined}
        >
          <Map /> <span>Sample trip</span>
        </Link>
        <button
          type="button"
          onClick={authUser ? onOpenSavedTrips : onSignIn}
          aria-current={activePage === "trips" ? "page" : undefined}
        >
          <Luggage /> <span>My trips</span>
        </button>
      </nav>
      {authUser ? (
        <div
          ref={accountMenuRef}
          className="relative shrink-0 justify-self-end"
        >
          <Button
            type="button"
            variant="default"
            size="icon"
            aria-label="Open account menu"
            aria-expanded={isAccountMenuOpen}
            onClick={() => setIsAccountMenuOpen((open) => !open)}
            className="rounded-full ring-0.5 ring-transparent transition-all hover:ring-primary focus-visible:ring-0 focus-visible:border-transparent sm:h-10 sm:w-10"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${travelerName} profile`}
                className="h-10 w-10 rounded-full object-cover sm:h-9 sm:w-9"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-900 sm:h-9 sm:w-9">
                {fallbackInitial}
              </span>
            )}
          </Button>

          <AnimatePresence>
            {isAccountMenuOpen ? (
              <motion.div
                key="account-menu"
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-[calc(100%+1rem)] z-30"
                style={{ transformOrigin: "top right" }}
              >
                <Surface
                  variant="glass"
                  padding="none"
                  radius="lg"
                  className="isolate min-w-[12rem] overflow-hidden bg-black/60 p-2 shadow-[0_24px_48px_rgba(120,78,42,0.18)] backdrop-blur-[40px] backdrop-saturate-200 supports-[backdrop-filter]:bg-black/50 before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-b before:from-white/12 before:via-white/5 before:to-transparent before:-z-10"
                >
                  <div className="relative z-10 border-b border-[rgba(237,225,211,0.92)] px-3 pb-2 pt-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {travelerName}
                    </p>
                    {authUser.email ? (
                      <p className="truncate text-xs text-white">
                        {authUser.email}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setIsAccountMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="relative z-10 mt-2 w-full justify-start rounded-[0.8rem] text-white hover:bg-white/15 hover:text-white"
                  >
                    <UserRound size={15} />
                    Profile
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={async () => {
                      setIsAccountMenuOpen(false);
                      await onSignOut();
                    }}
                    disabled={isAuthBusy}
                    className="relative z-10 mt-1 w-full justify-start rounded-[0.8rem] text-white hover:bg-white/15 hover:text-white"
                  >
                    <LogOut size={15} />
                    Sign out
                  </Button>
                </Surface>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : onSignIn ? (
        <button className="nav-signin" onClick={onSignIn}>
          Sign in
        </button>
      ) : null}
    </header>
  );
};

export default AppHeader;

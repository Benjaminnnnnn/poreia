"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  MapPin,
  UsersRound,
  LoaderCircle,
} from "lucide-react";
import { SUGGESTED_PROMPTS } from "@/constants";
import { useAppHeaderState } from "@/entities/auth/model/AuthProvider";
import { TripsProvider, useTrips } from "@/entities/trip/model/tripsContext";
import "./planner.css";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";

interface HomePageContentProps {
  onSearch: (prompt: string) => void;
  isSearching?: boolean;
}

function HomePageContent({
  onSearch,
  isSearching = false,
}: HomePageContentProps) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [query, setQuery] = useState(() => {
    try {
      return sessionStorage.getItem("poreia-draft") || "";
    } catch {
      return "";
    }
  });
  React.useEffect(() => {
    try {
      sessionStorage.removeItem("poreia-draft");
    } catch {}
  }, []);
  const [length, setLength] = useState("");
  const [people, setPeople] = useState("");
  const ideas = [
    ["Tokyo", "5 days", "Street food"],
    ["Paris", "Weekend", "For two"],
    ["Patagonia", "7 days", "Hiking"],
    ["Milan", "3 days", "Shopping"],
  ];

  return (
    <section className="planner">
      <div className="planner-hero">
        <div className="planner-main">
          <h1>Where to next?</h1>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!query.trim()) {
                input.current?.focus();
                return;
              }
              if (!isSearching)
                onSearch(
                  [query.trim(), length, people].filter(Boolean).join(", "),
                );
            }}
            aria-busy={isSearching}
          >
            <textarea
              id="trip-search-input"
              aria-label="Describe your trip"
              rows={2}
              ref={input}
              placeholder="A long weekend in Kyoto with temples, tea and street food…"
              value={query}
              disabled={isSearching}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div className="planner-controls">
              <label>
                <CalendarDays />
                {length || "Duration"}
                <ChevronDown />
                <select
                  aria-label="Trip duration"
                  disabled={isSearching}
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                >
                  <option value="">Flexible duration</option>
                  {Array.from({ length: 14 }, (_, i) => (
                    <option key={i}>
                      {i + 1} {i ? "days" : "day"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <UsersRound />
                {people || "Travelers"}
                <ChevronDown />
                <select
                  aria-label="Travelers"
                  disabled={isSearching}
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                >
                  <option value="">Any group size</option>
                  {Array.from({ length: 10 }, (_, i) => (
                    <option key={i}>
                      {i + 1} {i ? "travelers" : "traveler"}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={isSearching}
                aria-label={isSearching ? "Planning…" : "Plan my trip"}
              >
                <span>{isSearching ? "Planning…" : "Plan my trip"}</span>
                {isSearching ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <ArrowRight />
                )}
              </button>
            </div>
          </form>
          {isSearching ? (
            <p role="status">Building your itinerary…</p>
          ) : (
            <Link href="/demo" className="planner-example">
              <span className="photo-stack">
                {["grove", "tea", "yasaka"].map((id) => (
                  <img key={id} src={`/kyoto/${id}.webp`} alt="" />
                ))}
              </span>
              Explore a sample trip <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
        <a
          href="/kyoto/credits.txt"
          target="_blank"
          rel="noreferrer"
          aria-label="Kyoto, Japan · Photo credits"
        >
          <MapPin size={15} /> Kyoto, Japan
        </a>
      </div>
      <div className="planner-ideas">
        <h2>Trip ideas</h2>
        <div>
          {ideas.map(([city, days, theme], i) => (
            <button
              key={city}
              disabled={isSearching}
              title={SUGGESTED_PROMPTS[i]}
              onClick={() => {
                setQuery(SUGGESTED_PROMPTS[i]);
                setLength("");
                setPeople("");
                input.current?.focus({ preventScroll: true });
                input.current?.scrollIntoView({
                  block: "center",
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              }}
            >
              <span>
                <img src={`/${city.toLowerCase()}.webp`} alt="" />
              </span>
              <strong>
                {city}
                <ArrowUpRight size={18} />
              </strong>
              <small>
                {days} · {theme}
              </small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function AuthenticatedHomePage() {
  const router = useRouter();
  const {
    actions: { createTrip },
    state: { isCreatingTrip },
  } = useTrips();

  const handleSearch = async (prompt: string) => {
    const trip = await createTrip(prompt);
    if (trip) {
      router.push(`/t/${trip.id}`);
    }
  };

  return (
    <HomePageContent
      onSearch={(prompt) => void handleSearch(prompt)}
      isSearching={isCreatingTrip}
    />
  );
}

export default function HomePage() {
  const { authUser, openAuthModal } = useAppHeaderState();

  if (!authUser) {
    return (
      <HomePageContent
        onSearch={(prompt) => {
          openAuthModal();
          try {
            sessionStorage.setItem("poreia-draft", prompt);
          } catch {}
        }}
      />
    );
  }

  return (
    <TripsProvider user={authUser}>
      <AuthenticatedHomePage />
    </TripsProvider>
  );
}

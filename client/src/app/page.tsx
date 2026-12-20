"use client";

import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import SearchPromptBar from "@/components/ui/SearchPromptBar";
import { SUGGESTED_PROMPTS } from "@/constants";
import { useAppHeaderState } from "@/entities/auth/model/AuthProvider";
import { TripsProvider, useTrips } from "@/entities/trip/model/tripsContext";
import "./planner.css";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

interface HomePageContentProps {
  onSearch: (prompt: string) => void;
  isSearching?: boolean;
}

function HomePageContent({
  onSearch,
  isSearching = false,
}: HomePageContentProps) {
  const [query, setQuery] = useState("");
  return (
    <section className="planner">
      <div className="planner-main">
        <h1>Where to next?</h1>
        <p>Give Poreia a place, a pace and a budget.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (query.trim() && !isSearching) onSearch(query.trim());
          }}
        >
          <SearchPromptBar
            id="trip-search-input"
            label="Describe your trip"
            leadingIcon={<Compass size={21} />}
            placeholder="3 days in Kyoto"
            disabled={isSearching}
            isLoading={isSearching}
            onValueChange={setQuery}
            submitLabel="Plan my trip"
            disableGlow
            disableRing
            value={query}
          />
        </form>
        {isSearching ? (
          <p role="status">Building your first itinerary…</p>
        ) : (
          <div className="planner-ideas">
            {SUGGESTED_PROMPTS.map((prompt, i) => (
              <button
                key={prompt}
                title={prompt}
                onClick={() => {
                  setQuery(prompt);
                  onSearch(prompt);
                }}
              >
                {
                  [
                    "Tokyo food tour",
                    "Paris for two",
                    "Hike Patagonia",
                    "Shop Milan",
                  ][i]
                }{" "}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="planner-footer">
        <Link href="/demo" className="planner-example">
          <img src="/kyoto/yasaka.webp" alt="" />
          <span>
            Explore a sample trip<strong>Three days in Kyoto</strong>
          </span>
          <ArrowUpRight size={22} />
        </Link>
        <a href="/kyoto/credits.txt">Kyoto, Japan · Photo credits</a>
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
    return <HomePageContent onSearch={openAuthModal} />;
  }

  return (
    <TripsProvider user={authUser}>
      <AuthenticatedHomePage />
    </TripsProvider>
  );
}

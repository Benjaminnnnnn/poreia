"use client";

import SavedTripCard from "@/components/ui/SavedTripCard";
import Link from "next/link";
import { Loader2, Plus } from "lucide-react";
import {
  useAppAuth,
  useAppHeaderState,
} from "@/entities/auth/model/AuthProvider";
import { TripsProvider, useTrips } from "@/entities/trip/model/tripsContext";
import { hasFiniteCoordinates } from "@/lib/coordinates";
import {
  getActivityImage,
  type ResolvedActivityImage,
} from "@/entities/activity/api/activityImageService";
import type { Activity, TravelItinerary, TripSession } from "@/types";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import React, { startTransition, useEffect, useMemo, useState } from "react";

const formatTripDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));

function getRepresentativeActivity(
  itinerary: TravelItinerary | null,
): Activity | undefined {
  return itinerary?.days
    .flatMap((day) => day.activities)
    .find((activity) => hasFiniteCoordinates(activity));
}

const getTripStopCount = (itinerary: TravelItinerary | null) =>
  itinerary?.days.reduce((sum, day) => sum + day.activities.length, 0) ?? 0;

const getTripCountry = (trip: TripSession) => {
  const destination = trip.currentItinerary?.destination;
  if (!destination) return "";
  const parts = destination.trim().split(",");
  return parts[parts.length - 1]?.trim() || "";
};

const formatStopCountLabel = (count: number) =>
  `${count} ${count === 1 ? "stop" : "stops"}`;

function SavedTripsContent() {
  const router = useRouter();
  const {
    actions: { deleteTrip },
    state: { isLoadingTrips, trips },
  } = useTrips();
  const [tripImages, setTripImages] = useState<
    Record<string, ResolvedActivityImage>
  >({});

  const tripsNeedingImages = useMemo(
    () =>
      trips.filter((trip) => {
        return (
          Boolean(trip.currentItinerary) &&
          Boolean(getRepresentativeActivity(trip.currentItinerary)) &&
          !tripImages[trip.id]
        );
      }),
    [trips, tripImages],
  );

  useEffect(() => {
    let isCancelled = false;

    if (!tripsNeedingImages.length) {
      return;
    }

    void Promise.all(
      tripsNeedingImages.map(async (trip) => {
        const itinerary = trip.currentItinerary;
        const activity = getRepresentativeActivity(itinerary);
        if (!itinerary || !activity) {
          return null;
        }

        const image = await getActivityImage(activity, itinerary.destination);
        return image ? ([trip.id, image] as const) : null;
      }),
    ).then((results) => {
      if (isCancelled) {
        return;
      }

      const resolvedImages = results.filter(
        (result): result is readonly [string, ResolvedActivityImage] =>
          Boolean(result),
      );
      if (!resolvedImages.length) {
        return;
      }

      startTransition(() => {
        setTripImages((current) => {
          const next = { ...current };
          resolvedImages.forEach(([tripId, image]) => {
            next[tripId] = image;
          });
          return next;
        });
      });
    });

    return () => {
      isCancelled = true;
    };
  }, [tripsNeedingImages]);

  return (
    <div className="h-full overflow-y-auto bg-white px-[var(--edge)] pb-12 pt-[110px] text-zinc-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            My trips
          </h1>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-medium !text-white"
          >
            <Plus size={17} /> New trip
          </Link>
        </div>
        {isLoadingTrips ? (
          <p role="status" className="flex items-center gap-2 text-zinc-600">
            <Loader2 className="animate-spin" size={19} /> Loading your trips…
          </p>
        ) : trips.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {trips.map((trip, index) => {
              const itinerary = trip.currentItinerary;
              const country = getTripCountry(trip);
              const coverImage = tripImages[trip.id]?.url;
              const stopCount = getTripStopCount(itinerary);

              return (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(index * 0.07, 0.35),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <SavedTripCard
                    trip={trip}
                    coverImage={coverImage}
                    badgeText={country || "Saved trip"}
                    metadataLabel={`${itinerary?.totalDays ?? trip.totalDays} day plan`}
                    metadataSecondary={`Updated ${formatTripDate(trip.updatedAt)}`}
                    stopCountLabel={formatStopCountLabel(stopCount)}
                    onOpen={() => {
                      router.push(`/t/${trip.id}`);
                    }}
                    onDelete={(event) => {
                      event.stopPropagation();
                      deleteTrip(trip.id);
                    }}
                    variant="full"
                  />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Link
            href="/demo"
            className="relative flex min-h-72 items-end overflow-hidden rounded-3xl bg-black p-8"
          >
            <img
              src="/kyoto/kyoto.webp"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <span className="relative text-white">
              <strong className="block text-2xl tracking-tight">
                No trips yet
              </strong>
              <span className="mt-2 block underline underline-offset-4">
                Explore three days in Kyoto
              </span>
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

function AuthenticatedTripsPage() {
  const {
    state: { authUser },
  } = useAppAuth();

  return (
    <TripsProvider user={authUser}>
      <SavedTripsContent />
    </TripsProvider>
  );
}

export default function TripsPage() {
  const { authUser, openAuthModal } = useAppHeaderState();
  const router = useRouter();

  useEffect(() => {
    if (!authUser) {
      openAuthModal();
      router.push("/");
    }
  }, [authUser, openAuthModal, router]);

  if (!authUser) {
    return null;
  }

  return <AuthenticatedTripsPage />;
}

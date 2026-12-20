import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import FadeImage from "@/components/ui/FadeImage";
import Surface from "@/components/ui/Surface";
import type { TripSession as Trip } from "@/types";
import { ArrowUpRight, Clock3, Trash2 } from "lucide-react";
import React from "react";

export interface SavedTripCardProps {
  trip: Trip;
  coverImage?: string | null;
  badgeText: string;
  metadataLabel: string;
  metadataSecondary?: string;
  stopCountLabel: string;
  onOpen: () => void;
  onDelete?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: "full" | "compact";
  className?: string;
}

export const SavedTripCard: React.FC<SavedTripCardProps> = ({
  trip,
  coverImage,
  badgeText,
  metadataLabel,
  metadataSecondary,
  stopCountLabel,
  onOpen,
  onDelete,
  variant = "full",
  className,
}) => {
  const destination =
    trip.currentItinerary?.destination || trip.destination || trip.title;
  const overview =
    trip.currentItinerary?.overview ||
    trip.overview ||
    (variant === "full"
      ? "Open this itinerary to keep shaping the route."
      : "Open this trip to keep refining the itinerary.");

  if (variant === "compact") {
    return (
      <Surface
        as="article"
        variant="card"
        radius="xl"
        onClick={onOpen}
        className={
          className ||
          "group relative flex min-h-[8.75rem] w-full cursor-pointer flex-col justify-between overflow-hidden p-3.5 text-left transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[rgba(237,170,118,0.42)] hover:shadow-[0_18px_32px_rgba(108,62,26,0.08)]"
        }
      >
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${trip.title}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(e);
            }}
            className="absolute right-3 top-3 z-10 rounded-[0.8rem] border border-[rgba(236,220,204,0.86)] bg-[rgba(255,252,248,0.9)] text-[rgba(121,84,60,0.62)] hover:border-[rgba(234,193,169,0.92)] hover:bg-[rgba(255,250,246,0.98)] hover:text-[rgba(207,80,71,0.96)]"
          >
            <Trash2 size={15} />
          </Button>
        )}

        <div className="pr-9">
          <Badge
            tone="glass"
            size="sm"
            className="-ml-3 rounded-[0.8rem] border-[rgba(255,255,255,0.82)] bg-[rgba(255,252,247,0.8)] tracking-[0.14em]"
          >
            {badgeText}
          </Badge>
          <h2 className="mt-2 line-clamp-2 max-w-[15ch] font-display text-[1.35rem] leading-[0.96] tracking-[-0.045em] text-[rgba(72,43,27,0.96)] lg:text-[1.5rem]">
            {destination}
          </h2>
          <p className="mt-1.5 line-clamp-2 max-w-[34ch] text-[0.92rem] leading-6 text-[rgba(105,69,48,0.78)]">
            {overview}
          </p>
        </div>

        <div className="mt-4 flex w-full items-center justify-between text-[0.82rem] font-medium text-[rgba(118,80,57,0.78)]">
          <span className="inline-flex items-center gap-1.5 [font-variant-numeric:tabular-nums]">
            <Clock3 size={14} />
            {metadataLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[rgba(206,95,55,0.94)] transition-transform duration-200 group-hover:translate-x-0.5">
            Open
            <ArrowUpRight size={14} />
          </span>
        </div>
      </Surface>
    );
  }

  return (
    <article
      className={
        className ||
        "group relative overflow-hidden rounded-2xl bg-white text-zinc-900"
      }
    >
      <button
        type="button"
        onClick={onOpen}
        className="block w-full rounded-2xl pb-4 text-left focus-visible:outline-offset-[-3px]"
      >
        <span className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-orange-50">
          {coverImage ? (
            <FadeImage
              src={coverImage}
              alt=""
              className="transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
          ) : (
            <img
              src="/logo.svg"
              alt=""
              className="absolute inset-0 m-auto size-16"
            />
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-medium">
            {badgeText}
          </span>
        </span>
        <span className="mt-4 flex items-center justify-between gap-3 px-2 text-xl font-semibold tracking-tight">
          {destination}
          <ArrowUpRight className="shrink-0" size={18} />
        </span>
        <span className="mt-1 block px-2 text-sm text-zinc-600">
          {metadataLabel} · {stopCountLabel}
          {metadataSecondary && " · " + metadataSecondary}
        </span>
        <span className="mt-2 line-clamp-2 px-2 text-sm leading-5 text-zinc-600">
          {overview}
        </span>
      </button>
      {onDelete && (
        <button
          type="button"
          aria-label={`Delete ${trip.title}`}
          onClick={onDelete}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white text-zinc-800 shadow-sm hover:text-red-700"
        >
          <Trash2 size={16} />
        </button>
      )}
    </article>
  );
};

export default SavedTripCard;

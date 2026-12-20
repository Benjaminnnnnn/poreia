import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import {
  ArrowRightLeft,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Map as MapIcon,
  MapPin,
  Wallet,
  X,
} from "lucide-react";
import type { ResolvedActivityImage } from "@/entities/activity/api/activityImageService";
import { moveStop } from "@/lib/moveStop";
import { hasFiniteCoordinates } from "@/lib/coordinates";
import type { TravelItinerary } from "@/types";
import "./guide.css";

const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false });

interface Props {
  itinerary: TravelItinerary;
  images: Record<string, ResolvedActivityImage>;
  actions: ReactNode;
  onUpdate?: (itinerary: TravelItinerary) => void;
}

export default function DayGuide({
  itinerary,
  images,
  actions,
  onUpdate,
}: Props) {
  const { days, destination, currency } = itinerary;
  const [dayIndex, setDayIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const reduced = useReducedMotion();
  const slide = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 400, damping: 36 };
  const [map, setMap] = useState(false);
  const [panel, setPanel] = useState<"move" | "costs" | null>(null);
  const [moved, setMoved] = useState<{
    index: number;
    id: string;
    name: string;
  } | null>(null);
  const day = days[dayIndex] ?? days[0];
  const stops = day.activities;
  const current = stops.find((stop) => stop.id === selected) ?? stops[0];
  const image = images[current?.id];
  const hasMap = stops.some(hasFiniteCoordinates);
  const showMap = map && hasMap;
  const touch = useRef<{ x: number; y: number } | null>(null);
  function stepStop(step: number) {
    select(
      stops[(stops.indexOf(current) + step + stops.length) % stops.length].id,
    );
  }
  const tools = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!panel) return;
    const close = (event: PointerEvent) => {
      if (!tools.current?.contains(event.target as Node)) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        tools.current
          ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
        setPanel(null);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);
  const activeRow = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeRow.current?.scrollIntoView({
      block: "nearest",
      behavior: reduced ? "instant" : "smooth",
    });
  }, [current, reduced]);
  const money = (value: number) =>
    currency + (currency.length > 1 ? " " : "") + value.toLocaleString();
  const hasCosts = days.some((d) =>
    d.activities.some((a) => a.costEstimate != null),
  );
  const totals = days.map((d) =>
    d.activities.reduce((sum, stop) => sum + (stop.costEstimate ?? 0), 0),
  );
  const sum = hasCosts
    ? totals.reduce((a, b) => a + b, 0)
    : itinerary.totalBudget;
  const partial = days.some((d) =>
    d.activities.some((a) => a.costEstimate == null),
  );

  function select(id: string) {
    setSelected(id);
    setPanel(null);
    setMoved(null);
  }

  function moveTo(target: number) {
    const nextDays = moveStop(days, day, current, target);
    onUpdate?.({ ...itinerary, days: nextDays });
    select("");
    setMoved({ index: target, id: current.id, name: current.location });
  }

  return (
    <section className="guide" aria-label="Day view">
      <div className="guide-plan">
        <div className="guide-heading">
          <h1>{destination}</h1>
          <div className="guide-actions">{actions}</div>
          <nav aria-label="Trip days">
            {days.map((d, i) => (
              <button
                key={d.day}
                aria-pressed={day === d}
                onClick={() => {
                  setDayIndex(i);
                  select("");
                }}
              >
                {day === d && (
                  <motion.i layoutId="day-pill" transition={slide} />
                )}
                Day {d.day}
              </button>
            ))}
          </nav>
        </div>
        <div className="guide-scroll" key={day.day}>
          <div className="day-theme">
            <h2>{day.theme}</h2>
            <span>
              {stops.length} {stops.length === 1 ? "stop" : "stops"}
            </span>
          </div>
          <ol>
            {stops.map((stop, i) => (
              <li key={stop.id}>
                <button
                  ref={current === stop ? activeRow : null}
                  onClick={() => select(stop.id)}
                  aria-pressed={current === stop}
                >
                  {current === stop && (
                    <motion.i layoutId="stop-highlight" transition={slide} />
                  )}
                  <b>{i + 1}</b>
                  {images[stop.id] ? (
                    <img alt="" src={images[stop.id].url} />
                  ) : (
                    <MapPin size={21} />
                  )}
                  <span>
                    <small>{stop.time}</small>
                    {stop.location}
                  </span>
                  <small>
                    {stop.costEstimate == null
                      ? "—"
                      : stop.costEstimate === 0
                        ? "Free"
                        : money(stop.costEstimate)}
                  </small>
                </button>
              </li>
            ))}
          </ol>
          {!current && <p>No stops planned for this day.</p>}
        </div>
        <div className="guide-bottom" ref={tools}>
          <p role="status">
            {moved &&
              !panel &&
              days[moved.index]?.activities.some(
                (stop) => stop.id === moved.id,
              ) && (
                <>
                  <span>
                    {moved.name} moved to Day {days[moved.index].day}
                  </span>
                  <button
                    onClick={() => {
                      setDayIndex(moved.index);
                      select(moved.id);
                    }}
                  >
                    View stop <ChevronRight size={14} />
                  </button>
                </>
              )}
          </p>
          {panel === "move" && current && (
            <div className="guide-move">
              <strong>Move {current.location} to</strong>
              {days.map(
                (d, i) =>
                  d !== day && (
                    <button key={d.day} onClick={() => moveTo(i)}>
                      Day {d.day}
                      <span>
                        {d.activities.length}{" "}
                        {d.activities.length === 1 ? "stop" : "stops"}
                      </span>
                      <ChevronRight size={17} />
                    </button>
                  ),
              )}
            </div>
          )}
          {panel === "costs" && (
            <div className="guide-costs">
              <h2>{hasCosts ? "Activity estimates" : "Trip estimate"}</h2>
              {hasCosts &&
                days.map((d, i) => (
                  <div key={d.day}>
                    Day {d.day}
                    <span>
                      <i
                        style={{
                          width: (sum ? (totals[i] / sum) * 100 : 0) + "%",
                        }}
                      />
                    </span>
                    {money(totals[i])}
                  </div>
                ))}
              <strong>
                Trip total <span>{money(sum)}</span>
              </strong>
              {partial && hasCosts && (
                <p>Stops without estimates are excluded.</p>
              )}
            </div>
          )}
          <div className="guide-tools">
            <button
              aria-expanded={panel === "costs"}
              onClick={() => setPanel(panel === "costs" ? null : "costs")}
            >
              <Wallet size={17} />{" "}
              {hasCosts ? `Day ${day.day} est.` : "Trip est."}{" "}
              <strong>
                {money(hasCosts ? totals[days.indexOf(day)] : sum)}
              </strong>{" "}
              <ChevronDown size={15} />
            </button>
            {onUpdate && current && days.length > 1 && (
              <button
                aria-expanded={panel === "move"}
                onClick={() => setPanel(panel === "move" ? null : "move")}
              >
                {panel === "move" ? (
                  <X size={16} />
                ) : (
                  <ArrowRightLeft size={16} />
                )}{" "}
                Move stop
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="guide-stage">
        {!current && (
          <p className="p-8">Select a day with stops to see the route.</p>
        )}
        {showMap && (
          <RouteMap stops={stops} selected={current?.id} onSelect={select} />
        )}
        {current && (
          <>
            <AnimatePresence initial={false}>
              {!showMap && image && (
                <motion.img
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.38 }}
                  className="guide-photo"
                  key={"photo-" + current.id}
                  src={image.url}
                  alt=""
                />
              )}
            </AnimatePresence>
            <div className="guide-switch">
              <button aria-pressed={!showMap} onClick={() => setMap(false)}>
                {!showMap && (
                  <motion.i layoutId="mode-pill" transition={slide} />
                )}
                <Camera size={17} />
                {image ? "Photo" : "Details"}
              </button>
              <button
                aria-pressed={showMap}
                disabled={!hasMap}
                onClick={() => setMap(true)}
              >
                {showMap && (
                  <motion.i layoutId="mode-pill" transition={slide} />
                )}
                <MapIcon size={17} />
                Map
              </button>
            </div>
            {!showMap && (
              <div
                className="guide-caption"
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  touch.current =
                    e.touches.length === 1
                      ? { x: t.clientX, y: t.clientY }
                      : null;
                }}
                onTouchEnd={(e) => {
                  if (!touch.current) return;
                  const t = e.changedTouches[0],
                    dx = t.clientX - touch.current.x,
                    dy = t.clientY - touch.current.y;
                  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
                    stepStop(dx < 0 ? 1 : -1);
                  touch.current = null;
                }}
              >
                <div>
                  <span>
                    {current.time} · Stop {stops.indexOf(current) + 1} of{" "}
                    {stops.length}
                  </span>
                  {stops.length > 1 && (
                    <div className="guide-arrows">
                      {[-1, 1].map((step) => (
                        <button
                          key={step}
                          aria-label={step < 0 ? "Previous stop" : "Next stop"}
                          onClick={() => stepStop(step)}
                        >
                          {step < 0 ? <ChevronLeft /> : <ChevronRight />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <section key={current.id} aria-live="polite">
                  <h2>{current.location}</h2>
                  <p>{current.description}</p>
                </section>
                {image && (
                  <small>
                    <a
                      href={image.attributionUrl || image.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {image.attributionLabel || image.sourceLabel}
                    </a>{" "}
                    {image.licenseLabel}
                  </small>
                )}
              </div>
            )}
            {showMap && (
              <div className="guide-key">
                <span>
                  {hasFiniteCoordinates(current)
                    ? "Stop order · Straight lines"
                    : "No coordinates for this stop"}
                </span>
                <strong>{current.location}</strong>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

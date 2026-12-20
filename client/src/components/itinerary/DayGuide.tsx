import { useEffect, useRef, useState, type ReactNode } from "react";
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
  const [map, setMap] = useState(false);
  const [panel, setPanel] = useState<"move" | "costs" | null>(null);
  const [message, setMessage] = useState("");
  const day = days[dayIndex] ?? days[0];
  const stops = day.activities;
  const current = stops.find((stop) => stop.id === selected) ?? stops[0];
  const image = images[current?.id];
  const hasMap = stops.some(hasFiniteCoordinates);
  const showMap = map && hasMap;
  const activeRow = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeRow.current?.scrollIntoView({ block: "nearest" });
  }, [current, panel]);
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
    setMessage("");
  }

  function moveTo(target: number) {
    const nextDays = moveStop(days, day, current, target);
    onUpdate?.({ ...itinerary, days: nextDays });
    select("");
    setMessage(`${current.location} moved to Day ${days[target].day}`);
  }

  return (
    <section className="guide" aria-label="Day view">
      <div className="guide-plan">
        <div className="guide-heading">
          <div className="guide-actions">{actions}</div>
          <h1>{destination}</h1>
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
                Day {d.day}
              </button>
            ))}
          </nav>
        </div>
        <div className="guide-scroll" key={day.day}>
          <h2>{day.theme}</h2>
          <ol>
            {stops.map((stop, i) => (
              <li key={stop.id}>
                <button
                  ref={current === stop ? activeRow : null}
                  onClick={() => select(stop.id)}
                  aria-pressed={current === stop}
                >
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
        <div className="guide-bottom">
          <p role="status">{message}</p>
          {panel === "move" && current && (
            <div className="guide-move">
              <strong>Move {current.location} to</strong>
              {days.map(
                (d, i) =>
                  d !== day && (
                    <button key={d.day} onClick={() => moveTo(i)}>
                      Day {d.day}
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
            {!showMap && image && (
              <img
                className="guide-photo"
                key={"photo-" + current.id}
                src={image.url}
                alt=""
              />
            )}
            <div className="guide-switch">
              <button aria-pressed={!showMap} onClick={() => setMap(false)}>
                <Camera size={17} />
                {image ? "Photo" : "Details"}
              </button>
              <button
                aria-pressed={showMap}
                disabled={!hasMap}
                onClick={() => setMap(true)}
              >
                <MapIcon size={17} />
                Map
              </button>
            </div>
            {!showMap && (
              <div className="guide-caption">
                <div>
                  <span>
                    {current.time} · Stop {stops.indexOf(current) + 1} of{" "}
                    {stops.length}
                  </span>
                  <div className="guide-arrows">
                    {[-1, 1].map((step) => (
                      <button
                        key={step}
                        aria-label={step < 0 ? "Previous stop" : "Next stop"}
                        onClick={() =>
                          select(
                            stops[
                              (stops.indexOf(current) + step + stops.length) %
                                stops.length
                            ].id,
                          )
                        }
                      >
                        {step < 0 ? <ChevronLeft /> : <ChevronRight />}
                      </button>
                    ))}
                  </div>
                </div>
                <h2 key={current.id}>{current.location}</h2>
                <p>{current.description}</p>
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

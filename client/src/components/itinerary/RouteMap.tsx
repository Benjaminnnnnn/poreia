import L from "leaflet";
import { mapTiles } from "@/lib/mapTiles";
import { useEffect, useRef } from "react";
import { hasFiniteCoordinates } from "@/lib/coordinates";
import type { Activity } from "@/types";

export default function RouteMap({
  stops,
  selected,
  onSelect,
}: {
  stops: Activity[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    const view = L.map(node.current!, { zoomControl: false, zoomSnap: 0.25 });
    map.current = view;
    mapTiles().addTo(view);
    L.control.zoom({ position: "topright" }).addTo(view);
    const observer = new ResizeObserver(() => view.invalidateSize());
    observer.observe(node.current!);
    return () => {
      observer.disconnect();
      view.remove();
    };
  }, []);

  useEffect(() => {
    const view = map.current!;
    const group = L.layerGroup().addTo(view);
    const points: L.LatLngTuple[] = [];
    const markers: L.Marker[] = [];
    stops.forEach((stop, i) => {
      if (!hasFiniteCoordinates(stop)) return;
      const point: L.LatLngTuple = [stop.lat, stop.lng];
      points.push(point);
      markers.push(
        L.marker(point, {
          title: stop.location,
          icon: L.divIcon({
            className: "guide-pin",
            html: `<b>${i + 1}</b>`,
            iconSize: [34, 34],
          }),
        })
          .addTo(group)
          .on("click", () => select.current(stop.id)),
      );
    });
    if (points.length) {
      L.polyline(points, {
        color: "#fff",
        weight: 8,
        interactive: false,
      }).addTo(group);
      L.polyline(points, {
        color: "#ce4b27",
        weight: 4,
        dashArray: "8 7",
        className: "guide-path",
        interactive: false,
      }).addTo(group);
      const bounds = L.latLngBounds(points);
      const padding = L.point(46, Math.min(view.getSize().y * 0.23, 110));
      if (
        view.getZoom() &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        view.flyToBounds(bounds, { padding, maxZoom: 17, duration: 0.85 });
      } else view.fitBounds(bounds, { padding, maxZoom: 17, animate: false });
    } else view.setView([0, 0], 2);
    // Keep the geographic anchor fixed when nearby labels would overlap.
    function separateLabels() {
      const placed: L.Point[] = [];
      for (const marker of markers) {
        const anchor = view.latLngToContainerPoint(marker.getLatLng());
        const label = marker.getElement()?.querySelector("b");
        if (!label) continue;
        let offset = 0;
        while (placed.some((p) => anchor.add([offset, 0]).distanceTo(p) < 38)) {
          offset += anchor.x < view.getSize().x / 2 ? 40 : -40;
        }
        placed.push(anchor.add([offset, 0]));
        label.style.translate = offset + "px";
        label.style.setProperty("--line-width", Math.abs(offset) + "px");
        label.style.setProperty(
          "--line-start",
          14 - Math.max(0, offset) + "px",
        );
      }
    }
    separateLabels();
    view.on("zoomend resize", separateLabels);
    return () => {
      view.off("zoomend resize", separateLabels);
      group.remove();
    };
  }, [stops]);

  useEffect(() => {
    const active = stops.findIndex((stop) => stop.id === selected);
    map.current!.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        const element = layer.getElement();
        const match = element?.textContent === String(active + 1);
        element?.classList.toggle("guide-active", match);
        layer.setZIndexOffset(match ? 1000 : 0);
      }
    });
  }, [stops, selected]);

  return <div ref={node} className="guide-map" aria-label="Map of stops" />;
}

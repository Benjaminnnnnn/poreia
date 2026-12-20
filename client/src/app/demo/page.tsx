"use client";

import { useState } from "react";
import DayGuide from "@/components/itinerary/DayGuide";
import type { TravelItinerary } from "@/types";

const kyoto: TravelItinerary = {
  destination: "Kyoto, Japan",
  title: "Three days in Kyoto",
  overview: "Temples, street food and an afternoon on the river.",
  currency: "¥",
  totalDays: 3,
  totalBudget: 10800,
  budgetBreakdown: [],
  days: [
    {
      day: 1,
      theme: "The lanes of Higashiyama",
      activities: [
        {
          id: "kiyomizu",
          location: "Kiyomizu-dera",
          time: "08:00",
          costEstimate: 500,
          lat: 34.9949,
          lng: 135.785,
          description:
            "Start on the wooden terrace above the trees. Look west across the rooftops before heading down the hill.",
        },
        {
          id: "lanes",
          location: "Ninenzaka",
          time: "10:00",
          costEstimate: 800,
          lat: 34.9981,
          lng: 135.7808,
          description:
            "Follow the stone steps past wooden shopfronts. Leave time to browse the ceramics.",
        },
        {
          id: "market",
          location: "Nishiki Market",
          time: "12:30",
          costEstimate: 2500,
          lat: 35.005,
          lng: 135.7649,
          description:
            "Share a few skewers for lunch. Leave room for a hot rolled omelet from one of the market stalls.",
        },
        {
          id: "yasaka",
          location: "Yasaka Pagoda",
          time: "17:30",
          costEstimate: 0,
          lat: 34.9986,
          lng: 135.7792,
          description:
            "Walk up the lane as the shop lights come on. The best view of the pagoda is from the bend in the street.",
        },
      ],
    },
    {
      day: 2,
      theme: "Along the Katsura River",
      activities: [
        {
          id: "grove",
          location: "Arashiyama Bamboo Grove",
          time: "07:30",
          costEstimate: 0,
          lat: 35.017,
          lng: 135.6714,
          description:
            "Take the path beneath the bamboo canopy while the light is still low.",
        },
        {
          id: "bridge",
          location: "Togetsukyo Bridge",
          time: "10:30",
          costEstimate: 0,
          lat: 35.0129,
          lng: 135.6778,
          description:
            "Cross the bridge on foot for a view of the mountains framing the river.",
        },
        {
          id: "river",
          location: "Arashiyama Boat Rental",
          time: "14:00",
          costEstimate: 2000,
          lat: 35.0134,
          lng: 135.6742,
          description:
            "Rent a rowboat near the bridge and drift along the wooded bank.",
        },
      ],
    },
    {
      day: 3,
      theme: "From the gates to Gion",
      activities: [
        {
          id: "inari",
          location: "Fushimi Inari Taisha",
          time: "08:30",
          costEstimate: 0,
          lat: 34.9671,
          lng: 135.7727,
          description:
            "Walk through the vermilion gates, then take the train north into the city.",
        },
        {
          id: "tea",
          location: "Gion tea ceremony",
          time: "15:30",
          costEstimate: 5000,
          lat: 35.0034,
          lng: 135.7753,
          description:
            "Set aside an hour for a bowl of matcha and a seasonal sweet in Gion.",
        },
        {
          id: "shrine",
          location: "Yasaka Shrine",
          time: "18:00",
          costEstimate: 0,
          lat: 35.0037,
          lng: 135.7785,
          description:
            "Finish the evening under the lanterns, a short walk from the tea house.",
        },
      ],
    },
  ],
};
const images = Object.fromEntries(
  kyoto.days.flatMap((day) =>
    day.activities.map(({ id }) => [
      id,
      {
        url: `/kyoto/${id}.webp`,
        attributionLabel: "Photo credits",
        attributionUrl: "/kyoto/credits.txt",
      },
    ]),
  ),
);

export default function Demo() {
  const [trip, setTrip] = useState(kyoto);
  return (
    <div className="h-full bg-white pt-[66px] min-[741px]:pt-20">
      <DayGuide
        itinerary={trip}
        images={images}
        onUpdate={setTrip}
        actions={<span>Sample trip · Changes reset on reload</span>}
      />
    </div>
  );
}

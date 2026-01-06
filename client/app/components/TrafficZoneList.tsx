"use client";

import {TrafficZone} from "../page";
import TrafficZoneCard from "./TrafficZoneCard";

interface TrafficZoneListProps {
    zones: TrafficZone[];
    averageTraffic: number;
    getTrafficLevel: (cars: number) => "low" | "moderate" | "high" | "critical";
    getTrafficColor: (level: string) => string;
    getTrafficBadgeVariant: (level: string) => "default" | "secondary" | "destructive" | "outline";
    getTrafficLabel: (level: string) => string;
}

export default function TrafficZoneList({
    zones,
    averageTraffic,
    getTrafficLevel,
    getTrafficColor,
    getTrafficBadgeVariant,
    getTrafficLabel,
}: TrafficZoneListProps) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {zones.map((zone) => (
                <TrafficZoneCard
                    key={zone.id}
                    id={zone.id}
                    name={zone.name}
                    cars={zone.cars}
                    averageTraffic={averageTraffic}
                    getTrafficLevel={getTrafficLevel}
                    getTrafficColor={getTrafficColor}
                    getTrafficBadgeVariant={getTrafficBadgeVariant}
                    getTrafficLabel={getTrafficLabel}
                />
            ))}
        </div>
    );
}

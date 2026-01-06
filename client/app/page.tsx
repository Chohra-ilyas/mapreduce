"use client";

import {useEffect, useState} from "react";
import axios from "axios";
import {io} from "socket.io-client";

import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import {Car, TrendingUp, TrendingDown, Activity} from "lucide-react";
import TrafficHeader from "./components/TrafficHeader";
import StatsCard from "./components/StatsCard";
import TrafficZoneList from "./components/TrafficZoneList";

type TrafficZone = {
    id: string;
    name: string;
    cars: number;
};

type TrafficData = {
    zones: TrafficZone[];
    lastUpdate: string;
    totalVehicles: number;
    averageTraffic: number;
};

export default function Dashboard() {
    const [data, setData] = useState<TrafficData>({
        zones: [],
        lastUpdate: new Date().toISOString(),
        totalVehicles: 0,
        averageTraffic: 0,
    });

    // Calculate total vehicles & average
    const calculateStats = (zones: TrafficZone[]) => {
        const total = zones.reduce((sum, zone) => sum + zone.cars, 0);
        const average = zones.length > 0 ? Math.round(total / zones.length) : 0;
        return {total, average};
    };

    // Map traffic level for styling & labels
    const getTrafficLevel = (cars: number) =>
        cars < 11000 ? "low" : cars < 12500 ? "moderate" : cars < 14000 ? "high" : "critical";

    const getTrafficColor = (level: string) => {
        switch (level) {
            case "low":
                return "bg-green-500";
            case "moderate":
                return "bg-blue-500";
            case "high":
                return "bg-orange-500";
            case "critical":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    const getTrafficBadgeVariant = (level: string) => {
        switch (level) {
            case "low":
                return "secondary";
            case "moderate":
                return "default";
            case "high":
            case "critical":
                return "destructive";
            default:
                return "outline";
        }
    };

    const getTrafficLabel = (level: string) => {
        switch (level) {
            case "low":
                return "Light";
            case "moderate":
                return "Moderate";
            case "high":
                return "Heavy";
            case "critical":
                return "Severe";
            default:
                return "N/A";
        }
    };

    // =====================
    // Fetch initial REST data
    // =====================
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get("http://localhost:3000/traffic");
                const raw = res.data;

                const zones: TrafficZone[] = Object.entries(raw).map(([city, value]) => {
                    const parsed = JSON.parse(value as string);
                    return {
                        id: city,
                        name: parsed.city,
                        cars: parsed.cars,
                    };
                });

                const {total, average} = calculateStats(zones);

                setData({
                    zones,
                    lastUpdate: new Date().toISOString(),
                    totalVehicles: total,
                    averageTraffic: average,
                });
            } catch (err) {
                console.error("Failed to fetch traffic data:", err);
            }
        };

        fetchData();
    }, []);

    // =====================
    // Socket.IO real-time updates
    // =====================
    useEffect(() => {
        const socket = io("http://localhost:3000");

        socket.on("traffic-update", (raw) => {
            const zones: TrafficZone[] = Object.entries(raw).map(([city, value]) => {
                const parsed = JSON.parse(value as string);
                return {
                    id: city,
                    name: parsed.city,
                    cars: parsed.cars,
                };
            });

            const {total, average} = calculateStats(zones);

            setData({
                zones,
                lastUpdate: new Date().toISOString(),
                totalVehicles: total,
                averageTraffic: average,
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            <TrafficHeader />

            <main className="container mx-auto px-4 py-8 space-y-8">
                {/* Statistics Overview */}
                <div className="grid gap-4 md:grid-cols-3">
                    <StatsCard
                        title="Monitored Zones"
                        value={data.zones.length}
                        description="Active zones"
                        icon={<Activity className="h-4 w-4 text-muted-foreground" />}
                    />
                    <StatsCard
                        title="Total Vehicles"
                        value={data.totalVehicles.toLocaleString()}
                        description="Across all zones"
                        icon={<Car className="h-4 w-4 text-muted-foreground" />}
                    />
                    <StatsCard
                        title="Average Traffic"
                        value={data.averageTraffic.toLocaleString()}
                        description="Vehicles per zone"
                        icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
                    />
                </div>

                {/* Traffic Zones */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold tracking-tight">Traffic Zones</h2>
                        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
                            Last update: {new Date(data.lastUpdate).toLocaleTimeString()}
                        </p>
                    </div>

                    {data.zones.length === 0 ? (
                        <Alert>
                            <Activity className="h-4 w-4" />
                            <AlertTitle>Waiting for data</AlertTitle>
                            <AlertDescription>Connecting to traffic server...</AlertDescription>
                        </Alert>
                    ) : (
                        <TrafficZoneList
                            zones={data.zones}
                            averageTraffic={data.averageTraffic}
                            getTrafficLevel={getTrafficLevel}
                            getTrafficColor={getTrafficColor}
                            getTrafficBadgeVariant={getTrafficBadgeVariant}
                            getTrafficLabel={getTrafficLabel}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}

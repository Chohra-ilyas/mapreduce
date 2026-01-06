"use client";

import {Card, CardHeader, CardContent, CardTitle, CardDescription} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Progress} from "@/components/ui/progress";
import {Car, TrendingUp, TrendingDown} from "lucide-react";

interface TrafficZoneCardProps {
    id: string;
    name: string;
    cars: number;
    averageTraffic: number;
    getTrafficLevel: (cars: number) => "low" | "moderate" | "high" | "critical";
    getTrafficColor: (level: string) => string;
    getTrafficBadgeVariant: (level: string) => "default" | "secondary" | "destructive" | "outline";
    getTrafficLabel: (level: string) => string;
}

export default function TrafficZoneCard({
    id,
    name,
    cars,
    averageTraffic,
    getTrafficLevel,
    getTrafficColor,
    getTrafficBadgeVariant,
    getTrafficLabel,
}: TrafficZoneCardProps) {
    const level = getTrafficLevel(cars);
    const progress = Math.min((cars / 15000) * 100, 100);
    const isAboveAverage = cars > averageTraffic;
    const percentage = ((Math.abs(cars - averageTraffic) / averageTraffic) * 100).toFixed(1);

    function formatCityName(name: string) {
        // Capitalize the first letter
        let formatted = name.charAt(0).toUpperCase() + name.slice(1);

        // Insert space before a sequence of lowercase followed by lowercase-uppercase boundary
        // This is a naive approach for simple concatenated names
        formatted = formatted.replace(/([a-z])([A-Z])/g, "$1 $2");

        // Optionally, split by known patterns for your cities
        // For example: chlefcenter -> Chlef Center
        if (formatted.toLowerCase() === "chlefcenter") return "Chlef Center";

        return formatted;
    }

    return (
        <Card key={id} className="overflow-hidden transition-all hover:shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-lg">{formatCityName(name)}</CardTitle>
                        <CardDescription className="text-xs">Zone ID: {id}</CardDescription>
                    </div>
                    <Badge variant={getTrafficBadgeVariant(level)}>{getTrafficLabel(level)}</Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-end justify-between">
                    <div className="space-y-1">
                        <p className="text-3xl font-bold">{cars.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">vehicles</p>
                    </div>
                    <div className={`p-3 rounded-full ${getTrafficColor(level)} bg-opacity-10`}>
                        <Car
                            className={`h-5 w-5 ${getTrafficColor(level).replace("bg-", "text-")}`}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Capacity</span>
                        <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                <div
                    className={`flex items-center gap-2 text-xs ${
                        isAboveAverage
                            ? "text-orange-600 dark:text-orange-400"
                            : "text-green-600 dark:text-green-400"
                    }`}
                >
                    {isAboveAverage ? (
                        <TrendingUp className="h-3 w-3" />
                    ) : (
                        <TrendingDown className="h-3 w-3" />
                    )}
                    <span>
                        {isAboveAverage ? "+" : "-"}
                        {percentage}% {isAboveAverage ? "above average" : "below average"}
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}

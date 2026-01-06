"use client";

import {Car} from "lucide-react";
import {Badge} from "@/components/ui/badge";

export default function TrafficHeader() {
    return (
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="container mx-auto px-4 py-6 flex items-center justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <Car className="h-8 w-8 text-blue-600" />
                        <h1 className="text-3xl font-bold tracking-tight">Traffic Monitor</h1>
                    </div>
                    <p className="text-sm text-muted-foreground">Real-time traffic monitoring</p>
                </div>
                <Badge variant="outline" className="gap-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live
                </Badge>
            </div>
        </header>
    );
}

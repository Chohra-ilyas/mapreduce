"use client";

import {Card, CardHeader, CardTitle, CardContent} from "@/components/ui/card";

interface StatsCardProps {
    title: string;
    value: number | string;
    description: string;
    icon?: React.ReactNode;
}

export default function StatsCard({title, value, description, icon}: StatsCardProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardContent>
        </Card>
    );
}

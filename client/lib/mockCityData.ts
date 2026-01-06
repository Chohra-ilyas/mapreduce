export type Alert = {
    type: "TRAFFIC" | "POLLUTION" | "ENERGY";
    message: string;
    level: "INFO" | "WARNING" | "CRITICAL";
    timestamp: string;
};

export type Zone = {
    id: string;
    name: string;
    metrics: {
        traffic: number;
        pollution: number;
        energy: number;
    };
    alerts: Alert[];
};

export type CityResponse = {
    city: {id: string; name: string};
    lastUpdate: string;
    zones: Zone[];
};

export const mockCityData: CityResponse = {
    city: {id: "chlef", name: "Chlef Smart City"},
    lastUpdate: "2026-01-05T10:30:00Z",
    zones: [
        {
            id: "center",
            name: "Center",
            metrics: {traffic: 85, pollution: 90, energy: 75},
            alerts: [
                {
                    type: "TRAFFIC",
                    message: "Traffic congestion detected",
                    level: "CRITICAL",
                    timestamp: "2026-01-05T10:25:00Z",
                },
                {
                    type: "POLLUTION",
                    message: "Air quality very poor",
                    level: "WARNING",
                    timestamp: "2026-01-05T10:20:00Z",
                },
            ],
        },
        {
            id: "north",
            name: "North District",
            metrics: {traffic: 40, pollution: 30, energy: 60},
            alerts: [],
        },
        {
            id: "south",
            name: "South District",
            metrics: {traffic: 55, pollution: 82, energy: 45},
            alerts: [
                {
                    type: "POLLUTION",
                    message: "Air quality dangerous",
                    level: "CRITICAL",
                    timestamp: "2026-01-05T10:15:00Z",
                },
            ],
        },
    ],
};

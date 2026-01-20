import { create } from "zustand";

interface MetricPoint {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    timestamp: number;
}

interface MetricsState {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    history: MetricPoint[];
    status: "connecting" | "connected" | "disconnected";
    setMetrics: (cpu: number, memory: number,disk:number) => void;
    setStatus: (status: MetricsState["status"]) => void;
}

export const useMetricsStore = create<MetricsState>((set) => ({
    cpuUsage: 0,
    memoryUsage: 0,
    diskUsage: 0,
    history: [],
    status: "connecting",

    setMetrics: (cpu, memory, disk) =>
        set((state) => ({
            cpuUsage: cpu,
            memoryUsage: memory,
            diskUsage: disk,
            history: [
                ...state.history.slice(-59),
                { cpuUsage: cpu, memoryUsage: memory, diskUsage:disk, timestamp: Date.now() },
            ],
        })),

    setStatus: (status) => set({ status }),
}));
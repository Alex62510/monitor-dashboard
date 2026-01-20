"use client";

import { useEffect, useRef } from "react";
import { useMetricsStore } from "@/shared/store";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL|| 'http://localhost:3003';
const MAX_RETRIES = 10;

export default function Dashboard() {
    const {
        cpuUsage,
        memoryUsage,
        diskUsage,
        history,
        status,
        setMetrics,
        setStatus,
    } = useMetricsStore();

    const retryCount = useRef(0);
    const wsRef = useRef<WebSocket | null>(null);
    const CPU_COLOR = "#6366f1";
    const MEMORY_COLOR = "#22c55e";
    const DISK_COLOR = "#f59e0b";

    useEffect(() => {
        let timeout: NodeJS.Timeout;

        const connect = () => {
            setStatus("connecting");
            const ws = new WebSocket(WS_URL);
            wsRef.current = ws;

            ws.onopen = () => {
                retryCount.current = 0;
                setStatus("connected");
            };

            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                setMetrics(data.cpuUsage, data.memoryUsage,data.diskUsage);
            };

            ws.onclose = () => {
                setStatus("disconnected");

                if (retryCount.current < MAX_RETRIES) {
                    const delay = Math.min(1000 * 2 ** retryCount.current, 10000);
                    retryCount.current += 1;
                    timeout = setTimeout(connect, delay);
                }
            };

            ws.onerror = () => {
                ws.close();
            };
        };

        connect();

        return () => {
            clearTimeout(timeout);
            wsRef.current?.close();
        };
    }, [setMetrics, setStatus]);

    return (
        <div className="min-h-screen bg-white p-6">
            <h1 className="text-3xl font-semibold text-center mb-2 text-yellow-600">
                System Monitor Dashboard
            </h1>

            <p
                className={`text-center mb-6 ${
                    status === "connected"
                        ? "text-green-600"
                        : status === "connecting"
                            ? "text-yellow-600"
                            : "text-red-600"
                }`}
            >
                ● {status}
            </p>

            <div className="flex justify-center gap-6 mb-8">
                <div className="w-48 rounded-xl border p-4 text-center">
                    <div className="text-sm text-gray-500" style={{color: CPU_COLOR}}>CPU Usage</div>
                    <div className="text-2xl font-bold" style={{color: CPU_COLOR}}>{cpuUsage}%</div>
                </div>

                <div className="w-48 rounded-xl border p-4 text-center">
                    <div className="text-sm text-gray-500" style={{color: MEMORY_COLOR}}>RAM Usage</div>
                    <div className="text-2xl font-bold" style={{color: MEMORY_COLOR}}>{memoryUsage}%</div>
                </div>
                <div className="w-48 rounded-xl border p-4 text-center">
                    <div className="text-sm" style={{color: DISK_COLOR}}>Disk C: Usage</div>
                    <div className="text-2xl font-bold" style={{color: DISK_COLOR}}>{diskUsage}%</div>
                </div>
            </div>

            <div className="flex justify-center">
                <LineChart width={700} height={320} data={history}>
                    <XAxis
                        dataKey="timestamp"
                        tickFormatter={(t) =>
                            new Date(t).toLocaleTimeString("en-GB", {
                                hour12: false,
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                            })
                        }
                    />
                    <YAxis />
                    <Tooltip />
                    <CartesianGrid strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="cpuUsage" stroke="#6366f1" dot={false} />
                    <Line
                        type="monotone"
                        dataKey="memoryUsage"
                        stroke="#22c55e"
                        dot={false}
                    />
                    <Line type="monotone" dataKey="diskUsage" stroke={DISK_COLOR} dot={false} />
                </LineChart>
            </div>
        </div>
    );
}
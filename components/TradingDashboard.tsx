"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { InteractiveTradingChart } from "@/components/InteractiveTradingChart";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCcw, TrendingUp } from "lucide-react";

export function TradingDashboard() {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [timeframe, setTimeframe] = useState("1h");

    const timeframes = [
        { label: "1h", value: "1h" },
        { label: "2h", value: "2h" },
        { label: "4h", value: "4h" },
        { label: "12h", value: "12h" },
    ];

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/data?timeframe=${timeframe}`);
            const result = await response.json();
            if (result.error) throw new Error(result.error);
            setData(result);
            setError(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [timeframe]);

    return (
        <div className="flex flex-col gap-6 p-8 min-h-screen bg-background text-foreground">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">TradeFlow Terminal</h1>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-emerald-500 border-emerald-500/20 bg-emerald-500/10">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            MNQ.FUT
                        </Badge>
                        <span className="text-sm text-muted-foreground">CME Globex • {timeframe} Interval</span>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchData}
                    disabled={loading}
                    className="gap-2"
                >
                    <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh Data
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
                <Card className="lg:col-span-3 flex flex-col overflow-hidden border-border bg-card/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
                        <div className="space-y-0.5">
                            <CardTitle className="text-lg">MNQ Futures</CardTitle>
                            <CardDescription>Real-time OHLCV visualization from Databento</CardDescription>
                        </div>
                        <div className="flex bg-zinc-900 border border-zinc-800 rounded-md p-1">
                            {timeframes.map((tf) => (
                                <button
                                    key={tf.value}
                                    onClick={() => setTimeframe(tf.value)}
                                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${timeframe === tf.value
                                        ? "bg-zinc-800 text-white shadow-sm"
                                        : "text-zinc-500 hover:text-white"
                                        }`}
                                >
                                    {tf.label}
                                </button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 min-h-[600px] relative">
                        {loading ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10 backdrop-blur-[2px]">
                                <div className="flex flex-col items-center gap-2">
                                    <RefreshCcw className="w-8 h-8 animate-spin text-primary" />
                                    <p className="text-sm font-medium text-muted-foreground">Loading chart data...</p>
                                </div>
                            </div>
                        ) : error ? (
                            <div className="absolute inset-0 flex items-center justify-center text-destructive p-8 text-center">
                                <div>
                                    <p className="font-bold">Error loading data</p>
                                    <p className="text-sm opacity-80">{error}</p>
                                    <Button variant="outline" className="mt-4" onClick={fetchData}>Try Again</Button>
                                </div>
                            </div>
                        ) : (
                            <InteractiveTradingChart data={data} />
                        )}
                    </CardContent>
                </Card>

                <div className="flex flex-col gap-6">
                    <Card className="border-border bg-card/50 backdrop-blur-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Market Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Instrument</span>
                                    <span className="text-sm font-mono font-bold">MNQH2025</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Last Refresh</span>
                                    <span className="text-sm font-mono">{new Date().toLocaleTimeString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Data Source</span>
                                    <span className="text-sm font-bold text-blue-500">GLBX.MDP3</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card/50 backdrop-blur-sm flex-1">
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Stats Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Candles</p>
                                    <p className="text-2xl font-mono font-bold">{data.length}</p>
                                </div>
                                {data.length > 0 && (
                                    <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Last Close</p>
                                        <p className="text-2xl font-mono font-bold text-emerald-500">
                                            {data[data.length - 1].close.toLocaleString()}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

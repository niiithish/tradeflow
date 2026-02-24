import React, { Component } from 'react';
import { format } from "d3-format";
import { timeFormat } from "d3-time-format";

import {
    Chart,
    ChartCanvas,
    XAxis,
    YAxis,
    CandlestickSeries,
    MouseCoordinateX,
    MouseCoordinateY,
    CrossHairCursor,
    EdgeIndicator,
    ZoomButtons,
    DrawingObjectSelector
} from "react-financial-charts";
import { TimeScale } from "react-financial-charts/lib/scale";

// Drawing Tools
import {
    TrendLine,
    InteractiveText,
    InteractiveYCoordinate,
    FibonacciRetracement,
    StandardDeviationChannel,
    EquidistantChannel,
    MACDSeries
} from "react-financial-charts";

import { scaleTime } from "d3-scale";

export const InteractiveTradingChart = ({ data }: { data: any[] }) => {
    const [trendlines, setTrendlines] = React.useState<any[]>([]);
    const [enableTrendLine, setEnableTrendLine] = React.useState(false);

    if (!data || data.length === 0) return <div>No data to display</div>;

    const margin = { left: 80, right: 80, top: 30, bottom: 50 };
    const height = 600;
    const width = 1200; // Will be responsive in production wrapper

    // Convert our API data 'time' to Javascript Date objects as react-financial-charts expects
    const formattedData = data.map(d => ({
        ...d,
        date: new Date(d.time * 1000)
    }));

    const xAccessor = (d: any) => d.date;
    const xExtents = [
        xAccessor(formattedData[formattedData.length - 100] || formattedData[0]),
        xAccessor(formattedData[formattedData.length - 1]),
    ];

    const handleTrendlineComplete = (e: any, newTrendLines: any) => {
        setEnableTrendLine(false);
        setTrendlines(newTrendLines);
    };

    return (
        <div className="relative w-full h-full text-foreground flex">
            {/* Basic Drawing Toolbar */}
            <div className="flex flex-col bg-zinc-900 border-r border-zinc-800 p-2 gap-2 z-10 w-12 items-center">
                <button
                    title="Trendline"
                    onClick={() => setEnableTrendLine(!enableTrendLine)}
                    className={`p-2 rounded hover:bg-zinc-800 ${enableTrendLine ? 'bg-primary text-primary-foreground' : 'text-zinc-400'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="19" y2="5"></line></svg>
                </button>
            </div>

            <div className="flex-1 bg-[#0b0e11] cursor-crosshair overflow-hidden">
                <ChartCanvas
                    height={height}
                    ratio={1}
                    width={width} // we will need to make this auto-resize
                    margin={margin}
                    data={formattedData}
                    seriesName="MNQ"
                    xAccessor={xAccessor}
                    xScale={scaleTime()}
                    xExtents={xExtents}
                    displayXAccessor={(showData: any) => showData?.date}
                >
                    <Chart id={1} yExtents={(d: any) => [d.high, d.low]}>
                        <XAxis axisAt="bottom" orient="bottom" />
                        <YAxis axisAt="right" orient="right" ticks={5} />
                        <MouseCoordinateX
                            at="bottom"
                            orient="bottom"
                            displayFormat={timeFormat("%Y-%m-%d %H:%M")}
                        />
                        <MouseCoordinateY
                            at="right"
                            orient="right"
                            displayFormat={format(".2f")}
                        />

                        <CandlestickSeries />

                        <TrendLine
                            ref={React.createRef()}
                            enabled={enableTrendLine}
                            type="RAY"
                            snap={false}
                            snapTo={(d: any) => [d.high, d.low]}
                            onStart={() => console.log()}
                            onComplete={handleTrendlineComplete}
                            trends={trendlines}
                            appearance={{ stroke: "#ffffff", strokeWidth: 1 }}
                        />

                        <EdgeIndicator
                            itemType="last"
                            orient="right"
                            edgeAt="right"
                            yAccessor={(d: any) => d.close}
                            fill={(d: any) => d.close > d.open ? "#6BA583" : "#FF5353"}
                        />
                    </Chart>

                    <CrossHairCursor />
                    <DrawingObjectSelector
                        enabled={true}
                        getInteractiveNodes={() => []}
                        drawingObjectMap={{}}
                        onSelect={() => { }}
                    />
                </ChartCanvas>
            </div>
        </div>
    );
};

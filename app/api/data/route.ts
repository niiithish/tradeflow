import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export async function GET(req: NextRequest) {
    const filePath = path.join(process.cwd(), 'data/GLBX-20260224-QNSYXN653E/mnq_ohlcv_1h.csv');
    const searchParams = req.nextUrl.searchParams;
    const timeframe = searchParams.get('timeframe') || '1h'; // default to 1h

    try {
        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'Data file not found' }, { status: 404 });
        }

        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            cast: true,
        });

        const formattedData = records.map((r: any) => ({
            time: Math.floor(r.time / 1000), // Convert ms to seconds
            open: r.open,
            high: r.high,
            low: r.low,
            close: r.close,
            volume: r.volume
        })).sort((a: any, b: any) => a.time - b.time);

        // Remove duplicates
        const uniqueData = Array.from(new Map(formattedData.map((item: any) => [item.time, item])).values()) as any[];

        if (timeframe === '1h') {
            return NextResponse.json(uniqueData);
        }

        let intervalSeconds;
        if (timeframe === '2h') intervalSeconds = 2 * 60 * 60;
        else if (timeframe === '4h') intervalSeconds = 4 * 60 * 60;
        else if (timeframe === '12h') intervalSeconds = 12 * 60 * 60;
        else return NextResponse.json({ error: 'Invalid timeframe' }, { status: 400 });

        const aggregatedData = [];
        let currentBucket: any = null;

        for (const candle of uniqueData) {
            // Find the start time of the bucket this candle belongs to aligned to epoch
            const bucketTimestamp = Math.floor(candle.time / intervalSeconds) * intervalSeconds;

            if (!currentBucket || currentBucket.time !== bucketTimestamp) {
                if (currentBucket) {
                    aggregatedData.push(currentBucket);
                }
                currentBucket = {
                    time: bucketTimestamp,
                    open: candle.open,
                    high: candle.high,
                    low: candle.low,
                    close: candle.close,
                    volume: candle.volume || 0
                };
            } else {
                currentBucket.high = Math.max(currentBucket.high, candle.high);
                currentBucket.low = Math.min(currentBucket.low, candle.low);
                currentBucket.close = candle.close;
                currentBucket.volume += (candle.volume || 0);
            }
        }

        if (currentBucket) {
            aggregatedData.push(currentBucket);
        }

        return NextResponse.json(aggregatedData);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

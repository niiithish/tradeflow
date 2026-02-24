import databento as db
import pandas as pd
import os

# Define paths
data_dir = "/home/nithish/Work/tradeflow/data/GLBX-20260224-QNSYXN653E"
input_file = os.path.join(data_dir, "glbx-mdp3-20250224-20260223.ohlcv-1h.dbn.zst")
output_file = os.path.join(data_dir, "mnq_ohlcv_1h.csv")

def process_data():
    print(f"Reading {input_file}...")
    
    # Load the DBN file
    stored_data = db.DBNStore.from_file(input_file)
    
    # Convert to DataFrame
    df = stored_data.to_df()
    
    # Reset index to get the timestamp as a column
    df = df.reset_index()
    
    # Selecting relevant columns and formatting
    # Databento OHLCV-1h columns usually include: ts_event, open, high, low, close, volume
    # Note: prices are usually in integer format (fixed-point), but to_df() handles scaling if metadata is present.
    
    print("Formatting data...")
    # Convert nanoseconds timestamp to milliseconds for Frontend
    df['time'] = df['ts_event'].astype('int64') // 1000000
    
    # Since MNQ has multiple contracts (front-month, back-month), we have multiple rows per hour.
    # Group by timestamp and select the contract with the highest volume for that hour.
    chart_df = df.loc[df.groupby('time')['volume'].idxmax()]
    
    # Keep only what we need for the chart and sort by time.
    chart_df = chart_df[['time', 'open', 'high', 'low', 'close', 'volume']].sort_values('time')
    
    print(f"Saving to {output_file}...")
    chart_df.to_csv(output_file, index=False)
    print("Done!")

if __name__ == "__main__":
    process_data()

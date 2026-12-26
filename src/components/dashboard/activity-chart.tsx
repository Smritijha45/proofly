"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ActivityChartPoint {
  date: string;
  views: number;
}

export function ActivityChart({ data }: { data: ActivityChartPoint[] }) {
  const hasViews = data.some((d) => d.views > 0);

  if (!hasViews) {
    return (
      <div className="flex h-[210px] flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.09] bg-[#0C0E11] px-6 text-center">
        <p className="text-[13px] font-medium text-[#C8CDD6]">
          No public views recorded yet
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#5C626E]">
          Share your public profile or case study URL to track views over the last 14 days.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[210px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="prooflyViewsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9BB0D3" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#9BB0D3" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(255,255,255,0.05)"
          />
          <XAxis
            dataKey="date"
            tick={{ fill: "#5C626E", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#5C626E", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(17, 19, 23, 0.92)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
              color: "#ECEEF2",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#8E95A2", marginBottom: "4px" }}
          />
          <Area
            type="monotone"
            dataKey="views"
            name="Views"
            stroke="#9BB0D3"
            strokeWidth={1.75}
            fill="url(#prooflyViewsGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

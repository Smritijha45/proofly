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
      <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.09] bg-[#101216]/60 px-6 text-center">
        <p className="text-sm font-medium text-[#C4C9D4]">
          No public views recorded yet
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#666D79]">
          Share your Proofly profile or published case study links to start seeing real view trends here.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="prooflyViewsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C9CFF" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#7C9CFF" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(255,255,255,0.06)"
          />
          <XAxis
            dataKey="date"
            tick={{ fill: "#666D79", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#666D79", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#15181E",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              color: "#F5F6F8",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#9298A5", marginBottom: "4px" }}
          />
          <Area
            type="monotone"
            dataKey="views"
            name="Views"
            stroke="#7C9CFF"
            strokeWidth={2}
            fill="url(#prooflyViewsGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

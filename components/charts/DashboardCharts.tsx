"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const NAVY = "#2c4573";
const GOLD = "#e2a82b";
const GREEN = "#10b981";
const AMBER = "#f59e0b";
const RED = "#ef4444";

export function TrendChart({ data }: { data: { day: string; analyzed: number; verified: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>7-Day Analysis Trend</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="analyzed" name="Analyzed" stroke={NAVY} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="verified" name="Verified" stroke={GOLD} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ReliabilityDistributionChart({ data }: { data: { band: string; count: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reliability Distribution</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="band" tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="count" fill={NAVY} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function BiasDistributionChart({ data }: { data: { name: string; value: number }[] }) {
  const colors = [GREEN, AMBER, RED];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bias Distribution</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function PublisherComparisonChart({ data }: { data: { publisher: string; reliability: number; bias: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Publisher Comparison</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" domain={[0, 100]} />
            <YAxis type="category" dataKey="publisher" tick={{ fontSize: 12 }} width={110} stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Bar dataKey="reliability" name="Avg. Reliability" fill={NAVY} radius={[0, 6, 6, 0]} />
            <Bar dataKey="bias" name="Avg. Bias" fill={GOLD} radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function TopicTrendsChart({ data }: { data: { topic: string; count: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Topic Trends</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="topic" tick={{ fontSize: 11 }} stroke="#94a3b8" angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="count" fill={GOLD} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

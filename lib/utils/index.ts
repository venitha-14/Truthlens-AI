import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function scoreLabel(score: number): "Low" | "Moderate" | "High" {
  if (score < 25) return "Low";
  if (score < 55) return "Moderate";
  return "High";
}

export function reliabilityTone(score: number): "positive" | "warning" | "negative" {
  if (score >= 75) return "positive";
  if (score >= 50) return "warning";
  return "negative";
}

export function biasTone(score: number): "positive" | "warning" | "negative" {
  if (score < 25) return "positive";
  if (score < 55) return "warning";
  return "negative";
}

export function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

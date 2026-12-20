import { describe, it, expect } from "vitest";
import { feedbackInputSchema } from "@/lib/validation/schemas";

describe("feedback submission validation", () => {
  it("accepts a valid feedback payload", () => {
    const result = feedbackInputSchema.safeParse({
      rating: 5,
      category: "Bias Detection",
      message: "Really useful breakdown of the framing on this story.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a rating outside 1-5", () => {
    const result = feedbackInputSchema.safeParse({
      rating: 7,
      category: "Bug Report",
      message: "Something broke.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid category", () => {
    const result = feedbackInputSchema.safeParse({
      rating: 3,
      category: "Not A Real Category",
      message: "Testing invalid category handling.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a message that is too short", () => {
    const result = feedbackInputSchema.safeParse({
      rating: 4,
      category: "Other",
      message: "Hi",
    });
    expect(result.success).toBe(false);
  });
});

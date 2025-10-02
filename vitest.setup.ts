import "@testing-library/jest-dom";
import React from "react";
import { vi } from "vitest";

// Next.js specific shims/mocks
// Mock next/image to render regular img during tests
vi.mock("next/image", () => ({
  default: (props: unknown) =>
    React.createElement("img", { ...(props as Record<string, unknown>) }),
}));

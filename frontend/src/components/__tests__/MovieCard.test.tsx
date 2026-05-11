import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import MovieCard from "@/components/MovieCard";

describe("MovieCard", () => {
  it("renders the movie title", () => {
    render(<MovieCard title="Inception" genre="Sci-Fi" rating={8.8} />);
    expect(screen.getByText("Inception")).toBeInTheDocument();
  });

  it("renders the genre", () => {
    render(<MovieCard title="Inception" genre="Sci-Fi" rating={8.8} />);
    expect(screen.getByText("Sci-Fi")).toBeInTheDocument();
  });

  it("renders the rating with star format", () => {
    render(<MovieCard title="Inception" genre="Sci-Fi" rating={8.8} />);
    expect(screen.getByText("★ 8.8/10")).toBeInTheDocument();
  });

  it("renders the Rate button", () => {
    render(<MovieCard title="Inception" genre="Sci-Fi" rating={8.8} />);
    expect(screen.getByRole("button", { name: "Rate" })).toBeInTheDocument();
  });
});

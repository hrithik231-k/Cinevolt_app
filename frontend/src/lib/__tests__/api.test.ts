import { describe, it, expect } from "vitest";
import { imdbTitleToDisplayMovie } from "@/lib/api";

describe("imdbTitleToDisplayMovie", () => {
  it("maps an IMDB title to a Movie object", () => {
    const title = {
      imdb_id: "tt0133093",
      title_type: "movie",
      primary_title: "The Matrix",
      original_title: "The Matrix",
      is_adult: false,
      start_year: 1999,
      end_year: null,
      runtime_minutes: 136,
      genres: "Action,Sci-Fi",
      average_rating: 8.7,
      num_votes: 2100000,
    };

    const movie = imdbTitleToDisplayMovie(title);
    expect(movie.title).toBe("The Matrix");
    expect(movie.release_year).toBe(1999);
    expect(movie.runtime_minutes).toBe(136);
    expect(movie.average_rating).toBe(8.7);
    expect(movie.genres).toHaveLength(2);
    expect(movie.genres[0].name).toBe("Action");
    expect(movie.genres[1].slug).toBe("sci-fi");
  });

  it("handles title with no genres", () => {
    const title = {
      imdb_id: "tt9999999",
      title_type: "movie",
      primary_title: "Unknown",
      original_title: null,
      is_adult: false,
      start_year: null,
      end_year: null,
      runtime_minutes: null,
      genres: null,
      average_rating: null,
      num_votes: null,
    };

    const movie = imdbTitleToDisplayMovie(title);
    expect(movie.title).toBe("Unknown");
    expect(movie.genres).toHaveLength(0);
    expect(movie.average_rating).toBe(0);
  });
});

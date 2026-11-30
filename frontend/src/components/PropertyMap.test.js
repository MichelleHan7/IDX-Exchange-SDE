
import {
  render,
  screen,
} from "@testing-library/react";

import PropertyMap from "./PropertyMap";

const originalApiKey =
  process.env.REACT_APP_GOOGLE_MAPS_API_KEY;

beforeEach(() => {
  process.env.REACT_APP_GOOGLE_MAPS_API_KEY =
    "test-api-key";
});

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
  } else {
    process.env.REACT_APP_GOOGLE_MAPS_API_KEY =
      originalApiKey;
  }
});

describe("PropertyMap Component", () => {
  test("renders an iframe for valid coordinates", () => {
    render(
      <PropertyMap
        latitude={33.6846}
        longitude={-117.8265}
      />
    );

    const iframe = screen.getByTitle(
      "Property Location Map"
    );

    const url = new URL(
      iframe.getAttribute("src")
    );

    expect(url.origin).toBe(
      "https://www.google.com"
    );

    expect(url.pathname).toBe(
      "/maps/embed/v1/place"
    );

    expect(url.searchParams.get("key")).toBe(
      "test-api-key"
    );

    expect(url.searchParams.get("q")).toBe(
      "33.6846,-117.8265"
    );

    expect(url.searchParams.get("zoom")).toBe("15");
  });

  test("accepts coordinates stored as strings", () => {
    render(
      <PropertyMap
        latitude="33.6846"
        longitude="-117.8265"
      />
    );

    expect(
      screen.getByTitle("Property Location Map")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Coordinates: 33.684600, -117.826500"
      )
    ).toBeInTheDocument();
  });

  test("generates the correct directions link", () => {
    render(
      <PropertyMap
        latitude={33.6846}
        longitude={-117.8265}
      />
    );

    const link = screen.getByRole("link", {
      name: /get directions/i,
    });

    const url = new URL(
      link.getAttribute("href")
    );

    expect(url.searchParams.get("destination")).toBe(
      "33.6846,-117.8265"
    );

    expect(link).toHaveAttribute(
      "target",
      "_blank"
    );

    expect(link).toHaveAttribute(
      "rel",
      "noopener noreferrer"
    );
  });

  test.each([
    [null, -117.8265],
    [undefined, -117.8265],
    ["", -117.8265],
    ["   ", -117.8265],
    [33.6846, null],
    [33.6846, undefined],
    ["invalid", -117.8265],
    [33.6846, "invalid"],
    [91, -117.8265],
    [-91, -117.8265],
    [33.6846, 181],
    [33.6846, -181],
    [0, -117.8265],
    [33.6846, 0],
  ])(
    "rejects invalid coordinates: %s, %s",
    (latitude, longitude) => {
      render(
        <PropertyMap
          latitude={latitude}
          longitude={longitude}
        />
      );

      expect(
        screen.getByText(
          "Location unavailable for this property."
        )
      ).toBeInTheDocument();

      expect(
        screen.queryByTitle("Property Location Map")
      ).not.toBeInTheDocument();
    }
  );

  test("handles a missing Google Maps API key", () => {
    delete process.env.REACT_APP_GOOGLE_MAPS_API_KEY;

    render(
      <PropertyMap
        latitude={33.6846}
        longitude={-117.8265}
      />
    );

    expect(
      screen.getByText(
        "Google Maps API key is not configured."
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByTitle("Property Location Map")
    ).not.toBeInTheDocument();
  });
});

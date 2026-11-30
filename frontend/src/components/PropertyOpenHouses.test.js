
import {
  render,
  screen,
  within,
} from "@testing-library/react";

import PropertyOpenHouses from "./PropertyOpenHouses";
import {
  fetchPropertyOpenHouses,
} from "../api/client";

jest.mock("../api/client", () => ({
  fetchPropertyOpenHouses: jest.fn(),
}));

const mockOpenHouse = {
  L_ListingID: "123456",
  OpenHouseDate: "2026-10-10",
  OH_StartTime: "10:00:00",
  OH_EndTime: "13:30:00",
  all_data: JSON.stringify({
    OpenHouseRemarks: "Welcome to our open house!",
  }),
};

beforeEach(() => {
  fetchPropertyOpenHouses.mockReset();
});

function renderOpenHouses() {
  return render(
    <PropertyOpenHouses listingId="123456" />
  );
}

describe("PropertyOpenHouses Component", () => {
  test("shows a loading state before results arrive", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([]);

    renderOpenHouses();

    expect(
      screen.getByRole("status")
    ).toHaveTextContent("Loading open houses...");

    expect(
      await screen.findByText(
        "No open houses scheduled"
      )
    ).toBeInTheDocument();
  });

  test("fetches open houses using the correct listing ID", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([
      mockOpenHouse,
    ]);

    renderOpenHouses();

    expect(
      await screen.findByRole("article")
    ).toBeInTheDocument();

    expect(
      fetchPropertyOpenHouses
    ).toHaveBeenCalledWith("123456");
  });

  test("renders a formatted date, time and remarks", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([
      mockOpenHouse,
    ]);

    renderOpenHouses();

    const card = await screen.findByRole("article");

    expect(
      within(card).getByRole("heading", {
        name: "Saturday, October 10, 2026",
      })
    ).toBeInTheDocument();

    expect(
      within(card).getByText(
        "10:00 AM – 1:30 PM"
      )
    ).toBeInTheDocument();

    expect(
      within(card).getByText(
        "Welcome to our open house!"
      )
    ).toBeInTheDocument();
  });

  test("handles remarks stored as an object", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([
      {
        ...mockOpenHouse,
        all_data: {
          OpenHouseRemarks: "  Come visit us!  ",
        },
      },
    ]);

    renderOpenHouses();

    expect(
      await screen.findByText("Come visit us!")
    ).toBeInTheDocument();
  });

  test.each([
    null,
    "",
    "invalid JSON",
    "[]",
    "null",
    "{}",
    '{"OpenHouseRemarks": 123}',
    '{"OpenHouseRemarks": "   "}',
  ])(
    "handles unavailable or malformed remarks: %s",
    async (rawData) => {
      fetchPropertyOpenHouses.mockResolvedValue([
        {
          ...mockOpenHouse,
          all_data: rawData,
        },
      ]);

      renderOpenHouses();

      expect(
        await screen.findByRole("article")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("Remarks", {
          exact: true,
        })
      ).not.toBeInTheDocument();
    }
  );

  test.each([
    null,
    "",
    "invalid-date",
    "2026-02-30",
  ])(
    "handles an invalid or missing date: %s",
    async (date) => {
      fetchPropertyOpenHouses.mockResolvedValue([
        {
          ...mockOpenHouse,
          OpenHouseDate: date,
        },
      ]);

      renderOpenHouses();

      expect(
        await screen.findByText(
          "Date unavailable"
        )
      ).toBeInTheDocument();
    }
  );

  test("formats ISO dates without shifting the calendar day", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([
      {
        ...mockOpenHouse,
        OpenHouseDate: "2026-10-10T00:00:00.000Z",
      },
    ]);

    renderOpenHouses();

    expect(
      await screen.findByRole("heading", {
        name: "Saturday, October 10, 2026",
      })
    ).toBeInTheDocument();
  });

  test.each([
    ["10:00:00", null, "Starts at 10:00 AM"],
    [null, "13:30:00", "Ends at 1:30 PM"],
    [null, null, "Time unavailable"],
    ["", "", "Time unavailable"],
    [undefined, undefined, "Time unavailable"],
    ["00:00:00", "12:00:00", "12:00 AM – 12:00 PM"],
    ["10:00", "11:30", "10:00 AM – 11:30 AM"],
    ["TBD", null, "Starts at TBD"],
    ["25:00:00", null, "Starts at 25:00:00"],
  ])(
    "formats time values: %s and %s",
    async (start, end, expected) => {
      fetchPropertyOpenHouses.mockResolvedValue([
        {
          ...mockOpenHouse,
          OH_StartTime: start,
          OH_EndTime: end,
        },
      ]);

      renderOpenHouses();

      expect(
        await screen.findByText(expected)
      ).toBeInTheDocument();
    }
  );

  test("renders multiple open house events", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([
      mockOpenHouse,
      {
        ...mockOpenHouse,
        OpenHouseDate: "2026-10-11",
      },
    ]);

    renderOpenHouses();

    expect(
      await screen.findAllByRole("article")
    ).toHaveLength(2);
  });

  test("renders the empty state when no events exist", async () => {
    fetchPropertyOpenHouses.mockResolvedValue([]);

    renderOpenHouses();

    expect(
      await screen.findByText(
        "No open houses scheduled"
      )
    ).toBeInTheDocument();
  });

  test("renders an error message when the API fails", async () => {
    fetchPropertyOpenHouses.mockRejectedValue(
      new Error("Network error")
    );

    renderOpenHouses();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to load open houses: Network error"
    );
  });

  test("refetches events when the listing ID changes", async () => {
    fetchPropertyOpenHouses
      .mockResolvedValueOnce([mockOpenHouse])
      .mockResolvedValueOnce([]);

    const { rerender } = renderOpenHouses();

    expect(
      await screen.findByRole("article")
    ).toBeInTheDocument();

    rerender(
      <PropertyOpenHouses listingId="654321" />
    );

    expect(
      await screen.findByText(
        "No open houses scheduled"
      )
    ).toBeInTheDocument();

    expect(
      fetchPropertyOpenHouses
    ).toHaveBeenLastCalledWith("654321");
  });
});


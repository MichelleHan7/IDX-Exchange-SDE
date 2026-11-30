
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import PropertyCard from "./PropertyCard";

const mockProperty = {
  L_ListingID: "123456",
  L_Address: "123 Main Street",
  L_City: "Irvine",
  L_State: "CA",
  L_SystemPrice: 750000,
  L_Keyword2: 3,
  LM_Dec_3: 2.5,
  LM_Int2_3: 1800,
  L_Photos: JSON.stringify([
    "https://example.com/photo1.jpg",
    "https://example.com/photo2.jpg",
  ]),
};

function renderCard(property = mockProperty) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route
          path="/"
          element={<PropertyCard property={property} />}
        />

        <Route
          path="/property/:id"
          element={<h1>Property Detail Page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("PropertyCard Component", () => {
  test("renders property price, address, location and statistics", () => {
    renderCard();

    expect(
      screen.getByRole("heading", { name: "$750,000" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("123 Main Street")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Irvine, CA")
    ).toBeInTheDocument();

    expect(screen.getByText("3 beds")).toBeInTheDocument();
    expect(screen.getByText("2.5 baths")).toBeInTheDocument();
    expect(screen.getByText("1,800 sqft")).toBeInTheDocument();
  });

  test("displays the first property photo", () => {
    renderCard();

    const image = screen.getByRole("img", {
      name: "123 Main Street - view 1",
    });

    expect(image).toHaveAttribute(
      "src",
      "https://example.com/photo1.jpg"
    );

    expect(image).toHaveAttribute("loading", "lazy");
  });

  test("links to the correct property detail page", () => {
    renderCard();

    const detailLink = screen.getByRole("link", {
      name: "View details for 123 Main Street",
    });

    expect(detailLink).toHaveAttribute(
      "href",
      "/property/123456"
    );

    fireEvent.click(detailLink);

    expect(
      screen.getByRole("heading", {
        name: "Property Detail Page",
      })
    ).toBeInTheDocument();
  });

  test("handles missing property information gracefully", () => {
    renderCard({
      L_ListingID: "123456",
      L_Address: null,
      L_City: null,
      L_State: null,
      L_SystemPrice: null,
      L_Keyword2: null,
      LM_Dec_3: null,
      LM_Int2_3: null,
      L_Photos: null,
    });

    expect(
      screen.getByText("Price unavailable")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Address unavailable")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Location unavailable")
    ).toBeInTheDocument();

    expect(screen.getByText("beds N/A")).toBeInTheDocument();
    expect(screen.getByText("baths N/A")).toBeInTheDocument();
    expect(screen.getByText("sqft N/A")).toBeInTheDocument();

    expect(
      screen.getByText("No Photo Available")
    ).toBeInTheDocument();
  });

  test("handles malformed photo JSON without crashing", () => {
    renderCard({
      ...mockProperty,
      L_Photos: "invalid JSON",
    });

    expect(
      screen.getByText("No Photo Available")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("img")
    ).not.toBeInTheDocument();
  });

  test("carousel controls change photos without navigating", () => {
    renderCard();

    fireEvent.click(
      screen.getByRole("button", { name: "Next photo" })
    );

    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://example.com/photo2.jpg"
    );

    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Previous photo" })
    );

    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://example.com/photo1.jpg"
    );

    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Property Detail Page",
      })
    ).not.toBeInTheDocument();
  });

  test("displays a placeholder when the image fails to load", () => {
    renderCard();

    fireEvent.error(screen.getByRole("img"));

    expect(
      screen.getByText("No Photo Available")
    ).toBeInTheDocument();
  });
});


import {
  render,
  screen,
  fireEvent,
  within,
} from "@testing-library/react";

import PropertyImageGallery from "./PropertyImageGallery";

const photos = [
  "https://example.com/photo1.jpg",
  "https://example.com/photo2.jpg",
  "https://example.com/photo3.jpg",
];

function renderGallery(rawPhotos = JSON.stringify(photos)) {
  return render(
    <PropertyImageGallery
      rawPhotos={rawPhotos}
      alt="Test Property"
    />
  );
}

function openGallery() {
  fireEvent.click(
    screen.getByRole("button", {
      name: "Open full-screen photo gallery",
    })
  );

  return screen.getByRole("dialog");
}

describe("PropertyImageGallery Component", () => {
  test("renders the first photo and photo counter", () => {
    renderGallery();

    expect(
      screen.getByRole("img", {
        name: "Test Property - view 1",
      })
    ).toHaveAttribute("src", photos[0]);

    expect(
      screen.getByText("1 / 3 Photos")
    ).toBeInTheDocument();
  });

  test.each([null, "", "invalid JSON", "[]"])(
    "handles missing or invalid photos: %s",
    (rawPhotos) => {
      renderGallery(rawPhotos);

      expect(
        screen.getByText("No Photos Available")
      ).toBeInTheDocument();
    }
  );

  test("selects a photo when its thumbnail is clicked", () => {
    renderGallery();

    const thumbnail = screen.getByRole("button", {
      name: "Show photo 2 of 3",
    });

    fireEvent.click(thumbnail);

    expect(
      screen.getByRole("img", {
        name: "Test Property - view 2",
      })
    ).toHaveAttribute("src", photos[1]);

    expect(thumbnail).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    expect(
      screen.getByText("2 / 3 Photos")
    ).toBeInTheDocument();
  });

  test("opens and closes the full-screen gallery", () => {
    renderGallery();

    const dialog = openGallery();

    expect(dialog).toBeInTheDocument();

    const closeButton = within(dialog).getByRole(
      "button",
      { name: "Close photo gallery" }
    );

    expect(closeButton).toHaveFocus();

    fireEvent.click(closeButton);

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();
  });

  test("navigates photos using lightbox controls", () => {
    renderGallery();

    const dialog = openGallery();

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "Next full-screen photo",
      })
    );

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[1]);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "Previous full-screen photo",
      })
    );

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[0]);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "Previous full-screen photo",
      })
    );

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[2]);
  });

  test("supports keyboard navigation and Escape", () => {
    renderGallery();

    const dialog = openGallery();

    fireEvent.keyDown(window, {
      key: "ArrowRight",
    });

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[1]);

    fireEvent.keyDown(window, {
      key: "ArrowLeft",
    });

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[0]);

    fireEvent.keyDown(window, {
      key: "Escape",
    });

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();
  });

  test("closes the lightbox when the backdrop is clicked", () => {
    renderGallery();

    const dialog = openGallery();

    fireEvent.click(dialog);

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();
  });

  test("does not close when the lightbox image is clicked", () => {
    renderGallery();

    const dialog = openGallery();

    fireEvent.click(
      within(dialog).getByRole("img")
    );

    expect(dialog).toBeInTheDocument();
  });

  test("handles a single photo without navigation arrows", () => {
    renderGallery([photos[0]]);

    expect(
      screen.getByText("1 / 1 Photos")
    ).toBeInTheDocument();

    const dialog = openGallery();

    expect(
      within(dialog).queryByRole("button", {
        name: "Next full-screen photo",
      })
    ).not.toBeInTheDocument();

    expect(
      within(dialog).queryByRole("button", {
        name: "Previous full-screen photo",
      })
    ).not.toBeInTheDocument();

    fireEvent.keyDown(window, {
      key: "ArrowRight",
    });

    expect(
      within(dialog).getByRole("img")
    ).toHaveAttribute("src", photos[0]);
  });

  test("displays a placeholder when the main image fails", () => {
    renderGallery();

    fireEvent.error(
      screen.getByRole("img", {
        name: "Test Property - view 1",
      })
    );

    expect(
      screen.getByText("Image Unavailable")
    ).toBeInTheDocument();

    const dialog = openGallery();

    expect(
      within(dialog).getByText("Image Unavailable")
    ).toBeInTheDocument();
  });

  test("handles failed thumbnail images", () => {
    renderGallery();

    const thumbnail = screen.getByRole("button", {
      name: "Show photo 2 of 3",
    });

    fireEvent.error(
      within(thumbnail).getByAltText("")
    );

    expect(
      within(thumbnail).getByText("Unavailable")
    ).toBeInTheDocument();
  });

  test("restores body scrolling when the lightbox closes", () => {
    const originalOverflow =
      document.body.style.overflow;

    renderGallery();

    const dialog = openGallery();

    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "Close photo gallery",
      })
    );

    expect(document.body.style.overflow).toBe(
      originalOverflow
    );
  });
});

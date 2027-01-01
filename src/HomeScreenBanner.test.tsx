/**
 * @vitest-environment happy-dom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeScreenBanner } from "./HomeScreenBanner.tsx";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const DESKTOP_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("HomeScreenBanner", () => {
  it("affiche les étapes iPhone", async () => {
    setUserAgent(IPHONE_SAFARI);
    render(<HomeScreenBanner appName="MonApp" />);
    expect(
      await screen.findByRole("heading", {
        name: "Ajouter MonApp à l’écran d’accueil",
      }),
    ).toBeTruthy();
    expect(screen.getByText(/Sur l’écran d’accueil/)).toBeTruthy();
  });

  it("reste caché sur ordinateur", async () => {
    setUserAgent(DESKTOP_CHROME);
    render(<HomeScreenBanner appName="MonApp" />);
    await expect(
      screen.findByRole("heading", {}, { timeout: 300 }),
    ).rejects.toThrow();
  });

  it("disparaît après Fermer et prévient l’app", async () => {
    setUserAgent(IPHONE_SAFARI);
    const onDismiss = vi.fn();
    render(
      <HomeScreenBanner
        appName="MonApp"
        onDismiss={onDismiss}
        storageKey="sur-lecran:test"
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Fermer" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Fermer" })).toBeNull();
    expect(localStorage.getItem("sur-lecran:test")).toBe("1");
  });
});

describe("HomeScreenBanner sans styles", () => {
  it("n'écrit aucun style en ligne et pose les classes sur-lecran-*", async () => {
    setUserAgent(IPHONE_SAFARI);
    render(<HomeScreenBanner appName="MonApp" unstyled className="mon-bandeau" />);
    const bandeau = await screen.findByRole("complementary", { name: "Ajouter MonApp à l’écran d’accueil" });
    expect(bandeau.getAttribute("style")).toBeNull();
    expect(bandeau.className).toBe("sur-lecran-banner mon-bandeau");
    expect(screen.getByRole("heading").className).toBe("sur-lecran-title");
    expect(screen.getByRole("button", { name: "Fermer" }).className).toBe("sur-lecran-close");
    expect(bandeau.querySelector("ol")?.className).toBe("sur-lecran-steps");
  });
});

function setUserAgent(userAgent: string): void {
  Object.defineProperty(window.navigator, "userAgent", {
    value: userAgent,
    configurable: true,
  });
}

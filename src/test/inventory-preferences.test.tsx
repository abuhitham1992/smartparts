import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { ThemeProvider, useTheme } from "@/lib/theme";

function Preferences() {
  const { lang, dir, toggleLang } = useI18n();
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <button onClick={toggleLang}>language</button>
      <button onClick={toggleTheme}>theme</button>
      <output data-testid="language">
        {lang}:{dir}
      </output>
      <output data-testid="theme">{theme}</output>
    </>
  );
}
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("theme", "light");
  document.documentElement.classList.remove("dark");
});
afterEach(cleanup);
describe("Requested localization and appearance", () => {
  it("switches English LTR to Arabic RTL and back without losing the preference", async () => {
    render(
      <ThemeProvider>
        <I18nProvider>
          <Preferences />
        </I18nProvider>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("language").textContent).toBe("en:ltr");
    fireEvent.click(screen.getByText("language"));
    await waitFor(() => expect(document.documentElement.dir).toBe("rtl"));
    expect(document.documentElement.lang).toBe("ar");
    expect(localStorage.getItem("lang")).toBe("ar");
    fireEvent.click(screen.getByText("language"));
    expect(document.documentElement.dir).toBe("ltr");
    expect(document.documentElement.lang).toBe("en");
  });
  it("switches light to dark and back", () => {
    render(
      <ThemeProvider>
        <I18nProvider>
          <Preferences />
        </I18nProvider>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme").textContent).toBe("light");
    fireEvent.click(screen.getByText("theme"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
    fireEvent.click(screen.getByText("theme"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

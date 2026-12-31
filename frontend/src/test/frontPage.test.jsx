import { screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { article, startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const stories = Array.from({ length: 10 }, (_, i) => article(200 + i, `Code ${i + 1}`, "coding", 0, 0));

test("shows top stories, then a section for each topic", async () => {
  startFakeApi();
  renderApp();
  const top = await screen.findByRole("region", { name: "Top stories" });
  expect(within(top).getByRole("link", { name: "Running a Node App" })).toBeInTheDocument();
});

test("never repeats a top story in its topic section, and links to the rest", async () => {
  startFakeApi({}, stories);
  renderApp();
  const coding = await screen.findByRole("region", { name: "Coding" });
  expect(within(coding).getAllByRole("listitem")).toHaveLength(4);
  expect(within(coding).getByRole("link", { name: "All coding" })).toHaveAttribute("href", "/coding");
  const links = screen.getAllByRole("heading", { level: 2 }).concat(screen.getAllByRole("heading", { level: 3 })).map((h) => h.textContent);
  expect(new Set(links).size).toBe(links.length);
});

test("still shows the top stories when topics can't load", async () => {
  startFakeApi({ "GET /topics": () => ({ status: 500, data: { msg: "Internal server error" } }) });
  renderApp();
  expect(await screen.findByRole("region", { name: "Top stories" })).toBeInTheDocument();
});

test("can try again when the front page fails", async () => {
  let isDown = true;
  startFakeApi({
    "GET /articles": () =>
      isDown ? { status: 500, data: { msg: "Internal server error" } } : { status: 200, data: { articles: [article(1, "Back again", "coding", 0, 0)], total_count: 1 } },
  });
  const { user } = renderApp();
  await user.click(await screen.findByRole("button", { name: "Try again" }).then((b) => ((isDown = false), b)));
  await waitFor(() => expect(screen.getAllByRole("link", { name: "Back again" }).length).toBeGreaterThan(0));
});

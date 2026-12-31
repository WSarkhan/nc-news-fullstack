import { act, screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const articleTitles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

test("lists every article, newest first by default", async () => {
  const requests = startFakeApi();
  renderApp();
  expect(await screen.findByRole("link", { name: "Running a Node App" })).toHaveAttribute("href", "/articles/1");
  expect(articleTitles()).toHaveLength(3);
  expect(requests).toContainEqual(expect.objectContaining({ path: "/articles?sort_by=created_at&order=DESC" }));
});

test("shows the votes and comment count for an article, with correct plurals", async () => {
  startFakeApi();
  renderApp("/football");
  const card = (await screen.findByRole("link", { name: "Agility Training" })).closest("li");
  expect(within(card).getByText("9 votes")).toBeInTheDocument();
  expect(within(card).getByText("1 comment")).toBeInTheDocument();
});

test("filters by topic from the header and marks the current topic", async () => {
  startFakeApi();
  const { user } = renderApp();
  await user.click(await screen.findByRole("link", { name: "Cooking" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Cooking" })).toBeInTheDocument();
  await waitFor(() => expect(articleTitles()).toEqual(["Stone Soup"]));
  expect(screen.getByRole("link", { name: "Cooking" })).toHaveAttribute("aria-current", "page");
  expect(document.title).toBe("Cooking | NC News");
});

test("never shows one topic's articles under another topic's heading", async () => {
  startFakeApi({
    "GET /articles": ({ url }) =>
      url.searchParams.get("topic") ? new Promise(() => {}) : { status: 200, data: { articles: [{ article_id: 1, title: "Running a Node App", topic: "coding", votes: 0, comment_count: 0, created_at: "2020-01-01" }] } },
  });
  const { router } = renderApp();
  await screen.findByRole("link", { name: "Running a Node App" });
  await act(() => router.navigate("/cooking"));
  expect(screen.getByRole("heading", { level: 1, name: "Cooking" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Running a Node App" })).not.toBeInTheDocument();
});

test("sorts from the menu and keeps the choice in the address", async () => {
  const requests = startFakeApi();
  const { router, user } = renderApp("/coding");
  await screen.findByRole("link", { name: "Running a Node App" });
  await user.click(screen.getByRole("combobox", { name: "Sort by" }));
  await user.click(await screen.findByRole("option", { name: "Most votes" }));
  await waitFor(() => expect(router.state.location.search).toBe("?sort=votes"));
  expect(requests.at(-1).path).toBe("/articles?sort_by=votes&order=DESC&topic=coding");
});

test("ignores an unknown sort in the address", async () => {
  const requests = startFakeApi();
  renderApp("/?sort=constructor");
  await screen.findByRole("link", { name: "Running a Node App" });
  expect(requests.at(-1).path).toBe("/articles?sort_by=created_at&order=DESC");
});

test("explains when a topic doesn't exist", async () => {
  startFakeApi();
  renderApp("/nonsense");
  expect(await screen.findByRole("alert")).toHaveTextContent("Articles with topic nonsense not found");
});

test("explains when the API can't be reached, and still shows the header", async () => {
  startFakeApi({
    "GET /articles": () => Promise.reject(new TypeError("Failed to fetch")),
    "GET /topics": () => Promise.reject(new TypeError("Failed to fetch")),
  });
  renderApp();
  expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach NC News");
  expect(screen.getByRole("link", { name: "NC News" })).toBeInTheDocument();
});

test("shows a page not found message for an unknown address", async () => {
  startFakeApi();
  renderApp("/some/unknown/page");
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
});

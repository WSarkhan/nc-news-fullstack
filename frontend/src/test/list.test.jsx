import { act, screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { article, startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const lastList = (requests) => requests.map(({ path }) => path).filter((path) => path.startsWith("/articles?")).at(-1);
const articleTitles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

test("lists every article, newest first by default", async () => {
  const requests = startFakeApi();
  renderApp("/articles");
  expect(await screen.findByRole("link", { name: "Running a Node App" })).toHaveAttribute("href", "/articles/1");
  expect(articleTitles()).toHaveLength(3);
  expect(requests).toContainEqual(expect.objectContaining({ path: "/articles?sort_by=created_at&order=DESC&limit=12&p=1" }));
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
  const { user } = renderApp("/articles");
  await user.click(await screen.findByRole("link", { name: "Cooking" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Cooking" })).toBeInTheDocument();
  await waitFor(() => expect(articleTitles()).toEqual(["Stone Soup"]));
  expect(screen.getByRole("link", { name: "Cooking" })).toHaveAttribute("aria-current", "page");
  expect(document.title).toBe("Cooking | NC News");
});

test("never shows one topic's articles under another topic's heading", async () => {
  startFakeApi({
    "GET /articles": ({ url }) =>
      url.searchParams.get("topic") ? new Promise(() => {}) : answer("Running a Node App"),
  });
  const { router } = renderApp("/articles");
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
  expect(lastList(requests)).toBe("/articles?sort_by=votes&order=DESC&limit=12&p=1&topic=coding");
});

test.each([
  ["Newest", "created_at", "DESC", "/articles?sort=votes"],
  ["Oldest", "created_at", "ASC", "/articles"],
  ["Most votes", "votes", "DESC", "/articles"],
  ["Most comments", "comment_count", "DESC", "/articles"],
])("%s asks for %s %s and shows as chosen", async (name, column, order, start) => {
  const requests = startFakeApi();
  const { user } = renderApp(start);
  const menu = await screen.findByRole("combobox", { name: "Sort by" });
  await user.click(menu);
  await user.click(await screen.findByRole("option", { name }));
  await waitFor(() => expect(menu).toHaveTextContent(name));
  expect(lastList(requests)).toBe(`/articles?sort_by=${column}&order=${order}&limit=12&p=1`);
});

test("ignores an unknown sort in the address", async () => {
  const requests = startFakeApi();
  renderApp("/articles?sort=constructor");
  await screen.findByRole("link", { name: "Running a Node App" });
  expect(lastList(requests)).toBe("/articles?sort_by=created_at&order=DESC&limit=12&p=1");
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
  renderApp("/articles");
  expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach NC News");
  expect(screen.getByRole("link", { name: "NC News" })).toBeInTheDocument();
});

test("shows a page not found message for an unknown address", async () => {
  startFakeApi();
  renderApp("/some/unknown/page");
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
});

const answer = (title) => ({
  status: 200,
  data: { articles: [article(1, title, "coding", 0, 0)], total_count: 1 },
});

test("shows the latest sort even when an older answer arrives last", async () => {
  const waiting = {};
  startFakeApi({
    "GET /articles": ({ url }) => new Promise((resolve) => (waiting[url.searchParams.get("sort_by")] = resolve)),
  });
  const { router } = renderApp("/articles");
  await act(() => router.navigate("/articles?sort=votes"));
  await act(async () => waiting.votes(answer("By votes")));
  await act(async () => waiting.created_at(answer("By date")));
  expect(screen.getByRole("link", { name: "By votes" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "By date" })).not.toBeInTheDocument();
});

test("marks the list as busy while a new sort loads", async () => {
  startFakeApi({
    "GET /articles": ({ url }) => (url.searchParams.get("sort_by") === "votes" ? new Promise(() => {}) : answer("By date")),
  });
  const { router } = renderApp("/articles");
  const list = (await screen.findByRole("link", { name: "By date" })).closest("ul");
  expect(list).toHaveAttribute("aria-busy", "false");
  await act(() => router.navigate("/articles?sort=votes"));
  expect(list).toHaveAttribute("aria-busy", "true");
});

test("keeps the sort menu after an error, and can try again", async () => {
  let isDown = true;
  startFakeApi({ "GET /articles": () => (isDown ? { status: 500, data: { msg: "Internal server error" } } : answer("Back again")) });
  const { user } = renderApp("/coding");
  await screen.findByRole("alert");
  expect(screen.getByRole("combobox", { name: "Sort by" })).toBeInTheDocument();
  isDown = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("link", { name: "Back again" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("starts new pages at the top, and returns to your place on Back", async () => {
  startFakeApi();
  const { router, user } = renderApp("/articles");
  const link = await screen.findByRole("link", { name: "Stone Soup" });
  window.scrollY = 900;
  window.dispatchEvent(new Event("scroll"));
  await user.click(link);
  await screen.findByRole("heading", { level: 1, name: "Stone Soup" });
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0);
  expect(screen.getByRole("main")).toHaveFocus();
  window.scrollY = 0;
  window.scrollTo.mockClear();
  await act(() => router.navigate(-1));
  await screen.findByRole("link", { name: "Stone Soup" });
  expect(window.scrollTo).not.toHaveBeenCalledWith(0, 0);
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 900);
});

test("updates the page title on a page that doesn't exist", async () => {
  startFakeApi();
  const { router } = renderApp("/coding");
  await waitFor(() => expect(document.title).toBe("Coding | NC News"));
  await act(() => router.navigate("/a/b/c"));
  expect(document.title).toBe("Page not found | NC News");
  expect(screen.getByRole("link", { name: "See all articles" })).toHaveAttribute("href", "/articles");
});

test.each(["/coding", "/coding/"])("colours the header for %s", async (path) => {
  startFakeApi();
  renderApp(path);
  await screen.findByRole("link", { name: "Running a Node App" });
  expect(document.documentElement).toHaveAttribute("data-topic", "coding");
});

const manyArticles = Array.from({ length: 22 }, (_, i) => article(100 + i, `Extra ${i + 1}`, "coding", 0, 0));

test("splits a long list into pages, keeping the sort", async () => {
  const requests = startFakeApi({}, manyArticles);
  const { router, user } = renderApp("/articles?sort=votes");
  expect(await screen.findByText("Page 1 of 3")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Previous" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Next" }));
  expect(await screen.findByText("Page 2 of 3")).toBeInTheDocument();
  expect(router.state.location.search).toBe("?sort=votes&page=2");
  expect(lastList(requests)).toBe("/articles?sort_by=votes&order=DESC&limit=12&p=2");
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0);
  await user.click(screen.getByRole("link", { name: "Next" }));
  expect(await screen.findByText("Page 3 of 3")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Next" })).not.toBeInTheDocument();
});

test("goes back to page 1 when the sort changes", async () => {
  startFakeApi({}, manyArticles);
  const { router, user } = renderApp("/articles?page=2");
  await screen.findByText("Page 2 of 3");
  await user.click(screen.getByRole("combobox", { name: "Sort by" }));
  await user.click(await screen.findByRole("option", { name: "Oldest" }));
  expect(await screen.findByText("Page 1 of 3")).toBeInTheDocument();
  expect(router.state.location.search).toBe("?sort=oldest");
});

test("hides the page links when everything fits on one page", async () => {
  startFakeApi();
  renderApp("/articles");
  await screen.findByRole("link", { name: "Stone Soup" });
  expect(screen.queryByText(/^Page/)).not.toBeInTheDocument();
});

test("explains when a page is past the end", async () => {
  startFakeApi();
  renderApp("/articles?page=9");
  expect(await screen.findByRole("heading", { name: "No articles here" })).toBeInTheDocument();
});

test("shows a preview, and hides votes and comments when there are none", async () => {
  startFakeApi({}, [article(9, "Quiet one", "coding", 0, 0)]);
  renderApp("/articles");
  const card = (await screen.findByRole("link", { name: "Quiet one" })).closest("li");
  expect(within(card).getByText("Preview of Quiet one")).toBeInTheDocument();
  expect(within(card).queryByText(/vote|comment/)).not.toBeInTheDocument();
});

test("shows a score below zero", async () => {
  startFakeApi({}, [article(9, "Unloved one", "coding", -5, 0)]);
  renderApp("/articles");
  const card = (await screen.findByRole("link", { name: "Unloved one" })).closest("li");
  expect(within(card).getByText("-5 votes")).toBeInTheDocument();
});

test("labels each card with its topic only where topics are mixed", async () => {
  startFakeApi();
  const { router } = renderApp("/articles");
  const getCard = async () => within((await screen.findByRole("link", { name: "Stone Soup" })).closest("li"));
  expect((await getCard()).getByText("Cooking")).toBeInTheDocument();
  await act(() => router.navigate("/cooking"));
  expect((await getCard()).queryByText("Cooking")).not.toBeInTheDocument();
});

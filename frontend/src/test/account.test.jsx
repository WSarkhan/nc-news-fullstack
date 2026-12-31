import { act, screen, waitFor, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const chooseBruno = async (user) => {
  const card = (await screen.findByText("Bruno Growl")).closest("li");
  await user.click(within(card).getByRole("button", { name: "Switch to brunobear" }));
};

test("switches user, and comments as them", async () => {
  startFakeApi();
  const { router, user } = renderApp("/users");
  await chooseBruno(user);
  expect(within(screen.getByRole("banner")).getByText("brunobear")).toBeInTheDocument();
  await act(() => router.navigate("/articles/1"));
  expect(await screen.findByLabelText("Add a comment as brunobear")).toBeInTheDocument();
  const theirs = screen.getByText("Someone else's comment").closest("li");
  expect(within(theirs).getByRole("button", { name: "Delete" })).toBeInTheDocument();
});

test("remembers the chosen user", async () => {
  localStorage.setItem("nc-news-user", "brunobear");
  startFakeApi();
  renderApp("/users");
  await screen.findByText("Bruno Growl");
  expect(within(screen.getByRole("banner")).getByText("brunobear")).toBeInTheDocument();
});

test("goes back to the default if the remembered user no longer exists", async () => {
  localStorage.setItem("nc-news-user", "deleted-user");
  startFakeApi();
  renderApp("/users");
  await screen.findByText("Bruno Growl");
  expect(within(screen.getByRole("banner")).getByText("finnfox")).toBeInTheDocument();
});

test("works when the browser blocks storage", async () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, clear: () => {} });
  startFakeApi();
  const { user } = renderApp("/users");
  await chooseBruno(user);
  expect(within(screen.getByRole("banner")).getByText("brunobear")).toBeInTheDocument();
});

test("turns dark mode on and off, and remembers it", async () => {
  startFakeApi();
  const { user } = renderApp("/users");
  const toggle = screen.getByRole("switch", { name: "Dark mode" });
  expect(toggle).toHaveAttribute("aria-checked", "false");
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(localStorage.getItem("nc-news-theme")).toBe("dark");
  await user.click(toggle);
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});

const fillIn = async (user) => {
  await user.type(await screen.findByLabelText("Headline"), "Fresh news");
  await user.click(screen.getByRole("combobox", { name: "Topic" }));
  await user.click(await screen.findByRole("option", { name: "Cooking" }));
  await user.type(screen.getByLabelText("Story"), "It happened today.");
};

test("publishes an article and opens it", async () => {
  const requests = startFakeApi();
  const { router, user } = renderApp("/articles/new");
  expect(await screen.findByRole("button", { name: "Publish" })).toBeDisabled();
  await fillIn(user);
  await user.click(screen.getByRole("button", { name: "Publish" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/articles/50"));
  expect(await screen.findByRole("heading", { level: 1, name: "Fresh news" })).toBeInTheDocument();
  expect(requests.find(({ method }) => method === "POST").body).toEqual({
    author: "finnfox",
    title: "Fresh news",
    topic: "cooking",
    body: "It happened today.",
  });
});

test("keeps the story when publishing fails", async () => {
  startFakeApi({ "POST /articles": () => ({ status: 500, data: { msg: "Internal server error" } }) });
  const { user } = renderApp("/articles/new");
  await fillIn(user);
  await user.click(screen.getByRole("button", { name: "Publish" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your article wasn't published");
  expect(screen.getByLabelText("Story")).toHaveValue("It happened today.");
});

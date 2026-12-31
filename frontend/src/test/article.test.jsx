import { act, screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import { startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const votes = () => screen.getByLabelText("Votes").textContent;
const failing = () => ({ status: 500, data: { msg: "Internal server error" } });

test("shows the article", async () => {
  startFakeApi();
  renderApp("/articles/1");
  expect(await screen.findByRole("heading", { level: 1, name: "Running a Node App" })).toBeInTheDocument();
  expect(screen.getByText("Body of Running a Node App")).toBeInTheDocument();
  expect(document.title).toBe("Running a Node App | NC News");
});

test("explains when the article doesn't exist", async () => {
  startFakeApi();
  renderApp("/articles/999");
  expect(await screen.findByRole("alert")).toHaveTextContent("No article found for article: 999");
});

test("recovers when moving from a missing article to a real one", async () => {
  startFakeApi();
  const { router } = renderApp("/articles/999");
  await screen.findByRole("alert");
  await act(() => router.navigate("/articles/2"));
  expect(await screen.findByRole("heading", { level: 1, name: "Stone Soup" })).toBeInTheDocument();
});

test("doesn't carry a vote over to the next article", async () => {
  startFakeApi();
  const { router, user } = renderApp("/articles/1");
  await user.click(await screen.findByRole("button", { name: "Vote up" }));
  await act(() => router.navigate("/articles/2"));
  await screen.findByRole("heading", { level: 1, name: "Stone Soup" });
  expect(votes()).toBe("1");
  expect(screen.getByRole("button", { name: "Vote up" })).toHaveAttribute("aria-pressed", "false");
});

test("votes up, switches to down, then undoes it", async () => {
  const requests = startFakeApi();
  const { user } = renderApp("/articles/1");
  const up = await screen.findByRole("button", { name: "Vote up" });
  const down = screen.getByRole("button", { name: "Vote down" });

  await user.click(up);
  expect(votes()).toBe("6");
  await waitFor(() => expect(down).toBeEnabled());
  await user.click(down);
  expect(votes()).toBe("4");
  await waitFor(() => expect(down).toBeEnabled());
  await user.click(down);
  expect(votes()).toBe("5");

  const sent = requests.filter(({ method }) => method === "PATCH").map(({ body }) => body.inc_votes);
  expect(sent).toEqual([1, -2, 1]);
});

test("puts the vote back when it can't be saved", async () => {
  startFakeApi({ "PATCH /articles/1": failing });
  const { user } = renderApp("/articles/1");
  await user.click(await screen.findByRole("button", { name: "Vote up" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your vote wasn't saved");
  expect(votes()).toBe("5");
});

test("only offers to delete your own comments", async () => {
  startFakeApi();
  renderApp("/articles/1");
  expect(await screen.findByText("Someone else's comment")).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(1);
});

test("posts a comment, then deletes it using the id from the API", async () => {
  const requests = startFakeApi();
  const { user } = renderApp("/articles/1");
  const box = await screen.findByLabelText("Add a comment as tickle122");
  await user.type(box, "  Nice read  ");
  await user.click(screen.getByRole("button", { name: "Post comment" }));

  expect(await screen.findByText("Nice read")).toBeInTheDocument();
  expect(box).toHaveValue("");
  expect(screen.getByRole("heading", { name: "3 comments" })).toBeInTheDocument();
  expect(requests.at(-1).body).toEqual({ username: "tickle122", body: "Nice read" });

  await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
  await waitFor(() => expect(screen.queryByText("Nice read")).not.toBeInTheDocument());
  expect(requests.at(-1)).toMatchObject({ method: "DELETE", path: "/comments/99" });
});

test("won't post a blank comment", async () => {
  startFakeApi();
  const { user } = renderApp("/articles/1");
  await user.type(await screen.findByLabelText("Add a comment as tickle122"), "   ");
  expect(screen.getByRole("button", { name: "Post comment" })).toBeDisabled();
});

test("keeps what you wrote when posting fails", async () => {
  startFakeApi({ "POST /articles/1/comments": failing });
  const { user } = renderApp("/articles/1");
  const box = await screen.findByLabelText("Add a comment as tickle122");
  await user.type(box, "Nice read");
  await user.click(screen.getByRole("button", { name: "Post comment" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your comment wasn't posted");
  expect(box).toHaveValue("Nice read");
});

test("keeps the comment when deleting fails", async () => {
  startFakeApi({ "DELETE /comments/10": failing });
  const { user } = renderApp("/articles/1");
  await user.click(await screen.findByRole("button", { name: "Delete" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your comment wasn't deleted");
  expect(screen.getByText("My own comment")).toBeInTheDocument();
});

test("invites the first comment when there are none", async () => {
  startFakeApi();
  renderApp("/articles/2");
  expect(await screen.findByRole("heading", { name: "No comments yet" })).toBeInTheDocument();
});

import { act, screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { article as makeArticle, startFakeApi } from "./fakeApi";
import { renderApp } from "./renderApp";

const votes = () => screen.getByLabelText("Votes").textContent;
const failing = () => ({ status: 500, data: { msg: "Internal server error" } });

test("shows the article", async () => {
  startFakeApi();
  renderApp("/articles/1");
  expect(await screen.findByRole("heading", { level: 1, name: "Running a Node App" })).toBeInTheDocument();
  expect(screen.getByText("Body of Running a Node App")).toBeInTheDocument();
  expect(document.title).toBe("Running a Node App | NC News");
  const article = screen.getByRole("article");
  expect(within(article).getByText("julesjelly")).toBeInTheDocument();
  expect(within(article).getByRole("link", { name: "Coding" })).toHaveAttribute("href", "/coding");
  expect(article.querySelector("img")).toHaveAttribute("src", "https://images.test/1.jpeg");
});

test("explains when the article doesn't exist", async () => {
  startFakeApi();
  renderApp("/articles/999");
  expect(await screen.findByRole("alert")).toHaveTextContent("No article found for article: 999");
});

test("explains an address that can't be an article", async () => {
  startFakeApi({ "GET /articles/abc": () => ({ status: 400, data: { msg: "Bad request" } }) });
  renderApp("/articles/abc");
  expect(await screen.findByRole("alert")).toHaveTextContent("There's no article at this address.");
  expect(screen.queryByText("Bad request")).not.toBeInTheDocument();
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
  expect(up).toHaveAttribute("aria-pressed", "true");
  await waitFor(() => expect(down).toHaveAttribute("aria-disabled", "false"));
  await user.click(down);
  expect(votes()).toBe("4");
  await waitFor(() => expect(down).toHaveAttribute("aria-disabled", "false"));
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
  const box = await screen.findByLabelText("Add a comment as finnfox");
  await user.type(box, "  Nice read  ");
  await user.click(screen.getByRole("button", { name: "Post comment" }));

  expect(await screen.findByText("Nice read")).toBeInTheDocument();
  expect(box).toHaveValue("");
  expect(screen.getByRole("heading", { name: "3 comments" })).toBeInTheDocument();
  expect(requests.findLast(({ method }) => method === "POST").body).toEqual({ username: "finnfox", body: "Nice read" });

  await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
  await waitFor(() => expect(screen.queryByText("Nice read")).not.toBeInTheDocument());
  expect(requests.findLast(({ method }) => method === "DELETE")).toMatchObject({ method: "DELETE", path: "/comments/99" });
});

test("won't post a blank comment", async () => {
  startFakeApi();
  const { user } = renderApp("/articles/1");
  await user.type(await screen.findByLabelText("Add a comment as finnfox"), "   ");
  expect(screen.getByRole("button", { name: "Post comment" })).toBeDisabled();
});

test("keeps what you wrote when posting fails", async () => {
  startFakeApi({ "POST /articles/1/comments": failing });
  const { user } = renderApp("/articles/1");
  const box = await screen.findByLabelText("Add a comment as finnfox");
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

test("keeps keyboard focus on the vote button, and ignores clicks while saving", async () => {
  let finish;
  const requests = startFakeApi({ "PATCH /articles/1": () => new Promise((resolve) => (finish = resolve)) });
  const { user } = renderApp("/articles/1");
  const up = await screen.findByRole("button", { name: "Vote up" });
  await user.click(up);
  await user.click(up);
  expect(requests.filter(({ method }) => method === "PATCH")).toHaveLength(1);
  await act(async () => finish({ status: 200, data: { article: {} } }));
  expect(up).toHaveFocus();
});

test("returns focus to the comment box after posting, and says it worked", async () => {
  let finish;
  const requests = startFakeApi({ "POST /articles/1/comments": () => new Promise((resolve) => (finish = resolve)) });
  const { user } = renderApp("/articles/1");
  const box = await screen.findByLabelText("Add a comment as finnfox");
  await user.type(box, "First");
  await user.click(screen.getByRole("button", { name: "Post comment" }));
  await user.click(screen.getByRole("button", { name: "Posting…" }));
  expect(requests.filter(({ method }) => method === "POST")).toHaveLength(1);
  await act(async () =>
    finish({ status: 201, data: { comment: { comment_id: 50, author: "finnfox", body: "First", votes: 0, created_at: "2026-01-01" } } })
  );
  expect(box).toHaveFocus();
  expect(screen.getByText(/^Comment posted/)).toHaveAttribute("role", "status");
  await user.type(box, "Second");
  expect(screen.getByRole("button", { name: "Post comment" })).toBeEnabled();
});

test("can delete again after a failure, then moves focus to the comments heading", async () => {
  let isDown = true;
  startFakeApi({ "DELETE /comments/10": () => (isDown ? failing() : { status: 204 }) });
  const { user } = renderApp("/articles/1");
  await user.click(await screen.findByRole("button", { name: "Delete" }));
  await screen.findByRole("alert");
  isDown = false;
  await user.click(screen.getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(screen.queryByText("My own comment")).not.toBeInTheDocument());
  expect(screen.getByRole("heading", { name: "1 comment" })).toHaveFocus();
  expect(screen.getByText(/^Comment deleted/)).toHaveAttribute("role", "status");
});

test("explains when comments can't load, and can try again", async () => {
  let isDown = true;
  startFakeApi({ "GET /articles/2/comments": () => (isDown ? failing() : { status: 404, data: { msg: "none" } }) });
  const { user } = renderApp("/articles/2");
  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Comments" })).toBeInTheDocument();
  expect(screen.queryByText("No comments yet")).not.toBeInTheDocument();
  isDown = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("heading", { name: "No comments yet" })).toBeInTheDocument();
});

test("votes on a comment and saves it", async () => {
  const requests = startFakeApi();
  const { user } = renderApp("/articles/1");
  const comment = (await screen.findByText("Someone else's comment")).closest("li");
  await user.click(within(comment).getByRole("button", { name: "Vote up this comment" }));
  expect(within(comment).getByLabelText("Comment votes")).toHaveTextContent("5");
  expect(requests.at(-1)).toEqual({ method: "PATCH", path: "/comments/11", body: { inc_votes: 1 } });
});

test("suggests other articles on the same topic", async () => {
  startFakeApi({}, [makeArticle(60, "Another coding story", "coding", 0, 0)]);
  renderApp("/articles/1");
  const section = (await screen.findByRole("heading", { name: "More in Coding" })).closest("section");
  expect(await within(section).findByRole("link", { name: "Another coding story" })).toBeInTheDocument();
  expect(within(section).queryByRole("link", { name: "Running a Node App" })).not.toBeInTheDocument();
});

test("leaves out suggestions when there are none", async () => {
  startFakeApi();
  renderApp("/articles/2");
  await screen.findByRole("heading", { name: "No comments yet" });
  expect(screen.queryByRole("heading", { name: /^More in/ })).not.toBeInTheDocument();
});

test("uses the topic's colour while reading, and clears it afterwards", async () => {
  startFakeApi();
  const { router } = renderApp("/articles/2");
  await waitFor(() => expect(document.documentElement).toHaveAttribute("data-topic", "cooking"));
  await act(() => router.navigate("/users"));
  expect(document.documentElement).not.toHaveAttribute("data-topic");
});

test("only lets the author delete an article, and asks first", async () => {
  const mine = { ...makeArticle(70, "My story", "coding", 0, 0), author: "finnfox" };
  const requests = startFakeApi({}, [mine]);
  const { router, user } = renderApp("/articles/1");
  await screen.findByRole("heading", { level: 1, name: "Running a Node App" });
  expect(screen.queryByRole("button", { name: "Delete article" })).not.toBeInTheDocument();

  await act(() => router.navigate("/articles/70"));
  await user.click(await screen.findByRole("button", { name: "Delete article" }));
  await user.click(await screen.findByRole("button", { name: "Cancel" }));
  expect(requests.some(({ method }) => method === "DELETE")).toBe(false);

  await user.click(screen.getByRole("button", { name: "Delete article" }));
  await user.click(await screen.findByRole("button", { name: "Yes, delete it" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/"));
  expect(requests.find(({ method }) => method === "DELETE").path).toBe("/articles/70");
});

test("says so when an article can't be deleted", async () => {
  startFakeApi({ "DELETE /articles/70": failing }, [{ ...makeArticle(70, "My story", "coding", 0, 0), author: "finnfox" }]);
  const { router, user } = renderApp("/articles/70");
  await user.click(await screen.findByRole("button", { name: "Delete article" }));
  await user.click(await screen.findByRole("button", { name: "Yes, delete it" }));
  expect(await screen.findByText(/article wasn't deleted/)).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/articles/70");
});

const missing = () => ({ status: 404, data: { msg: "Not found" } });
const myArticle = { ...makeArticle(70, "My story", "coding", 0, 0), author: "finnfox" };

test("clears a comment that was already deleted somewhere else", async () => {
  startFakeApi({ "DELETE /comments/10": missing });
  const { user } = renderApp("/articles/1");
  await user.click(await screen.findByRole("button", { name: "Delete" }));
  await waitFor(() => expect(screen.queryByText("My own comment")).not.toBeInTheDocument());
});

test("leaves an article that was already deleted somewhere else", async () => {
  startFakeApi({ "DELETE /articles/70": missing }, [myArticle]);
  const { router, user } = renderApp("/articles/70");
  await user.click(await screen.findByRole("button", { name: "Delete article" }));
  await user.click(await screen.findByRole("button", { name: "Yes, delete it" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/"));
});

test("stays on the page you moved to while an article was being deleted", async () => {
  let finish;
  startFakeApi({ "DELETE /articles/70": () => new Promise((resolve) => (finish = resolve)) }, [myArticle]);
  const { router, user } = renderApp("/articles/70");
  await user.click(await screen.findByRole("button", { name: "Delete article" }));
  await user.click(await screen.findByRole("button", { name: "Yes, delete it" }));
  await act(() => router.navigate("/football"));
  await act(async () => finish({ status: 204 }));
  expect(router.state.location.pathname).toBe("/football");
});

const sortable = {
  "GET /articles/1/comments": () => ({
    status: 200,
    data: {
      comments: [
        { comment_id: 1, author: "brunobear", body: "Middle", votes: 3, created_at: "2020-02-01T00:00:00.000Z" },
        { comment_id: 2, author: "brunobear", body: "Newest", votes: 2, created_at: "2020-03-01T00:00:00.000Z" },
        { comment_id: 3, author: "brunobear", body: "Oldest", votes: -4, created_at: "2020-01-01T00:00:00.000Z" },
      ],
    },
  }),
};
const commentOrder = () => screen.getAllByText(/^(Middle|Newest|Oldest|Just posted)$/, { selector: "li p" }).map((p) => p.textContent);
const sortCommentsBy = async (user, name) => {
  await user.click(screen.getByRole("combobox", { name: "Sort by" }));
  await user.click(await screen.findByRole("option", { name }));
};

test("sorts comments by votes first, then by whatever is chosen", async () => {
  startFakeApi(sortable);
  const { user } = renderApp("/articles/1");
  await screen.findByText("Middle");
  expect(commentOrder()).toEqual(["Middle", "Newest", "Oldest"]);
  await sortCommentsBy(user, "Oldest");
  expect(commentOrder()).toEqual(["Oldest", "Middle", "Newest"]);
  await sortCommentsBy(user, "Newest");
  expect(commentOrder()).toEqual(["Newest", "Middle", "Oldest"]);
  await sortCommentsBy(user, "Most votes");
  expect(commentOrder()).toEqual(["Middle", "Newest", "Oldest"]);
});

test("keeps a comment you just posted at the top until you change the sort", async () => {
  startFakeApi(sortable);
  const { user } = renderApp("/articles/1");
  await user.type(await screen.findByLabelText("Add a comment as finnfox"), "Just posted");
  await user.click(screen.getByRole("button", { name: "Post comment" }));
  await screen.findByText("Just posted", { selector: "li p" });
  expect(commentOrder()).toEqual(["Just posted", "Middle", "Newest", "Oldest"]);
  await sortCommentsBy(user, "Oldest");
  expect(commentOrder()).toEqual(["Oldest", "Middle", "Newest", "Just posted"]);
});

test("doesn't move a comment while you vote on it, and sorts by the new votes afterwards", async () => {
  startFakeApi(sortable);
  const { user } = renderApp("/articles/1");
  const newest = (await screen.findByText("Newest", { selector: "li p" })).closest("li");
  const middle = screen.getByText("Middle", { selector: "li p" }).closest("li");
  await user.click(within(newest).getByRole("button", { name: "Vote up this comment" }));
  await user.click(within(middle).getByRole("button", { name: "Vote down this comment" }));
  expect(commentOrder()).toEqual(["Middle", "Newest", "Oldest"]);
  await sortCommentsBy(user, "Oldest");
  await sortCommentsBy(user, "Most votes");
  expect(commentOrder()).toEqual(["Newest", "Middle", "Oldest"]);
  expect(within(newest).getByLabelText("Comment votes")).toHaveTextContent("3");
});

test("hides the sort menu when there's nothing to sort", async () => {
  startFakeApi();
  renderApp("/articles/2");
  await screen.findByRole("heading", { name: "No comments yet" });
  expect(screen.queryByRole("combobox", { name: "Sort by" })).not.toBeInTheDocument();
});

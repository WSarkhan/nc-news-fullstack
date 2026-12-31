import { vi } from "vitest";

export const article = (article_id, title, topic, votes, comment_count) => ({
  article_id,
  title,
  topic,
  votes,
  comment_count,
  author: "julesjelly",
  body: `Body of ${title}`,
  preview: `Preview of ${title}`,
  created_at: "2020-11-07T06:03:00.000Z",
  article_img_url: `https://images.test/${article_id}.jpeg`,
});

const reply = (status, data) => ({ ok: status < 400, status, json: async () => data });

// Stands in for the real API. Pass overrides such as
// { "PATCH /articles/1": () => ({ status: 500 }) } to change single answers.
export const startFakeApi = (overrides = {}, extraArticles = []) => {
  let articles = [
    article(1, "Running a Node App", "coding", 5, 2),
    article(2, "Stone Soup", "cooking", 1, 0),
    article(3, "Agility Training", "football", 9, 1),
    ...extraArticles,
  ];
  let comments = [
    { comment_id: 10, author: "finnfox", body: "My own comment", votes: 1, created_at: "2020-01-01T00:00:00.000Z" },
    { comment_id: 11, author: "brunobear", body: "Someone else's comment", votes: 4, created_at: "2020-01-02T00:00:00.000Z" },
  ];

  const handle = (method, url, body) => {
    const path = url.pathname.replace(/^\/api/, "");
    const override = overrides[`${method} ${path}`];
    if (override) return override({ url, body });

    if (path === "/topics") return { status: 200, data: ["coding", "football", "cooking"].map((slug) => ({ slug })) };
    if (path === "/users") {
      const users = [["finnfox", "Finn Foxley"], ["brunobear", "Bruno Growl"]];
      return { status: 200, data: { users: users.map(([username, name]) => ({ username, name, avatar_url: `https://images.test/${username}.png` })) } };
    }
    if (path === "/articles" && method === "POST") {
      const added = { ...article(50, body.title, body.topic, 0, 0), ...body };
      articles = [added, ...articles];
      return { status: 201, data: { article: added } };
    }
    if (path === "/articles") {
      const topic = url.searchParams.get("topic");
      const found = articles.filter((a) => !topic || a.topic === topic);
      if (!found.length) return { status: 404, data: { msg: `Articles with topic ${topic} not found` } };
      const limit = Number(url.searchParams.get("limit") ?? 100);
      const start = limit * (Number(url.searchParams.get("p") ?? 1) - 1);
      return { status: 200, data: { articles: found.slice(start, start + limit), total_count: found.length } };
    }
    const [, id, isComments] = path.match(/^\/articles\/(\d+)(\/comments)?$/) ?? [];
    if (id && isComments) {
      if (method === "POST") {
        const comment = { comment_id: 99, author: body.username, body: body.body, votes: 0, created_at: "2026-01-01T00:00:00.000Z" };
        comments = [comment, ...comments];
        return { status: 201, data: { comment } };
      }
      return id === "1" ? { status: 200, data: { comments } } : { status: 404, data: { msg: "No comments" } };
    }
    if (id && method === "DELETE") {
      articles = articles.filter((a) => a.article_id !== Number(id));
      return { status: 204 };
    }
    if (id) {
      const found = articles.find((a) => a.article_id === Number(id));
      if (!found) return { status: 404, data: { msg: `No article found for article: ${id}` } };
      return { status: 200, data: { article: found } };
    }
    if (method === "PATCH" && path.startsWith("/comments/")) return { status: 200, data: { comment: {} } };
    if (method === "DELETE" && path.startsWith("/comments/")) return { status: 204 };
    return { status: 404, data: { msg: "Not found" } };
  };

  const requests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (address, { method = "GET", body } = {}) => {
      const url = new URL(address);
      const parsed = body && JSON.parse(body);
      requests.push({ method, path: url.pathname.replace(/^\/api/, "") + url.search, body: parsed });
      const { status, data } = await handle(method, url, parsed);
      return reply(status, data);
    })
  );
  return requests;
};

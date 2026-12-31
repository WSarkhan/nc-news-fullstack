const request = require("supertest");
const app = require("../app.js");
const db = require("../db/connection");
const seed = require("../db/seeds/seed");
const testData = require("../db/data/test-data/index");
const data = require("../endpoints.json");
require("jest-sorted");

beforeEach(() => {
  return seed(testData);
});

afterAll(() => {
  return db.end();
});

describe("app", () => {
  describe("/api", () => {
    test("GET /api status 200: should return with an object with keys that show all the available endpoints on the API", () => {
      return request(app)
        .get("/api/")
        .expect(200)
        .then(({body}) => {
          const {endpoints} = body
          expect(endpoints).toEqual(data);
        });
    });
    describe("GET /api/users", () => {
      test("Status 200: should return all users as an array of objects", () => {
        return request(app)
          .get("/api/users")
          .expect(200)
          .then(({ body }) => {
            const { users } = body;
            expect(users.length).toEqual(4);
            users.forEach((user) => {
              expect(user.hasOwnProperty("username")).toBe(true);
              expect(user.hasOwnProperty("name")).toBe(true);
              expect(user.hasOwnProperty("avatar_url")).toBe(true);
            });
          });
      });
    });
    describe("/api/topics", () => {
      test("GET /api/topics status 200: should return a list of all topics", () => {
        return request(app)
          .get("/api/topics/")
          .expect(200)
          .then(({ body }) => {
            expect(typeof body).toBe("object");
            body.forEach((topic) => {
              expect(Object.keys(topic)).toEqual(["slug", "description"]);
            });
          });
      });
    });
    describe("/api/articles", () => {
      describe("GET api/articles", () => {
        test("Status 200: should return a list of all articles", () => {
          return request(app)
            .get("/api/articles")
            .expect(200)
            .then(({ body }) => {
              const { articles } = body;
              expect(typeof articles).toBe("object");
              expect(articles.length).toBe(13);
              expect(articles).toBeSorted("created_at");
              expect(articles).toBeSorted({ descending: true });
              articles.forEach((article) => {
                expect(article).toHaveProperty("article_id", expect.any(Number));
                expect(article).toHaveProperty("title", expect.any(String));
                expect(article).toHaveProperty("topic", expect.any(String));
                expect(article).toHaveProperty("author", expect.any(String));
                expect(article).toHaveProperty("created_at", expect.any(String));
                expect(article).toHaveProperty("votes", expect.any(Number));
                expect(article).toHaveProperty("article_img_url", expect.any(String));
                expect(article).not.toHaveProperty("body");
                expect(article).toHaveProperty("comment_count", expect.any(Number));
              });
            });
        });
      });
      describe("GET api/articles?topic=", () => {
        test("Status 200: Should return a list of all articles with the same topic", () => {
          return request(app)
            .get("/api/articles?topic=mitch")
            .expect(200)
            .then(({ body }) => {
              const { articles } = body;
              expect(typeof articles).toBe("object");
              expect(articles.length).toBe(12);
              expect(articles).toBeSorted("created_at");
              expect(articles).toBeSorted({ descending: true });
              articles.forEach((article) => {
                expect(article).toHaveProperty("article_id", expect.any(Number));
                expect(article).toHaveProperty("title", expect.any(String));
                expect(article).toHaveProperty("topic", "mitch");
                expect(article).toHaveProperty("author", expect.any(String));
                expect(article).toHaveProperty("created_at", expect.any(String));
                expect(article).toHaveProperty("votes", expect.any(Number));
                expect(article).toHaveProperty("article_img_url", expect.any(String));
                expect(article).not.toHaveProperty("body");
                expect(article).toHaveProperty("comment_count", expect.any(Number));
              });
            });
        });
        test("Status 200: should return a list of articles sorted by created_at in ascending order", () => {
          return request(app)
            .get("/api/articles?order=asc")
            .expect(200)
            .then(({ body }) => {
              const { articles } = body;
              expect(Array.isArray(articles)).toBe(true);
              expect(articles.length).toBe(13);
              expect(articles).toBeSorted("created_at", { descending: false });
            });
        });
        test("Status 200: should return a list of articles sorted by comment count in descending order", () => {
          return request(app)
            .get("/api/articles?sort_by=comment_count&order=desc")
            .expect(200)
            .then(({ body }) => {
              const { articles } = body;
              expect(Array.isArray(articles)).toBe(true);
              expect(articles.length).toBe(13);
              expect(articles).toBeSorted("comment_count", { descending: true });
            });
        });
        test("Status 200: Should return an empty array when topic has no articles", () => {
          return request(app)
            .get("/api/articles?topic=paper")
            .expect(200)
            .then(({ body }) => {
              const { articles } = body;
              expect(typeof articles).toBe("object");
              expect(articles.length).toBe(0);
              expect(articles).toEqual([])
            });
        });
        test("Status 404: Should return an article not found when given a valid topic name but no topics can be found with that name", () => {
          return request(app)
            .get("/api/articles?topic=science")
            .expect(404)
            .then((res) => {
              expect(res.body.msg).toBe(
                `Articles with topic science not found`
              );
            });
        });
      });
    });

    describe("GET /api/articles sorting", () => {
      test.each(["created_at", "votes", "comment_count", "title", "author", "topic", "article_id"])(
        "Status 200: accepts sort_by=%s",
        (column) => {
          return request(app)
            .get(`/api/articles?sort_by=${column}&order=asc`)
            .expect(200)
            .then(({ body }) => {
              expect(body.articles).toHaveLength(testData.articleData.length);
            });
        }
      );
      test("Status 200: sorts by votes, highest first by default", () => {
        return request(app)
          .get("/api/articles?sort_by=votes")
          .expect(200)
          .then(({ body }) => {
            expect(body.articles).toBeSorted({ key: "votes", descending: true });
          });
      });
      test.each([
        ["an unknown column", { sort_by: "not_a_column" }],
        ["an unknown order", { order: "sideways" }],
        ["a repeated sort_by", { sort_by: ["votes", "title"] }],
        ["a repeated order", { order: ["asc", "desc"] }],
        ["a subquery in sort_by", { sort_by: "(SELECT pg_sleep(0))" }],
        ["a column that is only on Object.prototype", { sort_by: "constructor" }],
      ])("Status 400: rejects %s", (_, query) => {
        return request(app)
          .get("/api/articles")
          .query(query)
          .expect(400)
          .then(({ body }) => {
            expect(body.msg).toBe("Bad request");
          });
      });
      test.each(["sort_by", "order"])("Status 400: does not run SQL sent in %s", (param) => {
        const start = param === "order" ? "ASC" : "votes";
        return request(app)
          .get("/api/articles")
          .query({ [param]: `${start}; DELETE FROM comments; --` })
          .expect(400)
          .then(() => db.query("SELECT COUNT(*)::INT AS count FROM comments"))
          .then(({ rows }) => {
            expect(rows[0].count).toBe(testData.commentData.length);
          });
      });
    });
    describe("GET /api/articles previews and pages", () => {
      const getArticles = (query, status = 200) =>
        request(app).get("/api/articles").query(query).expect(status).then(({ body }) => body);

      test("Status 200: includes the start of each article, but not the whole body", async () => {
        const { articles } = await getArticles({ sort_by: "article_id", order: "asc" });
        expect(articles[0].preview).toBe("I find this existence challenging");
        articles.forEach(({ preview }) => expect(preview.length).toBeLessThanOrEqual(241));
      });
      test.each([
        ["leaves 240 characters alone", `${"a".repeat(235)} last`, `${"a".repeat(235)} last`],
        ["ends a longer one on a whole word", `${"a".repeat(230)} word cut-off-here`, `${"a".repeat(230)} word…`],
        ["shortens one long word", "a".repeat(300), `${"a".repeat(240)}…`],
      ])("Status 200: %s", async (_, body, expected) => {
        await db.query("UPDATE articles SET body = $1 WHERE article_id = 1", [body]);
        const { articles } = await getArticles({ sort_by: "article_id", order: "asc" });
        expect(articles[0].preview).toBe(expected);
      });
      test("Status 200: says how many articles there are in total", async () => {
        expect((await getArticles({})).total_count).toBe(13);
        expect((await getArticles({ topic: "mitch", limit: 2 })).total_count).toBe(12);
        expect((await getArticles({ topic: "paper" })).total_count).toBe(0);
      });
      test("Status 200: splits articles into pages with no gaps or repeats", async () => {
        const pages = await Promise.all(
          [1, 2, 3].map((p) => getArticles({ sort_by: "votes", limit: 5, p }))
        );
        expect(pages.map(({ articles }) => articles.length)).toEqual([5, 5, 3]);
        const ids = pages.flatMap(({ articles }) => articles.map(({ article_id }) => article_id));
        expect(new Set(ids).size).toBe(13);
      });
      test("Status 200: articles that tie are always in the same order", async () => {
        await db.query("UPDATE articles SET votes = 0");
        await db.query("UPDATE articles SET votes = 0 WHERE article_id < 6");
        const { articles } = await getArticles({ sort_by: "votes" });
        expect(articles.map(({ article_id }) => article_id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
      });
      test("Status 200: a page past the end is empty but keeps the total", async () => {
        expect(await getArticles({ limit: 5, p: 99 })).toEqual({ articles: [], total_count: 13 });
      });
      test.each([
        { limit: 0 }, { limit: -1 }, { limit: 101 }, { limit: "ten" }, { limit: "1; DROP TABLE comments" },
        { limit: 1.5 }, { limit: ["1", "2"] }, { limit: 5, p: 0 }, { limit: 5, p: "x" }, { limit: 5, p: 99999999999 },
      ])("Status 400: rejects %j", async (query) => {
        expect(await getArticles(query, 400)).toEqual({ msg: "Bad request" });
      });
    });
    describe("POST /api/articles", () => {
      const article = { author: "lurker", title: "New story", body: "Some words", topic: "cats" };
      const post = (body) => request(app).post("/api/articles").send(body);

      test("Status 201: adds an article and responds with it", async () => {
        const { body } = await post(article).expect(201);
        expect(body.article).toMatchObject({ ...article, article_id: 14, votes: 0, comment_count: 0 });
        expect(body.article.article_img_url).toMatch(/^https:/);
        await request(app).get("/api/articles/14").expect(200);
      });
      test("Status 201: uses the picture it is given, and trims text", async () => {
        const article_img_url = "https://example.com/cat.jpeg";
        const { body } = await post({ ...article, title: "  New story ", article_img_url }).expect(201);
        expect(body.article).toMatchObject({ title: "New story", article_img_url });
      });
      test.each([
        { title: undefined }, { title: "  " }, { title: "a".repeat(151) }, { title: 5 }, { body: "" },
        { topic: undefined }, { author: null }, { article_img_url: "javascript:alert(1)" },
        { article_img_url: "not a url" }, { article_img_url: 5 }, { body: "null byte \u0000" },
      ])("Status 400: rejects %j", (change) =>
        post({ ...article, ...change }).expect(400, { msg: "Bad request" })
      );
      test("Status 404: when the author or topic doesn't exist", async () => {
        await post({ ...article, author: "nobody" }).expect(404, { msg: "No user found by the name of nobody" });
        await post({ ...article, topic: "dogs" }).expect(404, { msg: "Topic dogs not found" });
      });
    });
    describe("DELETE /api/articles/:article_id", () => {
      test("Status 204: deletes the article and its comments, and nothing else", async () => {
        await request(app).delete("/api/articles/1").expect(204);
        await request(app).get("/api/articles/1").expect(404);
        const { rows } = await db.query("SELECT article_id FROM comments");
        expect(rows.length).toBe(testData.commentData.length - 11);
        expect(rows.every(({ article_id }) => article_id !== 1)).toBe(true);
      });
      test("Status 404 for a missing article, 400 for a bad id", async () => {
        await request(app).delete("/api/articles/999").expect(404, { msg: "No article found for article: 999" });
        await request(app).delete("/api/articles/cat").expect(400, { msg: "Bad request" });
      });
    });
    describe("Deleting an article while someone comments on it", () => {
      // Holds a change open until the request is waiting for it, so both happen at once.
      const during = async (sql, sendRequest) => {
        const client = await db.connect();
        try {
          await client.query("BEGIN");
          await client.query(sql);
          const response = sendRequest().then((res) => res);
          let isWaiting = false;
          while (!isWaiting) {
            const { rows } = await db.query(
              "SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'"
            );
            isWaiting = rows.length > 0;
          }
          await client.query("COMMIT");
          return await response;
        } finally {
          await client.query("ROLLBACK");
          client.release();
        }
      };

      test("Status 204: deletes a comment that arrives during the delete", async () => {
        const { status } = await during(
          "INSERT INTO comments (article_id, author, body) VALUES (2, 'lurker', 'Just in time')",
          () => request(app).delete("/api/articles/2")
        );
        expect(status).toBe(204);
        const { rows } = await db.query("SELECT 1 FROM comments WHERE article_id = 2");
        expect(rows).toEqual([]);
      });
      test("Status 404: when the article is deleted before the comment is saved", async () => {
        const { status, body } = await during("DELETE FROM articles WHERE article_id = 2", () =>
          request(app).post("/api/articles/2/comments").send({ username: "lurker", body: "Too late" })
        );
        expect(status).toBe(404);
        expect(body.msg).toBe("No article found for article: 2");
      });
    });
    describe("PATCH /api/comments/:comment_id", () => {
      const patch = (id, body) => request(app).patch(`/api/comments/${id}`).send(body);

      test("Status 200: changes the votes and responds with the comment", async () => {
        const { body } = await patch(1, { inc_votes: -2 }).expect(200);
        expect(body.comment).toMatchObject({ comment_id: 1, votes: 14, author: "butter_bridge" });
      });
      test("Status 404: when the comment doesn't exist", () =>
        patch(999, { inc_votes: 1 }).expect(404, { msg: "Not found comment by the id of: 999" }));
      test.each([[1, {}], [1, { inc_votes: "1" }], [1, { inc_votes: 101 }], ["cat", { inc_votes: 1 }]])(
        "Status 400: rejects id %s with %j",
        (id, body) => patch(id, body).expect(400, { msg: "Bad request" })
      );
    });
    describe("Bad input gets a 4xx answer, not a 500", () => {
      const expectBadRequest = (req) =>
        req.expect(400).then(({ body }) => {
          expect(body.msg).toBe("Bad request");
        });

      test.each([[{}], [[]], [{ inc_votes: null }], [{ inc_votes: 1.5 }], [{ inc_votes: "1" }], [{ inc_votes: 101 }], [{ inc_votes: -2147483647 }], [{ inc_votes: 99999999999 }]])(
        "PATCH article with %j",
        (body) => expectBadRequest(request(app).patch("/api/articles/3").send(body))
      );
      test("PATCH article with no body", () => expectBadRequest(request(app).patch("/api/articles/3")));
      test("malformed JSON", () =>
        expectBadRequest(request(app).patch("/api/articles/3").type("json").send("{bad")));
      test.each([
        ["get", "/api/articles/2147483648"],
        ["get", "/api/articles/2147483648/comments"],
        ["delete", "/api/comments/2147483648"],
        ["get", "/api/articles/%00"],
        ["get", "/api/articles/%ff"],
        ["get", "/api/articles?order[toString]=x"],
        ["get", "/api/articles?order[]=asc"],
      ])("%s %s", (method, url) => expectBadRequest(request(app)[method](url)));
      test.each(["", "   ", "null byte \u0000"])("POST comment with body %j", (body) =>
        expectBadRequest(
          request(app).post("/api/articles/3/comments").send({ username: "lurker", body })
        )
      );
      test("POST comment that is far too large", () =>
        request(app)
          .post("/api/articles/3/comments")
          .send({ username: "lurker", body: "a".repeat(200000) })
          .expect(413));
    });
    describe("Database connections", () => {
      test("the server survives losing an idle connection", async () => {
        const log = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(() => db.emit("error", new Error("connection lost"))).not.toThrow();
        log.mockRestore();
        await request(app).get("/api/topics").expect(200);
      });
      test("requests don't wait forever for a connection", () => {
        expect(db.options.connectionTimeoutMillis).toBeGreaterThan(0);
      });
    });
    describe("GET /api/articles/:article_id", () => {
      test("Status 200: Should respond with an article object using the id and now with a comment count", () => {
        return request(app)
          .get("/api/articles/1")
          .expect(200)
          .then(({ body }) => {
            const { article } = body;
              expect(article).toHaveProperty("article_id", 1);
              expect(article).toHaveProperty("title", "Living in the shadow of a great man");
              expect(article).toHaveProperty("topic", "mitch");
              expect(article).toHaveProperty("author", "butter_bridge");
              expect(article).toHaveProperty("created_at", "2020-07-09T21:11:00.000Z");
              expect(article).toHaveProperty("votes", 100);
              expect(article).toHaveProperty("article_img_url", "https://images.pexels.com/photos/158651/news-newsletter-newspaper-information-158651.jpeg?w=700&h=700");
              expect(article).toHaveProperty("body", "I find this existence challenging");
              expect(article).toHaveProperty("comment_count", 11);
          });
      });
      test("Status 200: Should respond with an article object with comment count 0 when the article has no comments", () => {
        return request(app)
          .get("/api/articles/2")
          .expect(200)
          .then(({ body }) => {
            const { article } = body;
            expect(article).toHaveProperty("article_id", 2);
            expect(article).toHaveProperty("title", "Sony Vaio; or, The Laptop");
            expect(article).toHaveProperty("topic", "mitch");
            expect(article).toHaveProperty("author", "icellusedkars");
            expect(article).toHaveProperty("created_at", "2020-10-16T06:03:00.000Z");
            expect(article).toHaveProperty("votes", 0);
            expect(article).toHaveProperty("article_img_url",  "https://images.pexels.com/photos/158651/news-newsletter-newspaper-information-158651.jpeg?w=700&h=700");
            expect(article).toHaveProperty("body", "Call me Mitchell. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would buy a laptop about a little and see the codey part of the world. It is a way I have of driving off the spleen and regulating the circulation. Whenever I find myself growing grim about the mouth; whenever it is a damp, drizzly November in my soul; whenever I find myself involuntarily pausing before coffin warehouses, and bringing up the rear of every funeral I meet; and especially whenever my hypos get such an upper hand of me, that it requires a strong moral principle to prevent me from deliberately stepping into the street, and methodically knocking people’s hats off—then, I account it high time to get to coding as soon as I can. This is my substitute for pistol and ball. With a philosophical flourish Cato throws himself upon his sword; I quietly take to the laptop. There is nothing surprising in this. If they but knew it, almost all men in their degree, some time or other, cherish very nearly the same feelings towards the the Vaio with me.");
            expect(article).toHaveProperty("comment_count", 0);
          });
      });
      test("Status 400: Should respond with a an error message when given invalid id", () => {
        return request(app)
          .get("/api/articles/not-an-article")
          .expect(400)
          .then((res) => {
            expect(res.body.msg).toBe("Bad request");
          });
      });
      test("Status 404: Should respond with a an error message when given a valid but not existing id", () => {
        article_id = 999;
        return request(app)
          .get(`/api/articles/${article_id}`)
          .expect(404)
          .then((res) => {
            expect(res.body.msg).toBe(
              `No article found for article: ${article_id}`
            );
          });
      });
    });
    describe("PATCH /api/articles/:article_id", () => {
      test("Status 200: Should update article with correct votes", () => {
        return request(app)
          .patch("/api/articles/1")
          .send({ inc_votes: 1 })
          .expect(200)
          .then(({ body }) => {
            const { article } = body;
            expect(article).toHaveProperty("article_id", 1);
            expect(article).toHaveProperty("title", "Living in the shadow of a great man");
            expect(article).toHaveProperty("topic", "mitch");
            expect(article).toHaveProperty("author", "butter_bridge");
            expect(article).toHaveProperty("created_at", "2020-07-09T21:11:00.000Z");
            expect(article).toHaveProperty("votes", 101);
            expect(article).toHaveProperty("article_img_url", "https://images.pexels.com/photos/158651/news-newsletter-newspaper-information-158651.jpeg?w=700&h=700");
            expect(article).toHaveProperty("body", "I find this existence challenging");
            expect(article).toHaveProperty("comment_count", 11);
          });
      });
      test("Status 200: Should update article with correct vote if inc_votes is negative", () => {
        return request(app)
          .patch("/api/articles/1")
          .send({ inc_votes: -100 })
          .expect(200)
          .then(({ body }) => {
            const { article } = body;
            expect(article).toHaveProperty("article_id", 1);
            expect(article).toHaveProperty("title", "Living in the shadow of a great man");
            expect(article).toHaveProperty("topic", "mitch");
            expect(article).toHaveProperty("author", "butter_bridge");
            expect(article).toHaveProperty("created_at", "2020-07-09T21:11:00.000Z");
            expect(article).toHaveProperty("votes", 0);
            expect(article).toHaveProperty("article_img_url", "https://images.pexels.com/photos/158651/news-newsletter-newspaper-information-158651.jpeg?w=700&h=700");
            expect(article).toHaveProperty("body", "I find this existence challenging");
            expect(article).toHaveProperty("comment_count", 11);
          });
      });
      test("Status 404: Should return not found if article id is valid but incorrect", () => {
        return request(app)
          .patch("/api/articles/999")
          .send({ inc_votes: 1 })
          .expect(404)
          .then((res) => {
            expect(res.body.msg).toBe(`No article found for article: 999`);
          });
      });
      test("Status 400: Should return Bad request if article id is not valid", () => {
        return request(app)
          .patch("/api/articles/not-an-article")
          .send({ inc_votes: 1 })
          .expect(400)
          .then((res) => {
            expect(res.body.msg).toBe(`Bad request`);
          });
      });
      test("Status 400: Should return Bad request if body has a string instead of a number", () => {
        return request(app)
          .patch("/api/articles/1")
          .send({ inc_votes: "string" })
          .expect(400)
          .then((res) => {
            expect(res.body.msg).toBe(`Bad request`);
          });
      });
    });
    describe("GET /api/articles/:article_id/comments", () => {
      test("Status 200: Should respond with all comments for a given article id in an array ", () => {
        return request(app)
          .get("/api/articles/1/comments")
          .expect(200)
          .then(({ body }) => {
            const { comments } = body;
            expect(Array.isArray(comments)).toBe(true);
            expect(comments).toHaveLength(11);
            comments.forEach((comment) => {
              expect(comment).toHaveProperty("comment_id", expect.any(Number));
              expect(comment).toHaveProperty("votes", expect.any(Number));
              expect(comment).toHaveProperty("created_at", expect.any(String));
              expect(comment).toHaveProperty("author", expect.any(String));
              expect(comment).toHaveProperty("body", expect.any(String));
              expect(comment).toHaveProperty("article_id", expect.any(Number));
            });
            expect(comments).toBeSorted("created_at");
            expect(comments).toBeSorted({ descending: true });
          });
      });
      test("Status 404: Should respond with an error message when given a valid id but no comments exist", () => {
        article_id = 2;
        return request(app)
          .get(`/api/articles/${article_id}/comments`)
          .expect(404)
          .then((res) => {
            expect(res.body.msg).toBe(
              `No Comments found for article ${article_id}`
            );
          });
      });
      test("Status 404: blames the missing article, even when checking for it is slow", async () => {
        const client = await db.connect();
        try {
          await client.query("BEGIN");
          await client.query("LOCK TABLE articles");
          const response = request(app).get("/api/articles/999/comments").then((res) => res);
          await Promise.race([response, new Promise((resolve) => setTimeout(resolve, 200))]);
          await client.query("COMMIT");
          expect((await response).body.msg).toBe("No article found for article: 999");
        } finally {
          await client.query("ROLLBACK");
          client.release();
        }
      });
      test("Status 404: Should respond with an error message when given a valid id but no article exists yet", () => {
        article_id = 999;
        return request(app)
          .get(`/api/articles/${article_id}/comments`)
          .expect(404)
          .then((res) => {
            expect(res.body.msg).toBe(
              `No article found for article: ${article_id}`
            );
          });
      });
      test("Status 400: Should respond with an error message when given an invalid id", () => {
        article_id = "not-an-id";
        return request(app)
          .get(`/api/articles/${article_id}/comments`)
          .expect(400)
          .then((res) => {
            expect(res.body.msg).toBe(`Bad request`);
          });
      });
    });
    describe("POST /api/articles/:article_id/comments", () => {
      test("Status 201: Should Create a new comment and respond with the comment created", () => {
        return request(app)
          .post("/api/articles/1/comments")
          .send({ body: "Test", username: "butter_bridge" })
          .expect(201)
          .then(({ body }) => {
            const { comment } = body;
            expect(typeof comment).toBe("object");
            expect(comment).toHaveProperty("comment_id", expect.any(Number));
            expect(comment).toHaveProperty("votes", 0);
            expect(comment).toHaveProperty("created_at", expect.any(String));
            expect(comment).toHaveProperty("author", "butter_bridge" );
            expect(comment).toHaveProperty("body", "Test");
            expect(comment).toHaveProperty("article_id", expect.any(Number));
          });
      });
      test("Status 400: Should respond with Bad request if username is not a string", () => {
        return request(app)
          .post("/api/articles/1/comments")
          .send({ body: "Hello ", username: 1 })
          .expect(400)
          .then(({ body }) => {
            expect(body.msg).toBe(`Bad request`);
          });
      });
      test("Status 400: Should respond with Bad request if body is not a string", () => {
        return request(app)
          .post("/api/articles/1/comments")
          .send({ body: 1, username: "butter_bridge" })
          .expect(400)
          .then(({ body }) => {
            expect(body.msg).toBe(`Bad request`);
          });
      });
      test("Status 400: Should respond with bad request if article id is not a valid id", () => {
        return request(app)
          .post("/api/articles/not-an-article/comments")
          .send({ body: "Test", username: "butter_bridge" })
          .expect(400)
          .then(({ body }) => {
            expect(body.msg).toBe(`Bad request`);
          });
      });
      test("Status 404: Should respond with not found if article has recieved a valid but incorrect id", () => {
        return request(app)
          .post("/api/articles/999/comments")
          .send({ body: "Test", username: "butter_bridge" })
          .expect(404)
          .then(({ body }) => {
            expect(body.msg).toBe(`No article found for article: 999`);
          });
      });
      test("Status 404: Should respond with user not found if username is not found", () => {
        return request(app)
          .post("/api/articles/1/comments")
          .send({ body: "Test", username: "not_a_user" })
          .expect(404)
          .then(({ body }) => {
            expect(body.msg).toBe(`No user found by the name of not_a_user`);
          });
      });
    });
    describe("DELETE /api/comments/:comment_id", () => {
      test("Status 204: Deletes the comment using comment_id", () => {
        return request(app).delete("/api/comments/1").expect(204);
      });
      test("Status 404: When given a valid Id but no comment exists", () => {
        return request(app)
          .delete("/api/comments/999")
          .expect(404)
          .then(({ body }) => {
            const { msg } = body;
            expect(msg).toBe("Not found comment by the id of: 999");
          });
      });
      test("Status 400: When given an invalid Id ", () => {
        return request(app)
          .delete("/api/comments/not-an-id")
          .expect(400)
          .then(({ body }) => {
            const { msg } = body;
            expect(msg).toBe("Bad request");
          });
      });
    });
  });
});

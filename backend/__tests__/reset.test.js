const request = require("supertest");
const app = require("../app.js");
const db = require("../db/connection");
const seed = require("../db/seeds/seed");
const testData = require("../db/data/test-data/index");
const sampleData = require("../db/data/development-data/index");

const secret = "a-long-secret-for-tests";
const count = async (table) => (await db.query(`SELECT COUNT(*)::INT AS count FROM ${table}`)).rows[0].count;
const reset = (authorization) => {
  const req = request(app).get("/api/reset");
  return authorization ? req.set("Authorization", authorization) : req;
};

beforeEach(() => {
  process.env.CRON_SECRET = secret;
  return seed(testData);
});
afterEach(() => {
  delete process.env.CRON_SECRET;
});
afterAll(() => db.end());

describe("GET /api/reset", () => {
  test("Status 200: puts the sample data back", async () => {
    await db.query("DELETE FROM comments");
    await reset(`Bearer ${secret}`).expect(200, { msg: "Sample data restored" });
    expect(await count("articles")).toBe(sampleData.articleData.length);
    expect(await count("comments")).toBe(sampleData.commentData.length);
  });
  test.each([undefined, "Bearer wrong", secret])("Status 401: changes nothing when sent %s", async (authorization) => {
    await reset(authorization).expect(401, { msg: "Unauthorized" });
    expect(await count("articles")).toBe(testData.articleData.length);
  });
  test.each([undefined, "", "Bearer undefined", "Bearer "])("Status 401: stays locked without a secret set, when sent %j", async (authorization) => {
    delete process.env.CRON_SECRET;
    await reset(authorization).expect(401);
    expect(await count("articles")).toBe(testData.articleData.length);
  });
});

test("a seed that fails halfway leaves the old data in place", async () => {
  const commentData = [{ ...testData.commentData[0], author: "nobody" }];
  await expect(seed({ ...testData, commentData })).rejects.toThrow();
  expect(await count("articles")).toBe(testData.articleData.length);
  expect(await count("comments")).toBe(testData.commentData.length);
});

test("losing the database connection halfway fails the seed, not the whole server", async () => {
  const blocker = await db.connect();
  try {
    await blocker.query("BEGIN");
    await blocker.query("LOCK TABLE comments");
    const seeding = seed(testData).catch((err) => err);
    let stopped = 0;
    while (!stopped) {
      const { rowCount } = await db.query(
        `SELECT pg_terminate_backend(pid) FROM pg_stat_activity
         WHERE datname = current_database() AND wait_event_type = 'Lock'`
      );
      stopped = rowCount;
    }
    const error = await seeding;
    expect(error.message).toBe("terminating connection due to administrator command");
  } finally {
    await blocker.query("ROLLBACK");
    blocker.release();
  }
  expect(await count("articles")).toBe(testData.articleData.length);
});

test("a page that is loading when a reset starts still gets its data", async () => {
  const visitor = await db.connect();
  let seeding;
  try {
    // Page loads use articles first, then comments.
    await visitor.query("BEGIN");
    await visitor.query("SELECT 1 FROM articles");
    seeding = seed(testData);
    let isWaiting = false;
    while (!isWaiting) {
      const { rowCount } = await db.query(
        "SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'"
      );
      isWaiting = rowCount > 0;
    }
    const { rowCount } = await visitor.query("SELECT 1 FROM comments");
    expect(rowCount).toBe(testData.commentData.length);
  } finally {
    await visitor.query("ROLLBACK");
    visitor.release();
    await seeding;
  }
});

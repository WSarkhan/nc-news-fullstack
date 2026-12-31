const db = require("../db/connection");
const { fetchTopics } = require("./topics.models");
const { fetchUser } = require("./users.models");

exports.findIfArticleExists = (article_id) => {
  return db
    .query("SELECT * FROM articles WHERE article_id = $1;", [article_id])
    .then(({ rows }) => {
      if (rows.length === 0) {
        return Promise.reject({
          status: 404,
          msg: `No article found for article: ${article_id}`,
        });
      }
    });
};

exports.fetchArticleById = (article_id) => {
  return db
    .query(
      `SELECT articles.*, CAST(COUNT(comments.article_id) AS INT) AS comment_count 
      FROM articles 
      LEFT JOIN comments 
      ON articles.article_id=comments.article_id 
      WHERE articles.article_id = $1 
      GROUP BY articles.article_id;`,
      [article_id]
    )
    .then(({ rows }) => {
      if (rows.length === 0) {
        return Promise.reject({
          status: 404,
          msg: `No article found for article: ${article_id}`,
        });
      }
      return rows[0];
    });
};

// Column names and sort directions can't be sent as query parameters, so only
// values from these lists are ever put into the SQL.
const sortColumns = {
  article_id: "articles.article_id",
  title: "articles.title",
  topic: "articles.topic",
  author: "articles.author",
  created_at: "articles.created_at",
  votes: "articles.votes",
  comment_count: "comment_count",
};
const sortOrders = { asc: "ASC", desc: "DESC" };

const pick = (options, value) =>
  typeof value === "string" && Object.hasOwn(options, value) ? options[value] : undefined;

const previewLength = 240;
// Longer articles are cut at the end of a word, and end with "…".
const preview = `CASE WHEN LENGTH(articles.body) > ${previewLength}
  THEN REGEXP_REPLACE(LEFT(articles.body, ${previewLength}), '\\s+\\S*$', '') || '…'
  ELSE articles.body END`;

exports.fetchArticles = async ({ topic, sort_by = "created_at", order = "desc", limit, page = 1 }) => {
  const column = pick(sortColumns, sort_by);
  const direction = pick(sortOrders, typeof order === "string" ? order.toLowerCase() : order);
  if (!column || !direction) throw { status: 400, msg: "Bad request" };

  if (topic) {
    const topics = await fetchTopics();
    if (!topics.some(({ slug }) => slug === topic)) {
      throw { status: 404, msg: `Articles with topic ${topic} not found` };
    }
  }

  const where = topic ? "WHERE articles.topic = $1" : "";
  const params = topic ? [topic] : [];
  const paging = limit ? `LIMIT $${params.length + 1} OFFSET $${params.length + 2}` : "";
  const pagingParams = limit ? [limit, limit * (page - 1)] : [];

  const [list, count] = await Promise.all([
    db.query(
      `SELECT articles.article_id, articles.title, articles.topic, articles.author,
              articles.created_at, articles.votes, articles.article_img_url,
              ${preview} AS preview,
              COUNT(comments.article_id)::INT AS comment_count
       FROM articles
       LEFT JOIN comments ON articles.article_id = comments.article_id
       ${where}
       GROUP BY articles.article_id
       ORDER BY ${column} ${direction}, articles.article_id
       ${paging};`,
      [...params, ...pagingParams]
    ),
    db.query(`SELECT COUNT(*)::INT AS total_count FROM articles ${where};`, params),
  ]);
  return { articles: list.rows, total_count: count.rows[0].total_count };
};

exports.changeArticle = async (inc_votes, article_id) => {
  await db.query("UPDATE articles SET votes = votes + $1 WHERE article_id = $2", [inc_votes, article_id]);
  return exports.fetchArticleById(article_id);
};

const defaultImage =
  "https://images.pexels.com/photos/97050/pexels-photo-97050.jpeg?w=700&h=700";

exports.insertArticle = async ({ author, title, body, topic, article_img_url = defaultImage }) => {
  const [topics] = await Promise.all([fetchTopics(), fetchUser(author)]);
  if (!topics.some(({ slug }) => slug === topic)) {
    throw { status: 404, msg: `Topic ${topic} not found` };
  }
  const { rows } = await db.query(
    `INSERT INTO articles (author, title, body, topic, article_img_url)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [author, title, body, topic, article_img_url]
  );
  return { ...rows[0], comment_count: 0 };
};

exports.removeArticle = async (article_id) => {
  // One statement, so the article and its comments are deleted together or not at all.
  const { rowCount } = await db.query(
    `WITH deleted_comments AS (DELETE FROM comments WHERE article_id = $1)
     DELETE FROM articles WHERE article_id = $1`,
    [article_id]
  );
  if (!rowCount) throw { status: 404, msg: `No article found for article: ${article_id}` };
};

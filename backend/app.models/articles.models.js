const db = require("../db/connection");
const { fetchTopics } = require("./topics.models");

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

exports.fetchArticles = async (topic, sort_by = "created_at", order = "desc") => {
  const column = pick(sortColumns, sort_by);
  const direction = pick(sortOrders, typeof order === "string" ? order.toLowerCase() : order);
  if (!column || !direction) throw { status: 400, msg: "Bad request" };

  if (topic) {
    const topics = await fetchTopics();
    if (!topics.some(({ slug }) => slug === topic)) {
      throw { status: 404, msg: `Articles with topic ${topic} not found` };
    }
  }

  const { rows } = await db.query(
    `SELECT articles.article_id, articles.title, articles.topic, articles.author,
            articles.created_at, articles.votes, articles.article_img_url,
            COUNT(comments.article_id)::INT AS comment_count
     FROM articles
     LEFT JOIN comments ON articles.article_id = comments.article_id
     ${topic ? "WHERE articles.topic = $1" : ""}
     GROUP BY articles.article_id
     ORDER BY ${column} ${direction}, articles.article_id;`,
    topic ? [topic] : []
  );
  return rows;
};

exports.changeArticle = (inc_votes, article_id) => {
  return this.fetchArticleById(article_id).then((result) => {
    return db
      .query(
        `UPDATE articles SET votes = votes+$1 WHERE article_id = $2 RETURNING *`,
        [inc_votes, article_id]
      ).then(()=>{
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
      })
      .then(({ rows }) => {
        return rows[0];
      });
  });
};

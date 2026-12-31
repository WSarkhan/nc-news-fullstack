const db = require("../db/connection");

exports.fetchCommentsByArticleId = (article_id) => {
  return db
    .query("SELECT * FROM comments WHERE article_id = $1 ORDER BY comments.created_at DESC;", [article_id])
    .then(({ rows }) => {
      if (rows.length === 0) {
        return Promise.reject({
          status: 404,
          msg: `No Comments found for article ${article_id}`,
        });
      }
      return rows;
    });
};

exports.insertComment = (article_id, body, username) => {
  return db
    .query("INSERT INTO comments (article_id, body, author) VALUES ($1, $2, $3) RETURNING *", [
      article_id,
      body,
      username,
    ])
    .then(({ rows }) => rows[0])
    .catch((err) => {
      // The article was deleted while the comment was being sent.
      if (err.constraint === "comments_article_id_fkey") {
        throw { status: 404, msg: `No article found for article: ${article_id}` };
      }
      throw err;
    });
};

exports.removeComment = (comment_id) => {
  return db
    .query(`DELETE FROM comments WHERE comment_id = $1 RETURNING *`, [
      comment_id,
    ])
    .then(({ rows }) => {
      if (rows.length === 0) {
        return Promise.reject({
          status: 404,
          msg: `Not found comment by the id of: ${comment_id}`,
        });
      }
    });
};

exports.changeComment = async (inc_votes, comment_id) => {
  const { rows } = await db.query(
    "UPDATE comments SET votes = votes + $1 WHERE comment_id = $2 RETURNING *",
    [inc_votes, comment_id]
  );
  if (!rows.length) throw { status: 404, msg: `Not found comment by the id of: ${comment_id}` };
  return rows[0];
};

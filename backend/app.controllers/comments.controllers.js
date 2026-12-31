const { findIfArticleExists } = require("../app.models/articles.models");
const {
  changeComment,
  fetchCommentsByArticleId,
  insertComment,
  removeComment,
} = require("../app.models/comments.models");
const { fetchUser } = require("../app.models/users.models");
const { checkVoteChange } = require("../utils/validate");

exports.getCommentsByArticleId = (req, res, next) => {
  const { article_id } = req.params;
  const articleQuery = findIfArticleExists(article_id);
  const fetchQuery = fetchCommentsByArticleId(article_id);

  Promise.all([fetchQuery, articleQuery])
    .then((response) => {
      const comments = response[0];
      res.status(200).send({ comments });
    })
    .catch((err) => {
      next(err);
    });
};

exports.postComment = (req, res, next) => {
  const { body, username } = req.body;
  const { article_id } = req.params;
  if (typeof body !== "string" || !body.trim() || typeof username !== "string") {
    next({ status: 400, msg: "Bad request" });
  } else {
    const articleQuery = findIfArticleExists(article_id);
    const userQuery = fetchUser(username);

    Promise.all([articleQuery, userQuery])
      .then((response) => {
        return insertComment(article_id, body, username);
      })
      .then((comment) => {
        res.status(201).send({ comment });
      })
      .catch((err) => {
        next(err);
      });
  }
};

exports.deleteComment = (req, res, next) => {
  const { comment_id } = req.params;
  removeComment(comment_id)
    .then(() => {
      res.status(204).send();
    })
    .catch((err) => {
      next(err);
    });
};

exports.patchComment = async (req, res, next) => {
  try {
    const { inc_votes } = req.body;
    checkVoteChange(inc_votes);
    res.status(200).send({ comment: await changeComment(inc_votes, req.params.comment_id) });
  } catch (err) {
    next(err);
  }
};

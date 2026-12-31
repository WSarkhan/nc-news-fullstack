const cors = require("cors")
const express = require("express");
const { getTopics } = require("./app.controllers/topics.controllers");
const {
  handleCustomErrors,
  handleExpressErrors,
  handlePsqlErrors,
  handleInternalServerErrors,
} = require("./errors");
const { getApi } = require("./app.controllers/api.controllers");
const {
  getArticleById,
  getArticles,
  patchArticle,
  postArticle,
  deleteArticle,
} = require("./app.controllers/articles.controllers");
const {
  getCommentsByArticleId,
  postComment,
  deleteComment,
  patchComment,
} = require("./app.controllers/comments.controllers");
const { getUsers } = require("./app.controllers/users.controllers");
const { resetData } = require("./app.controllers/reset.controllers");

const app = express();

app.use(cors())

app.use(express.json());

app.get("/api/topics", getTopics);

app.get("/api", getApi);

app.get("/api/articles/:article_id", getArticleById);

app.get("/api/articles", getArticles);

app.post("/api/articles", postArticle);

app.delete("/api/articles/:article_id", deleteArticle);

app.get("/api/articles/:article_id/comments", getCommentsByArticleId);

app.post("/api/articles/:article_id/comments", postComment);

app.patch("/api/articles/:article_id", patchArticle);

app.delete("/api/comments/:comment_id", deleteComment);

app.patch("/api/comments/:comment_id", patchComment);

app.get("/api/users", getUsers);

app.get("/api/reset", resetData);

app.use(handleCustomErrors);
app.use(handleExpressErrors);
app.use(handlePsqlErrors);
app.use(handleInternalServerErrors);

module.exports = app;

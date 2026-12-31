const {
  changeArticle,
  fetchArticleById,
  fetchArticles,
  insertArticle,
  removeArticle,
} = require("../app.models/articles.models");
const { checkImageUrl, checkText, checkVoteChange, parseCount } = require("../utils/validate");

const maxPageSize = 100;
const maxPage = 100000;
const maxTitleLength = 150;

exports.getArticleById = async (req, res, next) => {
  try {
    res.status(200).send({ article: await fetchArticleById(req.params.article_id) });
  } catch (err) {
    next(err);
  }
};

exports.getArticles = async (req, res, next) => {
  try {
    const { topic, sort_by, order, limit, p } = req.query;
    const result = await fetchArticles({
      topic,
      sort_by,
      order,
      limit: limit === undefined ? undefined : parseCount(limit, maxPageSize),
      page: p === undefined ? undefined : parseCount(p, maxPage),
    });
    res.status(200).send(result);
  } catch (err) {
    next(err);
  }
};

exports.postArticle = async (req, res, next) => {
  try {
    const article = await insertArticle({
      author: checkText(req.body.author),
      title: checkText(req.body.title, maxTitleLength),
      body: checkText(req.body.body),
      topic: checkText(req.body.topic),
      article_img_url: checkImageUrl(req.body.article_img_url),
    });
    res.status(201).send({ article });
  } catch (err) {
    next(err);
  }
};

exports.patchArticle = async (req, res, next) => {
  try {
    const { inc_votes } = req.body;
    checkVoteChange(inc_votes);
    res.status(200).send({ article: await changeArticle(inc_votes, req.params.article_id) });
  } catch (err) {
    next(err);
  }
};

exports.deleteArticle = async (req, res, next) => {
  try {
    await removeArticle(req.params.article_id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

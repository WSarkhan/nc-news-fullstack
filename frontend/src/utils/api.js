import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:9090/api",
});

export const getErrorMessage = (error) =>
  error.response?.data?.msg || "Can't reach NC News. Check your connection and try again.";

export const fetchTopics = () => api.get("/topics").then(({ data }) => data.topics ?? data);

export const fetchArticles = (topic, { sort_by, order }) =>
  api.get("/articles", { params: { topic, sort_by, order } }).then(({ data }) => data.articles);

export const fetchArticle = (id) => api.get(`/articles/${id}`).then(({ data }) => data.article);

export const patchArticleVotes = (id, inc_votes) =>
  api.patch(`/articles/${id}`, { inc_votes }).then(({ data }) => data.article);

// The API answers 404 when an article has no comments yet.
export const fetchComments = (id) =>
  api
    .get(`/articles/${id}/comments`)
    .then(({ data }) => data.comments)
    .catch((error) => {
      if (error.response?.status === 404) return [];
      throw error;
    });

export const postComment = (id, username, body) =>
  api.post(`/articles/${id}/comments`, { username, body }).then(({ data }) => data.comment);

export const deleteComment = (id) => api.delete(`/comments/${id}`);

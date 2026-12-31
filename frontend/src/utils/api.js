const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:9090/api";

const request = async (path, { method = "GET", body } = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw Object.assign(new Error(data.msg), { status: response.status });
  return data;
};

// Only errors sent by the API have a status. Anything else is a connection problem.
export const getErrorMessage = (error) =>
  error.status ? error.message : "Can't reach NC News. Check your connection and try again.";

export const getRetryAdvice = (error) =>
  error.status === 413 ? "It's too long, so shorten it and try again." : "Try again.";

// If it has already gone, there is nothing left to delete.
const requestDelete = (path) =>
  request(path, { method: "DELETE" }).catch((error) => {
    if (error.status !== 404) throw error;
  });

export const fetchTopics = () => request("/topics");

export const fetchUsers = () => request("/users").then(({ users }) => users);

// Answers with one page of articles, and total_count for all of them.
export const fetchArticles = ({ sort_by, order, limit, page = 1, topic }) => {
  const params = new URLSearchParams({ sort_by, order, limit, p: page });
  if (topic) params.set("topic", topic);
  return request(`/articles?${params}`);
};

export const fetchArticle = (id) => request(`/articles/${id}`).then(({ article }) => article);

export const patchArticleVotes = (id, inc_votes) =>
  request(`/articles/${id}`, { method: "PATCH", body: { inc_votes } });

// The API answers 404 when an article has no comments yet.
export const fetchComments = (id) =>
  request(`/articles/${id}/comments`)
    .then(({ comments }) => comments)
    .catch((error) => {
      if (error.status === 404) return [];
      throw error;
    });

export const postComment = (id, username, body) =>
  request(`/articles/${id}/comments`, { method: "POST", body: { username, body } }).then(
    ({ comment }) => comment
  );

export const deleteComment = (id) => requestDelete(`/comments/${id}`);

export const patchCommentVotes = (id, inc_votes) =>
  request(`/comments/${id}`, { method: "PATCH", body: { inc_votes } });

export const postArticle = (article) =>
  request("/articles", { method: "POST", body: article }).then((data) => data.article);

export const deleteArticle = (id) => requestDelete(`/articles/${id}`);

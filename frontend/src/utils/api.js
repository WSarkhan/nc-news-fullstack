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

export const fetchTopics = () => request("/topics");

export const fetchArticles = (topic, { sort_by, order }) => {
  const params = new URLSearchParams({ sort_by, order });
  if (topic) params.set("topic", topic);
  return request(`/articles?${params}`).then(({ articles }) => articles);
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

export const deleteComment = (id) => request(`/comments/${id}`, { method: "DELETE" });

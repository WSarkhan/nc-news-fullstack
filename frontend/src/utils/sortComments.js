const byNewest = (a, b) => new Date(b.created_at) - new Date(a.created_at);

// `myVotes` holds changes made since the comments loaded, by comment id.
export const sortComments = (comments, sort, myVotes = {}) => {
  const getVotes = ({ comment_id, votes }) => votes + (myVotes[comment_id] ?? 0);
  const compare = {
    votes: (a, b) => getVotes(b) - getVotes(a) || byNewest(a, b),
    newest: byNewest,
    oldest: (a, b) => byNewest(b, a),
  };
  return [...comments].sort(compare[sort]);
};

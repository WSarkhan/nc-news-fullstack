const badRequest = { status: 400, msg: "Bad request" };

const maxVoteChange = 100;

exports.checkVoteChange = (inc_votes) => {
  if (!Number.isInteger(inc_votes) || Math.abs(inc_votes) > maxVoteChange) throw badRequest;
};

// Turns a query value such as "5" into a number, allowing only whole numbers from 1 to max.
exports.parseCount = (value, max) => {
  const count = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!(count >= 1 && count <= max)) throw badRequest;
  return count;
};

exports.checkText = (value, maxLength = Infinity) => {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > maxLength) throw badRequest;
  return text;
};

exports.checkImageUrl = (value) => {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !/^https?:\/\//.test(value) || !URL.canParse(value)) throw badRequest;
  return value;
};

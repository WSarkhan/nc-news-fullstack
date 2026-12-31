exports.handleCustomErrors = (err, req, res, next) => {
  if (err.status && err.msg) {
    res.status(err.status).send({ msg: err.msg });
  } else {
    next(err);
  }
};

// Requests that Express itself rejects, such as malformed JSON or a huge body.
exports.handleExpressErrors = (err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).send({ msg: err.status === 413 ? "Too large" : "Bad request" });
  } else {
    next(err);
  }
};

const badInputCodes = [
  "22P02", // wrong type, such as a word for an id
  "22003", // number out of range
  "22021", // text containing a null byte
];

exports.handlePsqlErrors = (err, req, res, next) => {
  if (badInputCodes.includes(err.code)) {
    res.status(400).send({ msg: "Bad request" });
  } else {
    next(err);
  }
};

exports.handleInternalServerErrors = (err, req, res, next) => {
  console.log(err);
  res.status(500).send({ msg: "Internal server error" });
};

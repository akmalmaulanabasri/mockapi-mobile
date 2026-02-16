const { v4: uuidv4 } = require('uuid');

const requestId = (req, res, next) => {
  const id = uuidv4();
  res.locals.requestId = id;
  req.requestId = id;
  next();
};

module.exports = requestId;

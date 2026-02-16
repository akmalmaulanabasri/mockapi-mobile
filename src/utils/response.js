const successResponse = (res, data, meta = {}, statusCode = 200) => {
  const response = {
    data,
  };
  if (Object.keys(meta).length > 0) {
    response.meta = meta;
  }
  return res.status(statusCode).json(response);
};

const errorResponse = (res, code, message, statusCode = 500) => {
  const response = {
    error: {
      code,
      message,
    },
    meta: {
      requestId: res.locals.requestId,
    },
  };
  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse,
};

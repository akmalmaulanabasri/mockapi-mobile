const { errorResponse } = require('../utils/response');
const { load } = require('../services/datastore');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'UNAUTHORIZED', 'Missing or invalid token format', 401);
    }

    const token = authHeader.split(' ')[1];

    const users = await load('users.json');
    // Find user with this access token
    const user = users.find(u => u.accessToken === token);

    if (!user) {
       return errorResponse(res, 'UNAUTHORIZED', 'Invalid token', 401);
    }

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (user.tokenExpiresAt && user.tokenExpiresAt < now) {
        return errorResponse(res, 'TOKEN_EXPIRED', 'Token expired', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    console.error(error);
    return errorResponse(res, 'INTERNAL_SERVER_ERROR', 'Internal Server Error', 500);
  }
};

module.exports = authenticate;

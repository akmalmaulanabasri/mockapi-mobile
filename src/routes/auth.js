const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { load, update } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password, deviceId } = req.body;

  if (!email || !password || !deviceId) {
    return errorResponse(res, 'VALIDATION_ERROR', 'Email, password, and deviceId are required', 400);
  }

  const users = await load('users.json');
  const user = users.find(u => u.username === email && u.password === password);

  if (!user) {
    return errorResponse(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  // Generate tokens
  const accessToken = `jwt_access_${uuidv4()}`;
  const refreshToken = `jwt_refresh_${uuidv4()}`;
  const expiresIn = 3600; // 1 hour
  const now = Math.floor(Date.now() / 1000);

  // Update user with tokens
  user.accessToken = accessToken;
  user.refreshToken = refreshToken;
  user.tokenExpiresAt = now + expiresIn;
  user.deviceId = deviceId;

  await update('users.json', u => u.id === user.id, () => user);

  return successResponse(res, {
    user: {
      id: user.id,
      username: user.username,
      displayName: user.name,
    },
    accessToken,
    refreshToken,
    expiresIn
  });
});

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return errorResponse(res, 'VALIDATION_ERROR', 'Refresh token is required', 400);
  }

  const users = await load('users.json');
  const user = users.find(u => u.refreshToken === refreshToken);

  if (!user) {
    return errorResponse(res, 'INVALID_TOKEN', 'Invalid refresh token', 401);
  }

  // Generate new access token
  const accessToken = `jwt_access_${uuidv4()}`;
  const expiresIn = 3600;
  const now = Math.floor(Date.now() / 1000);

  user.accessToken = accessToken;
  user.tokenExpiresAt = now + expiresIn;

  await update('users.json', u => u.id === user.id, () => user);

  return successResponse(res, {
    accessToken,
    expiresIn
  });
});

router.post('/logout', async (req, res) => {
    const { deviceId } = req.body;
    
    if (deviceId) {
        const users = await load('users.json');
        const user = users.find(u => u.deviceId === deviceId);
        if (user) {
            delete user.accessToken;
            delete user.refreshToken;
            delete user.tokenExpiresAt;
            await update('users.json', u => u.id === user.id, () => user);
        }
    }
    
    return res.status(204).send();
});

module.exports = router;

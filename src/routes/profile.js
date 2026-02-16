const express = require('express');
const { load, update } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
  const user = req.user; 
  
  return successResponse(res, {
    name: user.name,
    email: user.username,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    students: user.students
  });
});

router.put('/', async (req, res) => {
  const { name, phone, avatarUrl } = req.body;
  const userId = req.user.id;
  
  const users = await load('users.json');
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
      return errorResponse(res, 'NOT_FOUND', 'User not found', 404);
  }
  
  const user = users[userIndex];
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (avatarUrl) user.avatarUrl = avatarUrl;
  
  await update('users.json', u => u.id === userId, () => user);
  
  return successResponse(res, {
    name: user.name,
    email: user.username,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    students: user.students
  });
});

module.exports = router;

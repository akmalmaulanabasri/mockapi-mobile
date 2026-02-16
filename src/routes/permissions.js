const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { load, save } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');
const applyPagination = require('../utils/pagination');

const router = express.Router();

router.get('/', async (req, res) => {
  const { studentId, page = 1, limit = 20 } = req.query;
  let permissions = await load('permissions.json');

  if (studentId) {
    permissions = permissions.filter(p => p.studentId === studentId);
  }

  const result = applyPagination(permissions, page, limit);
  return successResponse(res, result.data, result.meta);
});

router.post('/', async (req, res) => {
  const { studentId, date, reason } = req.body;
  if (!studentId || !date || !reason) {
      return errorResponse(res, 'VALIDATION_ERROR', 'All fields required', 400);
  }

  const permission = {
      id: `perm_${uuidv4()}`,
      studentId,
      date,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString()
  };

  const permissions = await load('permissions.json');
  permissions.push(permission);
  await save('permissions.json', permissions);

  return res.status(201).json({ data: { id: permission.id, status: 'pending' } });
});

router.get('/:permissionId', async (req, res) => {
    const { permissionId } = req.params;
    const permissions = await load('permissions.json');
    const permission = permissions.find(p => p.id === permissionId);
    
    if (!permission) {
        return errorResponse(res, 'NOT_FOUND', 'Permission not found', 404);
    }
    
    return successResponse(res, permission);
});

router.delete('/:permissionId', async (req, res) => {
    const { permissionId } = req.params;
    const permissions = await load('permissions.json');
    const index = permissions.findIndex(p => p.id === permissionId);
    
    if (index === -1) {
        return errorResponse(res, 'NOT_FOUND', 'Permission not found', 404);
    }
    
    const permission = permissions[index];
    if (permission.status !== 'pending') {
        return errorResponse(res, 'PERMISSION_DENIED', 'Cannot delete processed permission', 409);
    }
    
    permissions.splice(index, 1);
    await save('permissions.json', permissions);
    
    return res.status(204).send();
});

module.exports = router;

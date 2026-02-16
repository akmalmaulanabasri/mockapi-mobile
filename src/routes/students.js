const express = require('express');
const { load } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.get('/:studentId/achievements', async (req, res) => {
  const { studentId } = req.params;
  const students = await load('students.json');
  const student = students.find(s => s.id === studentId);

  if (!student) {
    return errorResponse(res, 'NOT_FOUND', 'Student not found', 404);
  }

  return successResponse(res, student.achievements || []);
});

router.get('/:studentId/activities', async (req, res) => {
  const { studentId } = req.params;
  const students = await load('students.json');
  const student = students.find(s => s.id === studentId);

  if (!student) {
    return errorResponse(res, 'NOT_FOUND', 'Student not found', 404);
  }

  return successResponse(res, student.activities || []);
});

module.exports = router;

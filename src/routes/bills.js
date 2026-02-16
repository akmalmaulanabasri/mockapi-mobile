const express = require('express');
const { load } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
  const { studentId } = req.query;
  let bills = await load('bills.json');

  if (studentId) {
    bills = bills.filter(b => b.studentId === studentId);
  }

  return successResponse(res, bills);
});

router.get('/:billId', async (req, res) => {
  const { billId } = req.params;
  const bills = await load('bills.json');
  const bill = bills.find(b => b.id === billId);

  if (!bill) {
    return errorResponse(res, 'NOT_FOUND', 'Bill not found', 404);
  }

  return successResponse(res, bill);
});

module.exports = router;

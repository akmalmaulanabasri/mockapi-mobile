const express = require('express');
const { load } = require('../services/datastore');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
  const methods = await load('payment_methods.json');
  return successResponse(res, methods);
});

module.exports = router;

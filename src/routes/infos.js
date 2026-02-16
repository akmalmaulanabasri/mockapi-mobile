const express = require('express');
const { load, update } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');
const applyPagination = require('../utils/pagination');

const router = express.Router();

router.get('/', async (req, res) => {
  const { category, page = 1, limit = 20 } = req.query;
  let infos = await load('infos.json');

  if (category && category !== 'all') {
    if (category === 'confirmed') {
      infos = infos.filter(i => i.isConfirmed);
    } else {
      infos = infos.filter(i => i.category.toLowerCase() === category.toLowerCase());
    }
  }

  infos.sort((a, b) => new Date(b.date) - new Date(a.date));

  const result = applyPagination(infos, page, limit);
  return successResponse(res, result.data, result.meta);
});

router.get('/:infoId', async (req, res) => {
  const { infoId } = req.params;
  const infos = await load('infos.json');
  const info = infos.find(i => i.id === infoId);

  if (!info) {
    return errorResponse(res, 'NOT_FOUND', 'Info not found', 404);
  }

  return successResponse(res, info);
});

router.post('/:infoId/confirm', async (req, res) => {
  const { infoId } = req.params;
  const infos = await load('infos.json');
  const index = infos.findIndex(i => i.id === infoId);

  if (index === -1) {
    return errorResponse(res, 'NOT_FOUND', 'Info not found', 404);
  }

  infos[index].isConfirmed = true;
  await update('infos.json', i => i.id === infoId, () => infos[index]);

  return res.status(204).send();
});

module.exports = router;

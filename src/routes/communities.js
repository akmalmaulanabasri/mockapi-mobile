const express = require('express');
const { load } = require('../services/datastore');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
    const { studentId } = req.query;
    const communities = await load('communities.json');
    const studentCommunities = communities.filter(c => c.studentId === studentId);
    
    return successResponse(res, studentCommunities);
});

module.exports = router;

const express = require('express');
const { load } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.get('/summary', async (req, res) => {
    const { studentId } = req.query;
    const summaries = await load('btq_summary.json');
    const summary = summaries.find(s => s.studentId === studentId);
    
    if (!summary) {
        return errorResponse(res, 'NOT_FOUND', 'Summary not found', 404);
    }
    
    return successResponse(res, summary);
});

router.get('/sessions', async (req, res) => {
    const { studentId } = req.query;
    const sessions = await load('btq_sessions.json');
    const studentSessions = sessions.filter(s => s.studentId === studentId);
    return successResponse(res, studentSessions);
});

module.exports = router;

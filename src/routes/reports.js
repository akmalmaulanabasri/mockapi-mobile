const express = require('express');
const { load } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
    const { studentId } = req.query;
    const reports = await load('reports.json');
    const studentReports = reports.filter(r => r.studentId === studentId);
    
    return successResponse(res, studentReports);
});

router.get('/:reportId', async (req, res) => {
    const { reportId } = req.params;
    const reports = await load('reports.json');
    const report = reports.find(r => r.id === reportId);
    
    if (!report) {
        return errorResponse(res, 'NOT_FOUND', 'Report not found', 404);
    }
    
    return successResponse(res, report);
});

module.exports = router;

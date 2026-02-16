const express = require('express');
const { load } = require('../services/datastore');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.get('/notes', async (req, res) => {
    const { studentId } = req.query;
    const notes = await load('behavior_notes.json');
    const studentNotes = notes.filter(n => n.studentId === studentId);
    
    return successResponse(res, studentNotes);
});

module.exports = router;

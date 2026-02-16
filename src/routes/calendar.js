const express = require('express');
const { load } = require('../services/datastore');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.get('/events', async (req, res) => {
    const { month, start, end } = req.query;
    let events = await load('calendar_events.json');
    
    if (month) {
        events = events.filter(e => e.date.startsWith(month));
    } else if (start && end) {
        const startDate = new Date(start);
        const endDate = new Date(end);
        events = events.filter(e => {
            const d = new Date(e.date);
            return d >= startDate && d <= endDate;
        });
    }
    
    return successResponse(res, events);
});

module.exports = router;

const express = require('express');
const { load } = require('../services/datastore');
const { successResponse } = require('../utils/response');

const router = express.Router();

router.get('/', async (req, res) => {
  const { studentId, date, weekday } = req.query;
  
  const schedule = await load('schedule.json');
  
  let dayName = weekday;
  if (!dayName && date) {
      const d = new Date(date);
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      dayName = days[d.getDay()];
  }
  
  if (!dayName) {
      dayName = 'Monday';
  }
  
  dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1).toLowerCase();

  const studentSchedule = schedule.find(s => s.studentId === studentId && s.day === dayName);

  return successResponse(res, studentSchedule ? studentSchedule.lessons : []);
});

module.exports = router;

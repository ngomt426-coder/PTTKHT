const express = require('express');
const router = express.Router();
const data = require('../data/mockData');

// GET /api/doctors
router.get('/', (req, res) => {
  const { departmentId } = req.query;
  let result = data.doctors;
  
  if (departmentId) {
    result = result.filter(d => d.departmentId === departmentId);
  }
  
  // Return without full slot data in list
  const list = result.map(d => ({
    ...d,
    availableSlots: undefined,
    nextAvailable: d.availableSlots.find(s => s.available)?.date || null,
    slotCount: d.availableSlots.filter(s => s.available).length
  }));
  
  res.json({ success: true, data: list });
});

// GET /api/doctors/:id
router.get('/:id', (req, res) => {
  const doctor = data.doctors.find(d => d.id === req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bác sĩ' });
  }
  res.json({ success: true, data: doctor });
});

// GET /api/doctors/:id/slots
router.get('/:id/slots', (req, res) => {
  const doctor = data.doctors.find(d => d.id === req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bác sĩ' });
  }
  
  const { date } = req.query;
  let slots = doctor.availableSlots;
  
  if (date) {
    slots = slots.filter(s => s.date === date);
  }
  
  res.json({ success: true, data: slots });
});

module.exports = router;

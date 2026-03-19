const express = require('express');
const router = express.Router();
const data = require('../data/mockData');

// GET /api/vaccines
router.get('/', (req, res) => {
  res.json({ success: true, data: data.vaccines });
});

// GET /api/vaccines/:id
router.get('/:id', (req, res) => {
  const vaccine = data.vaccines.find(v => v.id === req.params.id);
  if (!vaccine) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy vắc xin' });
  }
  res.json({ success: true, data: vaccine });
});

// GET /api/vaccines/eligibility/:patientId
router.get('/eligibility/:patientId', (req, res) => {
  const patient = data.patients.find(p => p.id === req.params.patientId);
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ bệnh nhi' });
  }
  
  const dob = new Date(patient.dob);
  const now = new Date();
  const ageMonths = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  
  const eligibility = data.vaccines.map(v => {
    const eligible = ageMonths >= v.ageEligibility.minMonths && ageMonths <= v.ageEligibility.maxMonths;
    // Determine which dose is next
    const nextDose = v.doseSchedule.find(ds => ds.ageMonths <= ageMonths + 3);
    const overdue = v.doseSchedule.some(ds => ds.ageMonths < ageMonths - 1);
    
    let status = 'NOT_ELIGIBLE';
    if (eligible) {
      if (overdue) status = 'OVERDUE';
      else status = 'DUE';
    }
    
    return {
      vaccine: v,
      eligible,
      status,
      ageMonths,
      nextDoseNumber: nextDose ? nextDose.dose : 1
    };
  });
  
  res.json({ success: true, data: eligibility });
});

// POST /api/vaccines/validate
router.post('/validate', (req, res) => {
  const { patientId, vaccineIds } = req.body;
  
  if (!patientId || !vaccineIds || !Array.isArray(vaccineIds)) {
    return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ' });
  }

  // Demo hardcoded conflict: Menactra (vax-008) and Prevenar 13 (vax-003)
  const hasConflict = vaccineIds.includes('vax-008') && vaccineIds.includes('vax-003');
  
  if (hasConflict) {
    return res.json({ 
      success: true, 
      isValid: false, 
      conflicts: [
        { 
          vaccineIds: ['vax-008', 'vax-003'], 
          reason: 'Menactra và Prevenar 13 không nên tiêm cùng một thời điểm để tránh giảm đáp ứng miễn dịch.' 
        }
      ]
    });
  }

  res.json({ success: true, isValid: true, conflicts: [] });
});

module.exports = router;

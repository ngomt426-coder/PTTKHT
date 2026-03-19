const express = require('express');
const router = express.Router();
const data = require('../data/mockData');
const { v4: uuidv4 } = require('uuid');

// GET /api/patients
router.get('/', (req, res) => {
  const userPatients = data.patients.filter(p => p.userId === 'user-001');
  res.json({ success: true, data: userPatients });
});

// POST /api/patients
router.post('/', (req, res) => {
  const { fullName, dob, gender, weight, height, bloodType, allergies, insuranceNumber, relationship } = req.body;
  
  if (!fullName || !dob || !gender) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin bắt buộc' });
  }
  
  const newPatient = {
    id: `patient-${uuidv4().slice(0, 8)}`,
    userId: 'user-001',
    fullName,
    dob,
    gender,
    weight: weight || null,
    height: height || null,
    bloodType: bloodType || null,
    allergies: allergies || [],
    insuranceNumber: insuranceNumber || null,
    relationship: relationship || ''
  };
  
  data.patients.push(newPatient);
  res.status(201).json({ success: true, data: newPatient });
});

module.exports = router;

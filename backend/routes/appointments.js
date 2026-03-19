const express = require('express');
const router = express.Router();
const data = require('../data/mockData');
const { v4: uuidv4 } = require('uuid');

// GET /api/appointments
router.get('/', (req, res) => {
  const { type, status } = req.query;
  let result = data.appointments;
  
  if (type) result = result.filter(a => a.type === type);
  if (status) result = result.filter(a => a.status === status);
  
  // Attach patient info
  const enriched = result.map(apt => {
    const patient = data.patients.find(p => p.id === apt.patientId);
    const doctor = apt.doctorId ? data.doctors.find(d => d.id === apt.doctorId) : null;
    const pkg = apt.packageId ? data.packages.find(p => p.id === apt.packageId) : null;
    return {
      ...apt,
      patientName: patient?.fullName || '',
      doctorName: doctor?.fullName || null,
      packageName: pkg?.name || null
    };
  });
  
  res.json({ success: true, data: enriched });
});

// GET /api/appointments/:id
router.get('/:id', (req, res) => {
  const apt = data.appointments.find(a => a.id === req.params.id);
  if (!apt) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
  }
  
  const patient = data.patients.find(p => p.id === apt.patientId);
  const doctor = apt.doctorId ? data.doctors.find(d => d.id === apt.doctorId) : null;
  const pkg = apt.packageId ? data.packages.find(p => p.id === apt.packageId) : null;
  
  res.json({
    success: true,
    data: {
      ...apt,
      patient,
      doctor: doctor ? { id: doctor.id, fullName: doctor.fullName, specialty: doctor.specialty, title: doctor.title } : null,
      package: pkg || null
    }
  });
});

// POST /api/appointments/examination
router.post('/examination', (req, res) => {
  const { patientId, doctorId, packageId, date, time, reason } = req.body;
  
  if (!patientId || !date || !time) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
  }
  
  if (!doctorId && !packageId) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn bác sĩ hoặc gói khám' });
  }
  
  const doctor = doctorId ? data.doctors.find(d => d.id === doctorId) : null;
  const pkg = packageId ? data.packages.find(p => p.id === packageId) : null;
  const fee = pkg ? pkg.price : (doctor ? doctor.fee : 0);
  
  const dateCode = date.replace(/-/g, '').slice(2);
  const count = data.appointments.filter(a => a.type === 'EXAMINATION').length + 1;
  
  const appointment = {
    id: `apt-${uuidv4().slice(0, 8)}`,
    type: 'EXAMINATION',
    patientId,
    doctorId: doctorId || null,
    packageId: packageId || null,
    departmentId: doctor?.departmentId || 'dept-01',
    date,
    time,
    reason: reason || '',
    status: 'CONFIRMED',
    bookingCode: `KB${dateCode}-${String(count).padStart(3, '0')}`,
    fee,
    paymentStatus: 'UNPAID',
    createdAt: new Date().toISOString()
  };
  
  data.appointments.push(appointment);
  
  // Create notification
  const patient = data.patients.find(p => p.id === patientId);
  data.notifications.unshift({
    id: `noti-${uuidv4().slice(0, 8)}`,
    type: 'BOOKING_SUCCESS',
    title: 'Đặt lịch khám thành công',
    message: `Lịch khám cho bé ${patient?.fullName || ''} ngày ${date} lúc ${time} đã được xác nhận. Mã: ${appointment.bookingCode}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  
  res.status(201).json({
    success: true,
    data: {
      ...appointment,
      patientName: patient?.fullName,
      doctorName: doctor?.fullName || null,
      packageName: pkg?.name || null
    }
  });
});

// POST /api/appointments/vaccination
router.post('/vaccination', (req, res) => {
  const { patientId, date, time, vaccineItems } = req.body;
  
  if (!patientId || !date || !time || !vaccineItems || vaccineItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
  }
  
  const items = vaccineItems.map(item => {
    const vaccine = data.vaccines.find(v => v.id === item.vaccineId);
    return {
      vaccineId: item.vaccineId,
      vaccineName: vaccine?.name || item.vaccineName || '',
      doseNumber: item.doseNumber || 1,
      price: vaccine?.price || 0,
      status: 'PENDING'
    };
  });
  
  const totalFee = items.reduce((sum, i) => sum + i.price, 0);
  const dateCode = date.replace(/-/g, '').slice(2);
  const count = data.appointments.filter(a => a.type === 'VACCINATION').length + 1;
  
  const appointment = {
    id: `apt-${uuidv4().slice(0, 8)}`,
    type: 'VACCINATION',
    patientId,
    doctorId: null,
    packageId: null,
    departmentId: null,
    date,
    time,
    reason: 'Tiêm chủng',
    status: 'CONFIRMED',
    bookingCode: `TC${dateCode}-${String(count).padStart(3, '0')}`,
    fee: totalFee,
    paymentStatus: 'UNPAID',
    vaccineItems: items,
    createdAt: new Date().toISOString()
  };
  
  data.appointments.push(appointment);
  
  const patient = data.patients.find(p => p.id === patientId);
  const vaccineNames = items.map(i => i.vaccineName).join(', ');
  data.notifications.unshift({
    id: `noti-${uuidv4().slice(0, 8)}`,
    type: 'BOOKING_SUCCESS',
    title: 'Đặt lịch tiêm chủng thành công',
    message: `Lịch tiêm ${vaccineNames} cho bé ${patient?.fullName || ''} ngày ${date} đã được xác nhận. Mã: ${appointment.bookingCode}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  
  res.status(201).json({ success: true, data: appointment });
});

module.exports = router;

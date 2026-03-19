const express = require('express');
const router = express.Router();
const data = require('../data/mockData');
const { v4: uuidv4 } = require('uuid');

// ==================== Exam tracking stages ====================
const EXAM_STAGES = [
  { stage: 'CHECKED_IN', label: 'Đã tiếp nhận' },
  { stage: 'IN_PAYMENT', label: 'Thanh toán' },
  { stage: 'IN_CONSULTATION', label: 'Đang khám' },
  { stage: 'IN_LAB', label: 'Xét nghiệm' },
  { stage: 'IN_PHARMACY', label: 'Lấy thuốc' },
  { stage: 'COMPLETED', label: 'Hoàn tất' }
];

const VAX_STAGES = [
  { stage: 'CHECKED_IN', label: 'Đã tiếp nhận' },
  { stage: 'IN_EXAMINATION', label: 'Khám sàng lọc' },
  { stage: 'IN_PAYMENT', label: 'Thanh toán' },
  { stage: 'IN_VACCINATION', label: 'Tiêm chủng' },
  { stage: 'IN_OBSERVATION', label: 'Theo dõi sau tiêm' },
  { stage: 'COMPLETED', label: 'Hoàn tất' }
];

// Helper to recalculate EWT dynamically
function recalculateEWT() {
  const points = {};
  data.queueTickets.filter(qt => qt.status === 'WAITING').forEach(qt => {
    if (!points[qt.servicePointId]) points[qt.servicePointId] = [];
    points[qt.servicePointId].push(qt);
  });
  
  Object.keys(points).forEach(spId => {
    // Sort logic (assuming ID represents creation order temporally for mock)
    const sorted = points[spId].sort((a, b) => a.id.localeCompare(b.id));
    const averageTime = 7; // e.g. 7 mins per patient
    sorted.forEach((qt, index) => {
      qt.estimatedWait = (index + 1) * averageTime;
    });
  });
}


// POST /api/checkin/:appointmentId
router.post('/checkin/:appointmentId', (req, res) => {
  const apt = data.appointments.find(a => a.id === req.params.appointmentId);
  if (!apt) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
  }
  
  if (apt.status === 'CHECKED_IN') {
    const existingVisit = data.visits.find(v => v.appointmentId === apt.id);
    return res.json({ success: true, data: existingVisit, message: 'Đã tiếp nhận trước đó' });
  }
  
  apt.status = 'CHECKED_IN';
  
  const isVax = apt.type === 'VACCINATION';
  const stages = (isVax ? VAX_STAGES : EXAM_STAGES).map((s, i) => ({
    ...s,
    completedAt: i === 0 ? new Date().toISOString() : null
  }));
  
  const doctor = apt.doctorId ? data.doctors.find(d => d.id === apt.doctorId) : null;
  
  const visit = {
    id: `visit-${uuidv4().slice(0, 8)}`,
    appointmentId: apt.id,
    patientId: apt.patientId,
    type: apt.type,
    visitCode: `V${apt.bookingCode.slice(2)}`,
    status: stages[0].stage,
    doctorName: doctor?.fullName || null,
    departmentName: isVax ? 'Tiêm chủng' : (doctor?.departmentName || 'Nhi tổng quát'),
    checkinTime: new Date().toISOString(),
    stages,
    currentStageIndex: 0,
    vaccineItems: apt.vaccineItems || undefined
  };
  
  data.visits.push(visit);
  
  // Create initial queue ticket
  const firstServicePoint = isVax
    ? data.servicePoints.find(sp => sp.type === 'VACCINATION')
    : data.servicePoints.find(sp => sp.type === 'CASHIER');
  
  const queueNumber = Math.floor(Math.random() * 30) + 1;
  
  const ticket = {
    id: `qt-${Date.now()}-${uuidv4().slice(0, 4)}`, // chronological sortable ID
    visitId: visit.id,
    patientId: apt.patientId,
    servicePointId: firstServicePoint?.id || 'sp-08',
    servicePointName: firstServicePoint?.name || 'Quầy thu ngân',
    type: isVax ? 'SCREENING' : 'CASHIER',
    queueNumber,
    status: 'WAITING',
    floor: firstServicePoint?.floor || 1,
    estimatedWait: 0,
    calledAt: null
  };
  
  data.queueTickets.push(ticket);
  recalculateEWT();
  
  res.status(201).json({ success: true, data: { visit, queueTicket: ticket } });
});

// GET /api/visits
router.get('/visits', (req, res) => {
  const { type } = req.query;
  let result = data.visits;
  if (type) result = result.filter(v => v.type === type);
  
  const enriched = result.map(v => {
    const patient = data.patients.find(p => p.id === v.patientId);
    const tickets = data.queueTickets.filter(qt => qt.visitId === v.id);
    return { ...v, patientName: patient?.fullName || '', queueTickets: tickets };
  });
  
  res.json({ success: true, data: enriched });
});

// GET /api/visits/:visitId
router.get('/visits/:visitId', (req, res) => {
  const visit = data.visits.find(v => v.id === req.params.visitId);
  if (!visit) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lần khám' });
  }
  
  const patient = data.patients.find(p => p.id === visit.patientId);
  const tickets = data.queueTickets.filter(qt => qt.visitId === visit.id);
  const appointment = data.appointments.find(a => a.id === visit.appointmentId);
  
  res.json({
    success: true,
    data: {
      ...visit,
      patient,
      appointment,
      queueTickets: tickets
    }
  });
});

// PUT /api/visits/:visitId/advance — demo helper to advance visit stage
router.put('/visits/:visitId/advance', (req, res) => {
  const visit = data.visits.find(v => v.id === req.params.visitId);
  if (!visit) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lần khám' });
  }
  
  if (visit.currentStageIndex >= visit.stages.length - 1) {
    return res.json({ success: true, data: visit, message: 'Đã hoàn tất' });
  }
  
  // Complete current stage
  visit.stages[visit.currentStageIndex].completedAt = new Date().toISOString();
  
  // Move to next
  visit.currentStageIndex += 1;
  visit.status = visit.stages[visit.currentStageIndex].stage;
  
  // Complete the new stage if it's the last one (COMPLETED)
  if (visit.currentStageIndex === visit.stages.length - 1) {
    visit.stages[visit.currentStageIndex].completedAt = new Date().toISOString();
    
    // Mark appointment as COMPLETED to fix re-visit blocking issue
    const apt = data.appointments.find(a => a.id === visit.appointmentId);
    if (apt) apt.status = 'COMPLETED';
  }
  
  // Update existing queue ticket and possibly create a new one
  const currentTickets = data.queueTickets.filter(qt => qt.visitId === visit.id);
  currentTickets.forEach(t => {
    if (t.status !== 'DONE') t.status = 'DONE';
  });
  
  // Create new ticket for current stage if not completed
  if (visit.currentStageIndex < visit.stages.length - 1) {
    const stageToServiceType = {
      'IN_PAYMENT': 'CASHIER',
      'IN_CONSULTATION': 'CONSULTATION',
      'IN_LAB': 'LAB',
      'IN_PHARMACY': 'PHARMACY',
      'IN_EXAMINATION': 'CONSULTATION',
      'IN_VACCINATION': 'VACCINATION',
      'IN_OBSERVATION': 'OBSERVATION'
    };
    
    const serviceType = stageToServiceType[visit.status] || 'CONSULTATION';
    const servicePoint = data.servicePoints.find(sp => sp.type === serviceType) || data.servicePoints[0];
    
    const newTicket = {
      id: `qt-${Date.now()}-${uuidv4().slice(0, 4)}`,
      visitId: visit.id,
      patientId: visit.patientId,
      servicePointId: servicePoint.id,
      servicePointName: servicePoint.name,
      type: serviceType,
      queueNumber: Math.floor(Math.random() * 30) + 1,
      status: 'WAITING',
      floor: servicePoint.floor,
      estimatedWait: 0,
      calledAt: null
    };
    
    data.queueTickets.push(newTicket);
    recalculateEWT();
  }
  
  // Create notification
  const patient = data.patients.find(p => p.id === visit.patientId);
  const currentStage = visit.stages[visit.currentStageIndex];
  data.notifications.unshift({
    id: `noti-${uuidv4().slice(0, 8)}`,
    type: 'STAGE_UPDATE',
    title: 'Cập nhật trạng thái',
    message: `Bé ${patient?.fullName || ''} - ${currentStage.label}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  
  res.json({ success: true, data: visit });
});

// GET /api/queue-tickets
router.get('/queue-tickets', (req, res) => {
  const { visitId, servicePointId } = req.query;
  let result = data.queueTickets;
  if (visitId) result = result.filter(qt => qt.visitId === visitId);
  if (servicePointId) result = result.filter(qt => qt.servicePointId === servicePointId);
  res.json({ success: true, data: result });
});

// POST /api/his/call-ticket/:ticketId
router.post('/his/call-ticket/:ticketId', (req, res) => {
  const ticket = data.queueTickets.find(qt => qt.id === req.params.ticketId);
  if (!ticket) return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu' });
  
  // Mark currently CALLED ticket in this service point as DONE
  data.queueTickets
    .filter(qt => qt.servicePointId === ticket.servicePointId && qt.status === 'CALLED')
    .forEach(qt => qt.status = 'DONE');
    
  ticket.status = 'CALLED';
  ticket.calledAt = new Date().toISOString();
  ticket.estimatedWait = 0;
  
  recalculateEWT();
  
  const patient = data.patients.find(p => p.id === ticket.patientId);
  data.notifications.unshift({
    id: `noti-${uuidv4().slice(0, 8)}`,
    type: 'QUEUE_CALLED',
    title: 'Đến lượt khám',
    message: `Số thứ tự ${ticket.queueNumber} - Bé ${patient?.fullName} đã được gọi tại ${ticket.servicePointName}, Tầng ${ticket.floor}.`,
    read: false,
    createdAt: new Date().toISOString()
  });
  
  res.json({ success: true, data: ticket });
});

// GET /api/notifications
router.get('/notifications', (req, res) => {
  res.json({ success: true, data: data.notifications });
});

// PUT /api/notifications/:id/read
router.put('/notifications/:id/read', (req, res) => {
  const noti = data.notifications.find(n => n.id === req.params.id);
  if (noti) noti.read = true;
  res.json({ success: true });
});

// GET /api/departments
router.get('/departments', (req, res) => {
  res.json({ success: true, data: data.departments });
});

module.exports = router;

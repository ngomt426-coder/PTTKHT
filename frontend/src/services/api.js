const API_BASE = 'http://localhost:3001/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };
  
  try {
    const res = await fetch(url, config);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Patients
  getPatients: () => request('/patients'),
  createPatient: (data) => request('/patients', { method: 'POST', body: JSON.stringify(data) }),
  
  // Doctors
  getDoctors: (departmentId) => request(`/doctors${departmentId ? `?departmentId=${departmentId}` : ''}`),
  getDoctor: (id) => request(`/doctors/${id}`),
  getDoctorSlots: (id, date) => request(`/doctors/${id}/slots${date ? `?date=${date}` : ''}`),
  
  // Packages
  getPackages: () => request('/packages'),
  getPackage: (id) => request(`/packages/${id}`),
  
  // Vaccines
  getVaccines: () => request('/vaccines'),
  getVaccineEligibility: (patientId) => request(`/vaccines/eligibility/${patientId}`),
  validateVaccines: (patientId, vaccineIds) => request('/vaccines/validate', { method: 'POST', body: JSON.stringify({ patientId, vaccineIds }) }),
  
  // Departments
  getDepartments: () => request('/departments'),
  
  // Appointments
  getAppointments: (type) => request(`/appointments${type ? `?type=${type}` : ''}`),
  getAppointment: (id) => request(`/appointments/${id}`),
  createExamAppointment: (data) => request('/appointments/examination', { method: 'POST', body: JSON.stringify(data) }),
  createVaxAppointment: (data) => request('/appointments/vaccination', { method: 'POST', body: JSON.stringify(data) }),
  
  // Tracking
  checkIn: (appointmentId) => request(`/checkin/${appointmentId}`, { method: 'POST' }),
  getVisits: (type) => request(`/visits${type ? `?type=${type}` : ''}`),
  getVisit: (visitId) => request(`/visits/${visitId}`),
  advanceVisit: (visitId) => request(`/visits/${visitId}/advance`, { method: 'PUT' }),
  getQueueTickets: (visitId, servicePointId) => {
    const params = new URLSearchParams();
    if (visitId) params.append('visitId', visitId);
    if (servicePointId) params.append('servicePointId', servicePointId);
    return request(`/queue-tickets${params.toString() ? `?${params.toString()}` : ''}`);
  },
  
  // HIS
  callTicket: (ticketId) => request(`/his/call-ticket/${ticketId}`, { method: 'POST' }),
  
  // Notifications
  getNotifications: () => request('/notifications'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
};

export function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function calculateAge(dob) {
  const now = new Date();
  const birth = new Date(dob);
  const years = now.getFullYear() - birth.getFullYear();
  const months = now.getMonth() - birth.getMonth();
  if (years < 1) return `${years * 12 + months} tháng`;
  if (years < 3) return `${years} tuổi ${months > 0 ? `${months} tháng` : ''}`.trim();
  return `${years} tuổi`;
}

export function getDayName(dateStr) {
  const d = new Date(dateStr);
  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return days[d.getDay()];
}

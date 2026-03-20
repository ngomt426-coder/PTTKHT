const { v4: uuidv4 } = require('uuid');

// ==================== USER & PATIENTS ====================
const users = [
  {
    id: 'user-001',
    fullName: 'Nguyễn Văn An',
    phone: '0901234567',
    email: 'nguyenvanan@email.com',
    avatar: null
  }
];

const patients = [
  {
    id: 'patient-001',
    userId: 'user-001',
    fullName: 'Nguyễn Minh Khôi',
    dob: '2021-03-15',
    gender: 'male',
    weight: 18,
    height: 108,
    bloodType: 'A+',
    allergies: ['Penicillin'],
    insuranceNumber: 'HS4030012345678',
    relationship: 'Con trai'
  },
  {
    id: 'patient-002',
    userId: 'user-001',
    fullName: 'Nguyễn Bảo Ngọc',
    dob: '2024-01-20',
    gender: 'female',
    weight: 10,
    height: 75,
    bloodType: 'O+',
    allergies: [],
    insuranceNumber: 'HS4030012345679',
    relationship: 'Con gái'
  }
];

// ==================== DEPARTMENTS ====================
const departments = [
  { id: 'dept-01', name: 'Nhi tổng quát', description: 'Khám và điều trị các bệnh lý nhi khoa thường gặp', icon: '🏥' },
  { id: 'dept-02', name: 'Tai Mũi Họng', description: 'Chuyên khoa Tai Mũi Họng nhi', icon: '👂' },
  { id: 'dept-03', name: 'Da liễu', description: 'Khám và điều trị các bệnh da liễu ở trẻ em', icon: '🩺' },
  { id: 'dept-04', name: 'Tim mạch', description: 'Khám và theo dõi bệnh tim mạch nhi', icon: '❤️' },
  { id: 'dept-05', name: 'Hô hấp', description: 'Khám và điều trị các bệnh hô hấp trẻ em', icon: '🫁' },
  { id: 'dept-06', name: 'Tiêu hóa', description: 'Chuyên khoa tiêu hóa nhi', icon: '🔬' }
];

// ==================== SERVICE POINTS ====================
const servicePoints = [
  { id: 'sp-01', name: 'Phòng khám 101', type: 'CONSULTATION', departmentId: 'dept-01', floor: 1 },
  { id: 'sp-02', name: 'Phòng khám 102', type: 'CONSULTATION', departmentId: 'dept-02', floor: 1 },
  { id: 'sp-03', name: 'Phòng khám 103', type: 'CONSULTATION', departmentId: 'dept-03', floor: 1 },
  { id: 'sp-04', name: 'Phòng xét nghiệm A', type: 'LAB', departmentId: null, floor: 2 },
  { id: 'sp-05', name: 'Nhà thuốc', type: 'PHARMACY', departmentId: null, floor: 1 },
  { id: 'sp-06', name: 'Phòng tiêm chủng 1', type: 'VACCINATION', departmentId: null, floor: 3 },
  { id: 'sp-07', name: 'Phòng theo dõi sau tiêm', type: 'OBSERVATION', departmentId: null, floor: 3 },
  { id: 'sp-08', name: 'Quầy thu ngân 1', type: 'CASHIER', departmentId: null, floor: 1 }
];

// ==================== DOCTORS ====================
const doctors = [
  {
    id: 'doc-001',
    fullName: 'PGS.TS. Trần Thị Mai',
    departmentId: 'dept-01',
    departmentName: 'Nhi tổng quát',
    specialty: 'Nhi tổng quát',
    title: 'Phó Giáo sư, Tiến sĩ',
    experience: 20,
    rating: 4.9,
    reviewCount: 1250,
    fee: 500000,
    avatar: null,
    bio: 'Chuyên gia hàng đầu về nhi khoa với hơn 20 năm kinh nghiệm tại Bệnh Viện Nhi Đồng.',
    availableSlots: generateSlots('doc-001')
  },
  {
    id: 'doc-002',
    fullName: 'TS.BS. Lê Hoàng Nam',
    departmentId: 'dept-02',
    departmentName: 'Tai Mũi Họng',
    specialty: 'Tai Mũi Họng Nhi',
    title: 'Tiến sĩ, Bác sĩ',
    experience: 15,
    rating: 4.8,
    reviewCount: 890,
    fee: 450000,
    avatar: null,
    bio: 'Chuyên gia Tai Mũi Họng nhi với nhiều năm kinh nghiệm phẫu thuật nội soi.',
    availableSlots: generateSlots('doc-002')
  },
  {
    id: 'doc-003',
    fullName: 'BS.CK2. Phạm Minh Tâm',
    departmentId: 'dept-03',
    departmentName: 'Da liễu',
    specialty: 'Da liễu Nhi',
    title: 'Bác sĩ Chuyên khoa II',
    experience: 12,
    rating: 4.7,
    reviewCount: 650,
    fee: 400000,
    avatar: null,
    bio: 'Chuyên điều trị các bệnh da liễu thường gặp ở trẻ em như chàm, viêm da cơ địa.',
    availableSlots: generateSlots('doc-003')
  },
  {
    id: 'doc-004',
    fullName: 'PGS.TS. Nguyễn Thanh Hương',
    departmentId: 'dept-04',
    departmentName: 'Tim mạch',
    specialty: 'Tim mạch Nhi',
    title: 'Phó Giáo sư, Tiến sĩ',
    experience: 22,
    rating: 4.9,
    reviewCount: 1100,
    fee: 600000,
    avatar: null,
    bio: 'Chuyên gia tim mạch nhi hàng đầu, chuyên sâu về bệnh tim bẩm sinh.',
    availableSlots: generateSlots('doc-004')
  },
  {
    id: 'doc-005',
    fullName: 'TS.BS. Võ Thị Lan',
    departmentId: 'dept-05',
    departmentName: 'Hô hấp',
    specialty: 'Hô hấp Nhi',
    title: 'Tiến sĩ, Bác sĩ',
    experience: 14,
    rating: 4.8,
    reviewCount: 780,
    fee: 450000,
    avatar: null,
    bio: 'Chuyên khoa hô hấp nhi, điều trị hen suyễn và các bệnh phổi ở trẻ em.',
    availableSlots: generateSlots('doc-005')
  },
  {
    id: 'doc-006',
    fullName: 'BS.CK2. Đặng Văn Phúc',
    departmentId: 'dept-06',
    departmentName: 'Tiêu hóa',
    specialty: 'Tiêu hóa Nhi',
    title: 'Bác sĩ Chuyên khoa II',
    experience: 10,
    rating: 4.6,
    reviewCount: 520,
    fee: 400000,
    avatar: null,
    bio: 'Chuyên điều trị các vấn đề tiêu hóa, dinh dưỡng ở trẻ em.',
    availableSlots: generateSlots('doc-006')
  }
];

// ==================== PACKAGES ====================
const packages = [
  {
    id: 'pkg-robot',
    name: 'Gói Khám Cơ Bản',
    price: 200000,
    description: 'Khám nhi tiêu chuẩn với các dịch vụ bổ trợ.',
    duration: '1-2 giờ',
    ageRange: '0-15 tuổi',
    includedServices: ['Khám Nhi tổng quát', 'Tư vấn dinh dưỡng cơ bản'],
    departments: ['Nhi tổng quát'],
    preparationNotes: ['Mang theo sổ khám bệnh'],
    popular: false,
    isFixed: true
  },
  {
    id: 'pkg-sieunhan',
    name: 'Gói Khám Toàn Diện',
    price: 300000,
    description: 'Gói khám toàn diện, bao quát các vấn đề sức khỏe phổ biến.',
    duration: '2-3 giờ',
    ageRange: '0-15 tuổi',
    includedServices: ['Khám Nhi tổng quát', 'Xét nghiệm máu & nước tiểu cơ bản', 'Tư vấn dinh dưỡng'],
    departments: ['Nhi tổng quát', 'Xét nghiệm'],
    preparationNotes: ['Trẻ nhịn ăn 8 tiếng trước khi xét nghiệm'],
    popular: true,
    isFixed: true
  },
  {
    id: 'pkg-tenlua',
    name: 'Gói Khám Nhanh VIP',
    price: 500000,
    description: 'Khám nhanh ưu tiên, không phải chờ đợi lâu tại các khâu.',
    duration: '1 giờ',
    ageRange: '0-15 tuổi',
    includedServices: ['Khám Nhi chuyên gia', 'Ưu tiên lấy mẫu xét nghiệm', 'Bác sĩ giải thích chi tiết riêng'],
    departments: ['Nhi tổng quát', 'Xét nghiệm'],
    preparationNotes: ['Mang theo hồ sơ sức khỏe cũ'],
    popular: true,
    isFixed: true
  },
  {
    id: 'pkg-001',
    name: 'Gói Khám Sức Khỏe Tổng Quát Nhi',
    price: 1500000,
    description: 'Gói khám sức khỏe toàn diện cho trẻ em từ 1-15 tuổi, bao gồm xét nghiệm sơ bản và chuyên sâu.',
    duration: '2-3 giờ',
    ageRange: '1-15 tuổi',
    includedServices: [
      'Khám tổng quát bởi bác sĩ chuyên khoa Nhi',
      'Đo chiều cao, cân nặng, BMI',
      'Xét nghiệm công thức máu (CBC)',
      'Xét nghiệm nước tiểu',
      'Kiểm tra thị lực, thính lực'
    ],
    departments: ['Nhi tổng quát', 'Xét nghiệm', 'Mắt', 'Tai Mũi Họng'],
    preparationNotes: ['Trẻ nhịn ăn 8 tiếng trước khi xét nghiệm máu'],
    popular: false,
    isFixed: false
  },
  {
    id: 'pkg-002',
    name: 'Gói Khám Tim Mạch Nhi',
    price: 2500000,
    description: 'Gói khám chuyên sâu tim mạch cho trẻ em, phát hiện sớm các bệnh lý tim bẩm sinh.',
    duration: '3-4 giờ',
    ageRange: '0-15 tuổi',
    includedServices: [
      'Khám chuyên khoa Tim mạch Nhi',
      'Điện tâm đồ (ECG)',
      'Siêu âm tim (Echocardiography)'
    ],
    departments: ['Tim mạch', 'Xét nghiệm'],
    preparationNotes: ['Không cần nhịn ăn', 'Mang theo kết quả siêu âm cũ'],
    popular: false,
    isFixed: false
  },
  {
    id: 'pkg-003',
    name: 'Gói Khám Hô Hấp - Dị Ứng',
    price: 1800000,
    description: 'Khám chuyên sâu hô hấp, hen suyễn, dị ứng.',
    duration: '2-3 giờ',
    ageRange: '2-15 tuổi',
    includedServices: [
      'Khám chuyên khoa Hô hấp Nhi',
      'Đo chức năng hô hấp (Spirometry)',
      'Test dị ứng da (Skin Prick Test)'
    ],
    departments: ['Hô hấp', 'Xét nghiệm'],
    preparationNotes: ['Ngưng thuốc kháng histamine 5 ngày', 'Không bôi kem vùng cánh tay'],
    popular: false,
    isFixed: false
  }
];

// ==================== VACCINES ====================
const vaccines = [
  {
    id: 'vax-001',
    name: 'Hexaxim (6 trong 1)',
    fullName: 'Vắc xin phối hợp 6 trong 1',
    manufacturer: 'Sanofi Pasteur',
    preventsDiseases: ['Bạch hầu', 'Ho gà', 'Uốn ván', 'Bại liệt', 'Viêm gan B', 'Hib'],
    totalDoses: 4,
    doseSchedule: [
      { dose: 1, ageMonths: 2, label: 'Mũi 1 - 2 tháng tuổi' },
      { dose: 2, ageMonths: 3, label: 'Mũi 2 - 3 tháng tuổi' },
      { dose: 3, ageMonths: 4, label: 'Mũi 3 - 4 tháng tuổi' },
      { dose: 4, ageMonths: 18, label: 'Mũi nhắc - 18 tháng tuổi' }
    ],
    price: 875000,
    ageEligibility: { minMonths: 2, maxMonths: 24 },
    contraindications: ['Dị ứng nặng với mũi tiêm trước', 'Sốt cao > 38.5°C', 'Bệnh cấp tính nặng'],
    sideEffects: ['Sốt nhẹ', 'Đau/sưng tại chỗ tiêm', 'Quấy khóc'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-002',
    name: 'Rotateq',
    fullName: 'Vắc xin phòng Rotavirus',
    manufacturer: 'Merck',
    preventsDiseases: ['Tiêu chảy do Rotavirus'],
    totalDoses: 3,
    doseSchedule: [
      { dose: 1, ageMonths: 2, label: 'Liều 1 - 2 tháng tuổi' },
      { dose: 2, ageMonths: 3, label: 'Liều 2 - 3 tháng tuổi' },
      { dose: 3, ageMonths: 4, label: 'Liều 3 - 4 tháng tuổi' }
    ],
    price: 650000,
    ageEligibility: { minMonths: 2, maxMonths: 8 },
    contraindications: ['Dị ứng với thành phần vắc xin', 'Lồng ruột', 'Suy giảm miễn dịch nặng'],
    sideEffects: ['Tiêu chảy nhẹ', 'Nôn trớ', 'Quấy khóc'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-003',
    name: 'Prevenar 13',
    fullName: 'Vắc xin phòng Phế cầu khuẩn',
    manufacturer: 'Pfizer',
    preventsDiseases: ['Viêm phổi', 'Viêm màng não', 'Nhiễm trùng huyết do phế cầu'],
    totalDoses: 4,
    doseSchedule: [
      { dose: 1, ageMonths: 2, label: 'Mũi 1 - 2 tháng tuổi' },
      { dose: 2, ageMonths: 4, label: 'Mũi 2 - 4 tháng tuổi' },
      { dose: 3, ageMonths: 6, label: 'Mũi 3 - 6 tháng tuổi' },
      { dose: 4, ageMonths: 12, label: 'Mũi nhắc - 12 tháng tuổi' }
    ],
    price: 1150000,
    ageEligibility: { minMonths: 2, maxMonths: 60 },
    contraindications: ['Dị ứng nặng với liều trước', 'Sốt cao'],
    sideEffects: ['Sốt nhẹ', 'Đau/sưng chỗ tiêm', 'Biếng ăn tạm thời'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-004',
    name: 'MMR II',
    fullName: 'Vắc xin phòng Sởi - Quai bị - Rubella',
    manufacturer: 'Merck',
    preventsDiseases: ['Sởi', 'Quai bị', 'Rubella'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 12, label: 'Mũi 1 - 12 tháng tuổi' },
      { dose: 2, ageMonths: 48, label: 'Mũi 2 - 4 tuổi' }
    ],
    price: 350000,
    ageEligibility: { minMonths: 12, maxMonths: 144 },
    contraindications: ['Dị ứng nặng Neomycin/Gelatin', 'Suy giảm miễn dịch', 'Đang dùng corticoid liều cao', 'Mang thai'],
    sideEffects: ['Sốt nhẹ sau 7-12 ngày', 'Phát ban nhẹ', 'Đau khớp nhẹ'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-005',
    name: 'Varilrix',
    fullName: 'Vắc xin phòng Thủy đậu',
    manufacturer: 'GSK',
    preventsDiseases: ['Thủy đậu'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 12, label: 'Mũi 1 - 12 tháng tuổi' },
      { dose: 2, ageMonths: 48, label: 'Mũi 2 - 4 tuổi' }
    ],
    price: 850000,
    ageEligibility: { minMonths: 12, maxMonths: 144 },
    contraindications: ['Dị ứng Neomycin', 'Suy giảm miễn dịch', 'Đang dùng thuốc ức chế miễn dịch'],
    sideEffects: ['Đau/sưng chỗ tiêm', 'Sốt nhẹ', 'Phát ban dạng thủy đậu nhẹ'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-006',
    name: 'Vaxigrip Tetra',
    fullName: 'Vắc xin phòng Cúm mùa',
    manufacturer: 'Sanofi Pasteur',
    preventsDiseases: ['Cúm mùa (4 chủng)'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 6, label: 'Mũi 1 - từ 6 tháng tuổi' },
      { dose: 2, ageMonths: 7, label: 'Mũi 2 - cách mũi 1 ít nhất 1 tháng' }
    ],
    price: 380000,
    ageEligibility: { minMonths: 6, maxMonths: 180 },
    contraindications: ['Dị ứng nặng protein trứng', 'Dị ứng với mũi tiêm trước'],
    sideEffects: ['Đau chỗ tiêm', 'Sốt nhẹ', 'Mệt mỏi'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-007',
    name: 'Havax',
    fullName: 'Vắc xin phòng Viêm gan A',
    manufacturer: 'VABIOTECH',
    preventsDiseases: ['Viêm gan A'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 12, label: 'Mũi 1 - từ 12 tháng tuổi' },
      { dose: 2, ageMonths: 18, label: 'Mũi 2 - cách mũi 1 ít nhất 6 tháng' }
    ],
    price: 450000,
    ageEligibility: { minMonths: 12, maxMonths: 180 },
    contraindications: ['Dị ứng thành phần vắc xin', 'Sốt cao cấp tính'],
    sideEffects: ['Đau chỗ tiêm', 'Sốt nhẹ', 'Mệt mỏi nhẹ'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-008',
    name: 'Menactra',
    fullName: 'Vắc xin phòng Viêm màng não mô cầu ACWY',
    manufacturer: 'Sanofi Pasteur',
    preventsDiseases: ['Viêm màng não mô cầu nhóm A, C, W, Y'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 9, label: 'Mũi 1 - 9 tháng tuổi' },
      { dose: 2, ageMonths: 12, label: 'Mũi 2 - 12 tháng tuổi' }
    ],
    price: 1250000,
    ageEligibility: { minMonths: 9, maxMonths: 180 },
    contraindications: ['Dị ứng nặng với mũi trước', 'Hội chứng Guillain-Barré'],
    sideEffects: ['Đau/sưng chỗ tiêm', 'Sốt nhẹ', 'Đau đầu'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-009',
    name: 'Imojev',
    fullName: 'Vắc xin phòng Viêm não Nhật Bản',
    manufacturer: 'Sanofi Pasteur',
    preventsDiseases: ['Viêm não Nhật Bản'],
    totalDoses: 2,
    doseSchedule: [
      { dose: 1, ageMonths: 12, label: 'Mũi 1 - 12 tháng tuổi' },
      { dose: 2, ageMonths: 24, label: 'Mũi nhắc - 24 tháng tuổi' }
    ],
    price: 750000,
    ageEligibility: { minMonths: 12, maxMonths: 180 },
    contraindications: ['Dị ứng thành phần vắc xin', 'Suy giảm miễn dịch'],
    sideEffects: ['Sốt nhẹ', 'Đau/sưng chỗ tiêm', 'Phát ban nhẹ'],
    storageTemp: '2-8°C'
  },
  {
    id: 'vax-010',
    name: 'Boostrix',
    fullName: 'Vắc xin nhắc lại Bạch hầu - Ho gà - Uốn ván',
    manufacturer: 'GSK',
    preventsDiseases: ['Bạch hầu', 'Ho gà', 'Uốn ván'],
    totalDoses: 1,
    doseSchedule: [
      { dose: 1, ageMonths: 48, label: 'Mũi nhắc - từ 4 tuổi' }
    ],
    price: 550000,
    ageEligibility: { minMonths: 48, maxMonths: 180 },
    contraindications: ['Dị ứng nặng mũi tiêm trước', 'Bệnh não trong 7 ngày sau tiêm DTP trước đó'],
    sideEffects: ['Đau/sưng chỗ tiêm', 'Sốt nhẹ', 'Mệt mỏi'],
    storageTemp: '2-8°C'
  }
];

// ==================== APPOINTMENTS (sample) ====================
const appointments = [];

// ==================== VISITS (active tracking) ====================
const visits = [];

// ==================== QUEUE TICKETS ====================
const queueTickets = [];

// ==================== NOTIFICATIONS ====================
const notifications = [];

// ==================== HELPER: Generate time slots ====================
function generateSlots(doctorId) {
  const slots = [];
  const today = new Date();
  for (let d = 1; d <= 14; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() === 0) continue; // Skip Sunday
    const dateStr = date.toISOString().split('T')[0];
    const times = ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '14:00', '14:30', '15:00', '15:30', '16:00'];
    times.forEach(time => {
      // Randomly mark some as booked
      const available = Math.random() > 0.3;
      slots.push({ date: dateStr, time, available });
    });
  }
  return slots;
}

module.exports = {
  users,
  patients,
  departments,
  servicePoints,
  doctors,
  packages,
  vaccines,
  appointments,
  visits,
  queueTickets,
  notifications
};

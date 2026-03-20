import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import StepIndicator from '../../components/StepIndicator';
import { api, formatCurrency, calculateAge, getDayName } from '../../services/api';
import { 
  User, Stethoscope, Package, CalendarDays, Clock, 
  ChevronRight, AlertCircle, CheckCircle2, ChevronLeft, Building2,
  X, Info, List, ClipboardList
} from 'lucide-react';

const STEPS = ['Chọn bệnh nhi', 'Loại khám', 'Chọn BS/Gói', 'Chọn giờ', 'Lý do', 'Xác nhận', 'Hoàn tất'];

export default function ExamBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [packages, setPackages] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Form state
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [bookingType, setBookingType] = useState(null); // 'doctor' or 'package'
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showOtherPackages, setShowOtherPackages] = useState(false);
  const [detailPackage, setDetailPackage] = useState(null);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [slots, setSlots] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getPatients().then(r => setPatients(r.data || []));
    api.getDoctors().then(r => setDoctors(r.data || []));
    api.getPackages().then(r => setPackages(r.data || []));
    api.getDepartments().then(r => setDepartments(r.data || []));
  }, []);

  // Load slots when doctor and date change
  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      api.getDoctorSlots(selectedDoctor.id, selectedDate).then(r => setSlots(r.data || []));
    }
  }, [selectedDoctor, selectedDate]);

  // Generate dates for picker
  const getDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (d.getDay() === 0) continue;
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const canNext = () => {
    switch (step) {
      case 0: return !!selectedPatient;
      case 1: return !!bookingType;
      case 2: return bookingType === 'doctor' ? !!selectedDoctor : !!selectedPackage;
      case 3: return !!selectedDate && !!selectedTime;
      case 4: return true;
      default: return true;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const data = {
        patientId: selectedPatient.id,
        doctorId: selectedDoctor?.id || null,
        packageId: selectedPackage?.id || null,
        date: selectedDate,
        time: selectedTime,
        reason
      };
      const res = await api.createExamAppointment(data);
      setResult(res.data);
      setStep(6);
    } catch (e) {
      alert('Có lỗi xảy ra: ' + e.message);
    }
    setLoading(false);
  };

  const getFee = () => {
    if (selectedPackage) return selectedPackage.price;
    if (selectedDoctor) return selectedDoctor.fee;
    return 0;
  };

  const filteredDoctors = selectedDept
    ? doctors.filter(d => d.departmentId === selectedDept)
    : doctors;

  return (
    <div>
      <Header title="Đặt lịch khám bệnh" subtitle="Bệnh Viện Nhi Đồng" />
      <StepIndicator steps={STEPS} currentStep={step} />

      <div className="page-content">
        {/* Step 0: Select Patient */}
        {step === 0 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Chọn hồ sơ bệnh nhi</h3>
            {patients.map(p => (
              <div
                key={p.id}
                className={`patient-card ${selectedPatient?.id === p.id ? 'selected' : ''}`}
                onClick={() => setSelectedPatient(p)}
              >
                <div className="patient-avatar" style={{ background: '#E3F2FD', color: '#1976D2' }}>
                  <User size={24} />
                </div>
                <div className="patient-info">
                  <div className="patient-name">{p.fullName}</div>
                  <div className="patient-meta">{calculateAge(p.dob)} • {p.gender === 'male' ? 'Nam' : 'Nữ'} • {p.relationship}</div>
                </div>
                <div className="patient-check">{selectedPatient?.id === p.id ? <CheckCircle2 size={20} /> : ''}</div>
              </div>
            ))}
          </div>
        )}

        {/* Step 1: Booking Type */}
        {step === 1 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Chọn hình thức khám</h3>
            <div
              className={`card ${bookingType === 'doctor' ? '' : ''}`}
              onClick={() => { setBookingType('doctor'); setStep(2); }}
              style={{
                border: bookingType === 'doctor' ? '2px solid var(--primary)' : '2px solid var(--border)',
                background: bookingType === 'doctor' ? 'var(--primary-light)' : 'white',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="card-icon blue" style={{ color: '#1976D2' }}><Stethoscope size={24} /></div>
                <div>
                  <div className="font-bold">Khám theo Bác sĩ</div>
                  <div className="text-sm text-secondary">Chọn bác sĩ và chuyên khoa mong muốn</div>
                </div>
              </div>
            </div>
            <div
              className="card"
              onClick={() => { setBookingType('package'); setStep(2); setShowOtherPackages(false); }}
              style={{
                border: bookingType === 'package' ? '2px solid var(--primary)' : '2px solid var(--border)',
                background: bookingType === 'package' ? 'var(--primary-light)' : 'white',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="card-icon green" style={{ color: '#00796B', background: '#E0F2F1' }}><Package size={24} /></div>
                <div>
                  <div className="font-bold">Khám theo Gói</div>
                  <div className="text-sm text-secondary">Gói khám sức khỏe toàn diện với giá ưu đãi</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Browse & Select */}
        {step === 2 && bookingType === 'doctor' && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Chọn Bác sĩ</h3>
            <div className="form-group">
              <label className="form-label">Lọc theo chuyên khoa</label>
              <select className="form-input" value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
                <option value="">Tất cả chuyên khoa</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            {filteredDoctors.map(doc => (
              <div
                key={doc.id}
                className={`doctor-card ${selectedDoctor?.id === doc.id ? 'selected' : ''}`}
                onClick={() => { setSelectedDoctor(doc); setStep(3); }}
              >
                <div className="doctor-avatar" style={{ background: '#E3F2FD', color: '#1976D2' }}><Stethoscope size={20} /></div>
                <div className="doctor-info">
                  <div className="doctor-name">{doc.fullName}</div>
                  <div className="doctor-specialty">{doc.title} • {doc.specialty}</div>
                  <div className="doctor-meta-row" style={{ color: '#F57F17' }}>
                    <span className="doctor-rating">⭐ {doc.rating}</span>
                    <span style={{ color: 'var(--text-muted)' }}>({doc.reviewCount} đánh giá)</span>
                    <span style={{ color: 'var(--text-muted)' }}>{doc.experience} năm KN</span>
                  </div>
                  <div className="doctor-fee">{formatCurrency(doc.fee)}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && bookingType === 'package' && (
          <div>
            {showOtherPackages && (
              <button 
                className="btn btn-outline btn-sm" 
                style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }} 
                onClick={() => { setShowOtherPackages(false); setSelectedPackage(null); }}
              >
                <ChevronLeft size={16} /> Quay lại danh sách gói
              </button>
            )}
            <h3 style={{ marginBottom: 12 }}>{showOtherPackages ? 'Gói khám chuyên sâu (Các gói khác)' : 'Chọn Gói khám'}</h3>
            
            {/* Fixed Packages */}
            {!showOtherPackages && packages.filter(p => p.isFixed).map(pkg => (
              <div
                key={pkg.id}
                className={`package-card ${selectedPackage?.id === pkg.id ? 'selected' : ''}`}
              >
                <div onClick={() => { setSelectedPackage(pkg); setStep(3); }} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div className="package-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Package size={18} style={{ color: 'var(--primary)' }} /> {pkg.name}
                      {pkg.popular && <span className="package-badge" style={{ marginLeft: 8 }}>Phổ biến</span>}
                    </div>
                  </div>
                  <div className="package-desc">{pkg.description}</div>
                  <div className="text-xs text-muted mb-8" style={{ display: 'flex', gap: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {pkg.duration}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={12} /> {pkg.ageRange}</span>
                  </div>
                  <ul className="package-services">
                    {pkg.includedServices.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                  <div className="package-price" style={{ marginTop: 8 }}>{formatCurrency(pkg.price)}</div>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, width: '100%', justifyContent: 'center' }}
                  onClick={(e) => { e.stopPropagation(); setDetailPackage(pkg); }}
                >
                  <Info size={14} /> Xem chi tiết gói
                </button>
              </div>
            ))}

            {/* "Các gói khác" Option */}
            {!showOtherPackages && (
              <div 
                className="package-card" 
                onClick={() => setShowOtherPackages(true)}
                style={{ border: '1px dashed var(--border)', background: '#FAFAFA', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="font-bold" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                    <Package size={20} /> Các gói khác
                  </div>
                  <ChevronRight size={20} color="var(--text-muted)" />
                </div>
                <div className="text-sm text-secondary mt-4">Lựa chọn các gói khám chuyên sâu hô hấp, tim mạch, tổng quát...</div>
              </div>
            )}

            {/* Other Packages (Specialty) */}
            {showOtherPackages && packages.filter(p => !p.isFixed).map(pkg => (
              <div
                key={pkg.id}
                className={`package-card ${selectedPackage?.id === pkg.id ? 'selected' : ''}`}
              >
                <div onClick={() => setSelectedPackage(pkg)} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div className="package-name">
                      {pkg.name}
                    </div>
                  </div>
                  <div className="package-desc">{pkg.description}</div>
                  <div className="text-xs text-muted mb-8" style={{ display: 'flex', gap: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {pkg.duration}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={12} /> {pkg.ageRange}</span>
                  </div>
                  <ul className="package-services">
                    {pkg.includedServices.slice(0, 4).map((s, i) => <li key={i}>{s}</li>)}
                    {pkg.includedServices.length > 4 && <li style={{ color: 'var(--primary)' }}>+{pkg.includedServices.length - 4} dịch vụ khác</li>}
                  </ul>
                  {pkg.preparationNotes && pkg.preparationNotes.length > 0 && (
                    <div style={{ background: '#FFF8E1', padding: '8px 10px', borderRadius: 8, fontSize: '0.75rem', color: '#F57F17', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <AlertCircle size={14} /> {pkg.preparationNotes[0]}
                    </div>
                  )}
                  <div className="package-price">{formatCurrency(pkg.price)}</div>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, width: '100%', justifyContent: 'center' }}
                  onClick={(e) => { e.stopPropagation(); setDetailPackage(pkg); }}
                >
                  <Info size={14} /> Xem chi tiết gói
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Package Detail Modal */}
        {detailPackage && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', zIndex: 1000,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center'
          }} onClick={() => setDetailPackage(null)}>
            <div style={{
              background: 'white', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 480,
              maxHeight: '85vh', overflow: 'auto', padding: '20px 16px 24px',
              animation: 'slideUp 0.3s ease'
            }} onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Chi tiết gói khám</h3>
                <button onClick={() => setDetailPackage(null)} style={{ background: '#F5F5F5', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>

              {/* Package Name & Price */}
              <div style={{ background: 'var(--primary-light, #E3F2FD)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Package size={20} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{detailPackage.name}</span>
                  {detailPackage.popular && <span className="package-badge">Phổ biến</span>}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{detailPackage.description}</div>
                <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {detailPackage.duration}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={13} /> {detailPackage.ageRange}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)', marginTop: 8 }}>{formatCurrency(detailPackage.price)}</div>
              </div>

              {/* Included Services */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <List size={16} style={{ color: 'var(--primary)' }} /> Dịch vụ bao gồm
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {detailPackage.includedServices.map((s, i) => (
                    <li key={i} style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', background: i % 2 === 0 ? '#FAFAFA' : 'white', borderRadius: 6 }}>
                      <CheckCircle2 size={14} style={{ color: '#4CAF50', flexShrink: 0 }} /> {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Departments */}
              {detailPackage.departments && detailPackage.departments.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={16} style={{ color: 'var(--primary)' }} /> Khoa khám liên quan
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {detailPackage.departments.map((dept, i) => (
                      <span key={i} style={{ background: '#E8F5E9', color: '#2E7D32', padding: '4px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 500 }}>{dept}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Preparation Notes */}
              {detailPackage.preparationNotes && detailPackage.preparationNotes.length > 0 && (
                <div style={{ background: '#FFF8E1', borderRadius: 10, padding: 12, marginBottom: 16 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#F57F17', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ClipboardList size={15} /> Lưu ý trước khi khám
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: '#795548' }}>
                    {detailPackage.preparationNotes.map((note, i) => (
                      <li key={i} style={{ padding: '2px 0' }}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Select Button */}
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={() => { setSelectedPackage(detailPackage); setDetailPackage(null); setStep(3); }}
              >
                Chọn gói này
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Choose Timeslot */}
        {step === 3 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Chọn ngày và giờ</h3>
            <label className="form-label">Chọn ngày</label>
            <div className="date-picker-scroll">
              {getDates().map(date => (
                <div
                  key={date}
                  className={`date-chip ${selectedDate === date ? 'active' : ''}`}
                  onClick={() => { setSelectedDate(date); setSelectedTime(''); }}
                >
                  <div className="date-chip-day">{getDayName(date)}</div>
                  <div className="date-chip-num">{new Date(date).getDate()}</div>
                </div>
              ))}
            </div>

            {selectedDate && (
              <>
                <label className="form-label" style={{ marginTop: 12 }}>Chọn giờ</label>
                <div className="time-grid">
                  {(bookingType === 'doctor' && selectedDoctor
                    ? (slots.length > 0 ? slots : [
                        { time: '07:30', available: true }, { time: '08:00', available: true },
                        { time: '08:30', available: false }, { time: '09:00', available: true },
                        { time: '09:30', available: true }, { time: '10:00', available: false },
                        { time: '10:30', available: true }, { time: '14:00', available: true },
                        { time: '14:30', available: true }, { time: '15:00', available: false },
                        { time: '15:30', available: true }, { time: '16:00', available: true }
                      ])
                    : [
                        { time: '07:30', available: true }, { time: '08:00', available: true },
                        { time: '08:30', available: true }, { time: '09:00', available: true },
                        { time: '09:30', available: true }, { time: '10:00', available: true },
                        { time: '10:30', available: true }, { time: '14:00', available: true },
                        { time: '14:30', available: true }, { time: '15:00', available: true },
                        { time: '15:30', available: true }, { time: '16:00', available: true }
                      ]
                  ).map(slot => (
                    <button
                      key={slot.time}
                      className={`time-slot ${selectedTime === slot.time ? 'active' : ''} ${!slot.available ? 'disabled' : ''}`}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.time)}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 4: Reason */}
        {step === 4 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Lý do khám</h3>
            <div className="form-group">
              <label className="form-label">Mô tả triệu chứng (không bắt buộc)</label>
              <textarea
                className="form-input"
                placeholder="Ví dụ: Bé bị sốt, ho, sổ mũi 3 ngày..."
                value={reason}
                onChange={e => setReason(e.target.value)}
                rows={4}
              />
            </div>
            <div className="screening-alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <AlertCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="screening-title" style={{ marginBottom: 4 }}>Gợi ý</div>
                <ul className="screening-list" style={{ marginLeft: 16 }}>
                  <li>Mô tả chi tiết triệu chứng giúp bác sĩ chuẩn bị tốt hơn</li>
                  <li>Ghi rõ thời gian bắt đầu triệu chứng</li>
                  <li>Lưu ý các thuốc đang sử dụng</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Confirmation */}
        {step === 5 && (
          <div>
            <h3 style={{ marginBottom: 16 }}>Xác nhận đặt lịch</h3>
            <div className="card">
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} /> Bệnh nhi</div>
                <div className="confirm-value">{selectedPatient?.fullName}</div>
              </div>
              <div className="confirm-divider" />
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> Bệnh viện</div>
                <div className="confirm-value">Bệnh Viện Nhi Đồng Thành Phố</div>
              </div>
              <div className="confirm-divider" />
              {selectedDoctor && (
                <>
                  <div className="confirm-section">
                    <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Stethoscope size={14} /> Bác sĩ</div>
                    <div className="confirm-value">{selectedDoctor.fullName}</div>
                    <div className="text-sm text-muted">{selectedDoctor.specialty}</div>
                  </div>
                  <div className="confirm-divider" />
                </>
              )}
              {selectedPackage && (
                <>
                  <div className="confirm-section">
                    <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Package size={14} /> Gói khám</div>
                    <div className="confirm-value">{selectedPackage.name}</div>
                  </div>
                  <div className="confirm-divider" />
                </>
              )}
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><CalendarDays size={14} /> Thời gian</div>
                <div className="confirm-value">{selectedDate} — {selectedTime}</div>
              </div>
              {reason && (
                <>
                  <div className="confirm-divider" />
                  <div className="confirm-section">
                    <div className="confirm-label">Lý do khám</div>
                    <div className="confirm-value" style={{ fontWeight: 400, fontSize: '0.9rem' }}>{reason}</div>
                  </div>
                </>
              )}
              <div className="confirm-divider" />
              <div className="confirm-total">
                <span className="confirm-total-label">Tổng phí</span>
                <span className="confirm-total-value">{formatCurrency(getFee())}</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Success */}
        {step === 6 && result && (
          <div className="success-container">
            <div className="success-icon" style={{ background: '#E8F5E9', color: '#4CAF50', width: 64, height: 64, margin: '0 auto 16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={32} />
            </div>
            <div className="success-title">Đặt lịch thành công!</div>
            <div className="success-message">
              Lịch khám cho bé {selectedPatient?.fullName} đã được tạo thành công.
            </div>
            <div className="success-code">
              <div className="success-code-label">Mã đặt lịch</div>
              <div className="success-code-value">{result.bookingCode}</div>
            </div>
            <div className="card" style={{ textAlign: 'left' }}>
              <div className="text-sm text-muted mb-8" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} /> Hướng dẫn
              </div>
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#4CAF50', marginTop: 2, flexShrink: 0 }} /> Đến bệnh viện trước 15 phút
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#4CAF50', marginTop: 2, flexShrink: 0 }} /> Mang theo sổ khám bệnh & BHYT
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#4CAF50', marginTop: 2, flexShrink: 0 }} /> Xuất trình mã đặt lịch để check-in
                </li>
              </ul>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn btn-outline btn-full" onClick={() => navigate('/history')}>
                Xem lịch hẹn
              </button>
              <button className="btn btn-primary btn-full" onClick={() => navigate('/')}>
                Về trang chủ
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 6 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
            {step > 0 && (
              <button className="btn btn-secondary btn-full" onClick={() => {
                if (step === 2 && showOtherPackages) setShowOtherPackages(false);
                else setStep(step - 1);
              }}>
                ← Quay lại
              </button>
            )}
            {(step < 5) && (
              <button
                className="btn btn-primary btn-full"
                disabled={!canNext()}
                onClick={() => setStep(step + 1)}
              >
                Tiếp tục →
              </button>
            )}
            {step === 5 && (
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? 'Đang xử lý...' : 'Xác nhận đặt lịch'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

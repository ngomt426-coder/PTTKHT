import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import StepIndicator from '../../components/StepIndicator';
import { api, formatCurrency, calculateAge, getDayName } from '../../services/api';
import { 
  User, CalendarDays, Clock, MapPin, 
  AlertCircle, CheckCircle2, Syringe, Info, ChevronLeft 
} from 'lucide-react';

const STEPS = ['Chọn bệnh nhi', 'Chọn vắc xin', 'Chọn ngày', 'Sàng lọc', 'Xác nhận', 'Hoàn tất'];

export default function VaxBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [patients, setPatients] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [eligibility, setEligibility] = useState([]);

  // Form
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedVaccines, setSelectedVaccines] = useState([]); // [{vaccineId, vaccineName, doseNumber, price}]
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [screeningAccepted, setScreeningAccepted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [conflictError, setConflictError] = useState(null);

  useEffect(() => {
    api.getPatients().then(r => setPatients(r.data || []));
    api.getVaccines().then(r => setVaccines(r.data || []));
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      setEligibility([]);
      api.getVaccineEligibility(selectedPatient.id)
        .then(r => setEligibility(r.data || []))
        .catch(() => {});
    }
  }, [selectedPatient]);

  const toggleVaccine = (vaccine, nextDoseNumber = 1) => {
    const exists = selectedVaccines.find(v => v.vaccineId === vaccine.id);
    if (exists) {
      setSelectedVaccines(prev => prev.filter(v => v.vaccineId !== vaccine.id));
      setConflictError(null);
    } else {
      setSelectedVaccines(prev => [...prev, {
        vaccineId: vaccine.id,
        vaccineName: vaccine.name,
        doseNumber: nextDoseNumber,
        price: vaccine.price
      }]);
      setConflictError(null);
    }
  };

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

  const totalCost = selectedVaccines.reduce((sum, v) => sum + v.price, 0);

  const canNext = () => {
    switch (step) {
      case 0: return !!selectedPatient;
      case 1: return selectedVaccines.length > 0;
      case 2: return !!selectedDate && !!selectedTime;
      case 3: return screeningAccepted;
      default: return true;
    }
  };

  const handleNextStep = async () => {
    if (step === 1) {
      // Validation Step: Check for vaccine conflicts
      setLoading(true);
      try {
        const vaccineIds = selectedVaccines.map(v => v.vaccineId);
        const res = await api.validateVaccines(selectedPatient.id, vaccineIds);
        if (!res.isValid) {
          setConflictError(res.conflicts[0].reason);
          setLoading(false);
          return; // block advancing
        }
      } catch (err) {
        console.error("Validation failed", err);
      }
      setLoading(false);
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await api.createVaxAppointment({
        patientId: selectedPatient.id,
        date: selectedDate,
        time: selectedTime,
        vaccineItems: selectedVaccines
      });
      setResult(res.data);
      setStep(5);
    } catch (e) {
      alert('Có lỗi xảy ra: ' + e.message);
    }
    setLoading(false);
  };

  const timeSlots = [
    { time: '07:30', available: true }, { time: '08:00', available: true },
    { time: '08:30', available: true }, { time: '09:00', available: true },
    { time: '09:30', available: true }, { time: '10:00', available: true },
    { time: '10:30', available: true }, { time: '14:00', available: true },
    { time: '14:30', available: true }, { time: '15:00', available: true }
  ];

  return (
    <div>
      <Header title="Đặt lịch tiêm chủng" subtitle="Bệnh Viện Nhi Đồng" />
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
                <div className="patient-avatar" style={{ background: '#E0F2F1', color: '#00796B' }}>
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

        {/* Step 1: Select Vaccines & Eligibility */}
        {step === 1 && (
          <div>
            <h3 style={{ marginBottom: 4 }}>Chọn vắc xin cho bé</h3>
            <p className="text-sm text-muted mb-16">Tuổi hệ thống ghi nhận: {calculateAge(selectedPatient?.dob)}</p>

            {conflictError && (
              <div className="screening-alert" style={{ background: '#FFEBEE', borderColor: '#EF5350', color: '#B71C1C', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <AlertCircle size={18} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div className="font-bold" style={{ marginBottom: 4 }}>Phát hiện tương tác vắc xin</div>
                    <div className="text-sm">{conflictError}</div>
                    <div className="text-xs mt-4" style={{ opacity: 0.8 }}>Vui lòng bỏ chọn bớt vắc xin để tiếp tục.</div>
                  </div>
                </div>
              </div>
            )}

            {eligibility.length === 0 ? (
              <div className="loading-container">
                <div className="loading-spinner" />
                <div className="loading-text">Đang tải biểu đồ tiêm chủng...</div>
              </div>
            ) : (
              <>
                <div className="section-header" style={{ marginTop: 8 }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Syringe size={16} /> Khuyến nghị (Đến lịch / Quá hạn)</h4>
                </div>
                
                {/* Render recommended vaccines */}
                {eligibility.filter(e => e.status === 'DUE' || e.status === 'OVERDUE').map(e => {
                  const isSelected = selectedVaccines.find(sv => sv.vaccineId === e.vaccine.id);
                  return (
                    <div
                      key={e.vaccine.id}
                      className={`vaccine-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleVaccine(e.vaccine, e.nextDoseNumber)}
                      style={{ borderLeft: e.status === 'OVERDUE' ? '3px solid #EF5350' : isSelected ? '2px solid var(--primary)' : '1px solid var(--border)' }}
                    >
                      <div style={{ width: 24, height: 24, borderRadius: '50%', border: isSelected ? 'none' : '2px solid var(--border)', background: isSelected ? 'var(--secondary)' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                        {isSelected && <CheckCircle2 size={16} />}
                      </div>
                      <div className="vaccine-item-info">
                        <div className="vaccine-item-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {e.vaccine.name} 
                          {e.status === 'OVERDUE' && <span className="badge badge-overdue" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Quá hạn</span>}
                        </div>
                        <div className="vaccine-item-detail">{e.vaccine.preventsDiseases.join(', ')}</div>
                        <div className="vaccine-item-detail" style={{ display: 'flex', gap: 12 }}>
                          <span>Mũi {e.nextDoseNumber}/{e.vaccine.totalDoses}</span>
                          <span>{e.vaccine.manufacturer}</span>
                        </div>
                      </div>
                      <div className="vaccine-item-price">{formatCurrency(e.vaccine.price)}</div>
                    </div>
                  );
                })}

                <div className="section-header" style={{ marginTop: 24 }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Info size={16} /> Các vắc xin khác</h4>
                </div>

                {eligibility.filter(e => e.status === 'NOT_ELIGIBLE').map(e => {
                  const isSelected = selectedVaccines.find(sv => sv.vaccineId === e.vaccine.id);
                  return (
                    <div
                      key={e.vaccine.id}
                      className={`vaccine-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleVaccine(e.vaccine, 1)}
                    >
                      <div style={{ width: 24, height: 24, borderRadius: '50%', border: isSelected ? 'none' : '2px solid var(--border)', background: isSelected ? 'var(--secondary)' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                        {isSelected && <CheckCircle2 size={16} />}
                      </div>
                      <div className="vaccine-item-info">
                        <div className="vaccine-item-name">{e.vaccine.name}</div>
                        <div className="vaccine-item-detail">{e.vaccine.preventsDiseases.join(', ')}</div>
                      </div>
                      <div className="vaccine-item-price">{formatCurrency(e.vaccine.price)}</div>
                    </div>
                  );
                })}

                {selectedVaccines.length > 0 && (
                  <div className="card" style={{ background: 'var(--primary-light)', marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div className="text-sm font-semibold">{selectedVaccines.length} vắc xin đã chọn</div>
                      </div>
                      <div className="font-bold" style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>
                        {formatCurrency(totalCost)}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Chọn ngày và giờ tiêm</h3>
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
                  {timeSlots.map(slot => (
                    <button
                      key={slot.time}
                      className={`time-slot ${selectedTime === slot.time ? 'active' : ''}`}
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

        {/* Step 3: Screening */}
        {step === 3 && (
          <div>
            <h3 style={{ marginBottom: 12 }}>Sàng lọc trước tiêm</h3>

            <div className="screening-alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <AlertCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="screening-title" style={{ marginBottom: 4 }}>Lưu ý trước khi tiêm</div>
                <ul className="screening-list" style={{ marginLeft: 16 }}>
                  <li>Trẻ không sốt (nhiệt độ dưới 38°C)</li>
                  <li>Trẻ không đang mắc bệnh cấp tính</li>
                  <li>Không dị ứng nặng với mũi tiêm trước</li>
                  <li>Trẻ đã ăn/bú đầy đủ trước khi đến</li>
                </ul>
              </div>
            </div>

            <div className="card">
              <h4 style={{ marginBottom: 8 }}>Chống chỉ định các vắc xin đã chọn</h4>
              {selectedVaccines.map(sv => {
                const vaxInfo = vaccines.find(v => v.id === sv.vaccineId);
                return (
                  <div key={sv.vaccineId} style={{ marginBottom: 12 }}>
                    <div className="font-semibold text-sm" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6 }}><Syringe size={14} /> {sv.vaccineName}</div>
                    {vaxInfo?.contraindications.map((c, i) => (
                      <div key={i} className="text-xs text-secondary" style={{ padding: '2px 0 2px 20px' }}>• {c}</div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className="card" style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }} onClick={() => setScreeningAccepted(!screeningAccepted)}>
                <div style={{
                  width: 22, height: 22, borderRadius: 6, border: screeningAccepted ? 'none' : '2px solid var(--border)',
                  background: screeningAccepted ? 'var(--success)' : 'white', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: 'white', flexShrink: 0, marginTop: 2
                }}>
                  {screeningAccepted && <CheckCircle2 size={16} />}
                </div>
                <div className="text-sm">
                  Tôi xác nhận đã đọc và hiểu các thông tin sàng lọc trên. Trẻ hiện tại <strong>không có</strong> các triệu chứng chống chỉ định.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && (
          <div>
            <h3 style={{ marginBottom: 16 }}>Xác nhận đặt lịch tiêm chủng</h3>
            <div className="card">
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} /> Bệnh nhi</div>
                <div className="confirm-value">{selectedPatient?.fullName}</div>
                <div className="text-sm text-muted">{calculateAge(selectedPatient?.dob)}</div>
              </div>
              <div className="confirm-divider" />
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Syringe size={14} /> Vắc xin ({selectedVaccines.length})</div>
                {selectedVaccines.map(sv => (
                  <div key={sv.vaccineId} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                    <span className="text-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>• {sv.vaccineName} <span className="text-muted">(Mũi {sv.doseNumber})</span></span>
                    <span className="text-sm font-semibold">{formatCurrency(sv.price)}</span>
                  </div>
                ))}
              </div>
              <div className="confirm-divider" />
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><CalendarDays size={14} /> Thời gian</div>
                <div className="confirm-value">{selectedDate} — {selectedTime}</div>
              </div>
              <div className="confirm-divider" />
              <div className="confirm-section">
                <div className="confirm-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> Địa điểm</div>
                <div className="confirm-value">Bệnh Viện Nhi Đồng Thành Phố</div>
                <div className="text-sm text-muted">Phòng tiêm chủng — Tầng 3</div>
              </div>
              <div className="confirm-divider" />
              <div className="confirm-total">
                <span className="confirm-total-label">Tổng chi phí</span>
                <span className="confirm-total-value">{formatCurrency(totalCost)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Success */}
        {step === 5 && result && (
          <div className="success-container">
            <div className="success-icon" style={{ background: '#E0F2F1', color: '#00796B', width: 64, height: 64, margin: '0 auto 16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={32} />
            </div>
            <div className="success-title">Đặt lịch tiêm chủng thành công!</div>
            <div className="success-message">
              Lịch tiêm chủng cho bé {selectedPatient?.fullName} đã được tạo.
            </div>
            <div className="success-code">
              <div className="success-code-label">Mã đặt lịch</div>
              <div className="success-code-value">{result.bookingCode}</div>
            </div>
            <div className="card" style={{ textAlign: 'left' }}>
              <div className="text-sm text-muted mb-8" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} /> Hướng dẫn trước khi tiêm
              </div>
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Đến trước giờ hẹn 15 phút
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Cho bé ăn/bú no trước khi đến
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Mang theo sổ tiêm chủng
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Theo dõi bé 30 phút sau tiêm tại bệnh viện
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

        {/* Navigation */}
        {step < 5 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
            {step > 0 && (
              <button className="btn btn-secondary btn-full" onClick={() => setStep(step - 1)}>
                ← Quay lại
              </button>
            )}
            {step < 4 && (
              <button
                className="btn btn-primary btn-full"
                disabled={!canNext() || loading}
                onClick={handleNextStep}
              >
                {loading ? 'Đang xử lý...' : 'Tiếp tục →'}
              </button>
            )}
            {step === 4 && (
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

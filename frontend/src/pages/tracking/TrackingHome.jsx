import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import { api } from '../../services/api';

export default function TrackingHome() {
  const [visits, setVisits] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('ALL');
  const navigate = useNavigate();

  const loadData = () => {
    api.getVisits().then(r => setVisits(r.data || [])).catch(() => {});
    api.getAppointments().then(r => setAppointments(r.data || [])).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckIn = async (e, aptId) => {
    e.stopPropagation();
    try {
      await api.checkIn(aptId);
      loadData();
    } catch (err) {
      alert('Lỗi check-in: ' + err.message);
    }
  };

  const filtered = (tab === 'ALL' ? visits : visits.filter(v => v.type === tab))
    .filter(v => v.status !== 'COMPLETED');

  const stageLabels = {
    CHECKED_IN: 'Đã tiếp nhận',
    IN_PAYMENT: 'Đang thanh toán',
    IN_CONSULTATION: 'Đang khám',
    IN_LAB: 'Xét nghiệm',
    IN_PHARMACY: 'Lấy thuốc',
    IN_EXAMINATION: 'Khám sàng lọc',
    IN_VACCINATION: 'Đang tiêm',
    IN_OBSERVATION: 'Theo dõi sau tiêm',
    COMPLETED: 'Hoàn tất',
    RE_CONSULTATION: 'Tái khám'
  };

  return (
    <div>
      <Header title="Theo dõi lượt khám" showBack={true} />
      <div className="page-content">
        <div className="tabs">
          <button className={`tab ${tab === 'ALL' ? 'active' : ''}`} onClick={() => setTab('ALL')}>Tất cả</button>
          <button className={`tab ${tab === 'EXAMINATION' ? 'active' : ''}`} onClick={() => setTab('EXAMINATION')}>Khám bệnh</button>
          <button className={`tab ${tab === 'VACCINATION' ? 'active' : ''}`} onClick={() => setTab('VACCINATION')}>Tiêm chủng</button>
        </div>

        {/* Lịch hẹn chờ Check-in */}
        {appointments.filter(a => a.status === 'CONFIRMED' && (tab === 'ALL' || a.type === tab)).length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div className="section-title" style={{ fontSize: '1rem', marginBottom: 12 }}>Chưa Check-in</div>
            {appointments.filter(a => a.status === 'CONFIRMED' && (tab === 'ALL' || a.type === tab)).map(apt => (
              <div key={apt.id} className="card" style={{ background: '#FFF8E1', borderColor: '#FFE082' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="card-icon" style={{ background: '#FFECB3', color: '#FF8F00' }}>
                      {apt.type === 'VACCINATION' ? '💉' : '🩺'}
                    </div>
                    <div>
                      <div className="font-semibold">{apt.patientName}</div>
                      <div className="text-xs text-muted">{apt.date} • {apt.time}</div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '6px 14px', fontSize: '0.85rem', borderRadius: 16 }}
                    onClick={(e) => handleCheckIn(e, apt.id)}
                  >
                    Check-in
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lượt khám đang hoạt động */}
        <div className="section-title" style={{ fontSize: '1rem', marginBottom: 12 }}>Đang Hoạt Động</div>
        
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <div className="empty-icon" style={{ fontSize: '2rem', marginBottom: 8 }}>📍</div>
            <div className="font-bold">Không có tiến trình nào</div>
            <div className="text-sm text-muted">Vui lòng Check-in lịch hẹn để bắt đầu theo dõi</div>
          </div>
        ) : (
          filtered.map(visit => (
            <div
              key={visit.id}
              className="card"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/tracking/${visit.type === 'VACCINATION' ? 'vax' : 'exam'}/${visit.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <div className="card-icon blue">
                  {visit.type === 'VACCINATION' ? '💉' : '🩺'}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="font-semibold">{visit.patientName}</div>
                  <div className="text-xs text-muted">{visit.visitCode} • {visit.departmentName}</div>
                </div>
                <span className="badge badge-active">{stageLabels[visit.status] || visit.status}</span>
              </div>

              {/* Mini progress */}
              <div style={{ display: 'flex', gap: 3, marginTop: 4 }}>
                {visit.stages.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      background: i < visit.currentStageIndex ? 'var(--success)'
                        : i === visit.currentStageIndex ? 'var(--primary)' : 'var(--border)'
                    }}
                  />
                ))}
              </div>

              {/* Queue info */}
              {visit.queueTickets && visit.queueTickets.filter(t => t.status !== 'DONE').length > 0 && (
                <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--primary-light)', borderRadius: 8, fontSize: '0.8rem' }}>
                  {visit.queueTickets.filter(t => t.status !== 'DONE').map(t => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>📍 {t.servicePointName} — Tầng {t.floor}</span>
                      <span className={`badge badge-${t.status.toLowerCase()}`}>
                        {t.status === 'WAITING' ? `STT: ${t.queueNumber}` : `Đã gọi #${t.queueNumber}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

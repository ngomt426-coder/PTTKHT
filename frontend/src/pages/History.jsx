import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { api, formatCurrency, formatDate } from '../services/api';

export default function History() {
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    api.getAppointments().then(r => setAppointments(r.data || [])).catch(() => {});
  }, []);

  const filtered = tab === 'ALL' ? appointments : appointments.filter(a => a.type === tab);

  const statusLabels = {
    CONFIRMED: 'Đã xác nhận',
    CHECKED_IN: 'Đã tiếp nhận',
    COMPLETED: 'Hoàn tất',
    CANCELLED: 'Đã hủy'
  };

  const statusBadge = {
    CONFIRMED: 'badge-confirmed',
    CHECKED_IN: 'badge-active',
    COMPLETED: 'badge-done',
    CANCELLED: 'badge-cancelled'
  };

  return (
    <div>
      <Header title="Lịch sử đặt lịch" />
      <div className="page-content">
        <div className="tabs">
          <button className={`tab ${tab === 'ALL' ? 'active' : ''}`} onClick={() => setTab('ALL')}>Tất cả</button>
          <button className={`tab ${tab === 'EXAMINATION' ? 'active' : ''}`} onClick={() => setTab('EXAMINATION')}>Khám bệnh</button>
          <button className={`tab ${tab === 'VACCINATION' ? 'active' : ''}`} onClick={() => setTab('VACCINATION')}>Tiêm chủng</button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">Chưa có lịch hẹn</div>
            <div className="empty-text">Đặt lịch khám hoặc tiêm chủng để bắt đầu</div>
          </div>
        ) : (
          filtered.map(apt => (
            <div key={apt.id} className="card" style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '1.2rem' }}>{apt.type === 'VACCINATION' ? '💉' : '🩺'}</span>
                  <div>
                    <div className="font-semibold" style={{ fontSize: '0.9rem' }}>
                      {apt.type === 'VACCINATION' ? 'Tiêm chủng' : (apt.packageName || 'Khám bệnh')}
                    </div>
                    <div className="text-xs text-muted">{apt.bookingCode}</div>
                  </div>
                </div>
                {apt.status === 'CONFIRMED' ? (
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '4px 12px', fontSize: '0.8rem', borderRadius: 12 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      api.checkIn(apt.id).then(() => {
                        api.getAppointments().then(r => setAppointments(r.data || [])).catch(() => {});
                        navigate('/tracking');
                      }).catch(err => alert('Lỗi check-in: ' + err.message));
                    }}
                  >
                    Check-in
                  </button>
                ) : (
                  <span className={`badge ${statusBadge[apt.status] || 'badge-pending'}`}>
                    {statusLabels[apt.status] || apt.status}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                <div>👶 {apt.patientName}</div>
                <div>📅 {apt.date} — ⏰ {apt.time}</div>
                {apt.doctorName && <div>👨‍⚕️ {apt.doctorName}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <span className="font-semibold" style={{ color: 'var(--primary)' }}>{formatCurrency(apt.fee)}</span>
                  <span className={`text-xs ${apt.paymentStatus === 'PAID' ? 'text-success' : 'text-warning'}`}>
                    {apt.paymentStatus === 'PAID' ? '✅ Đã thanh toán' : '⏳ Chưa thanh toán'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

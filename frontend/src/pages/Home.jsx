import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Building2, Bell, Stethoscope, Syringe, MapPin, 
  ClipboardList, Calendar, CheckCircle2, HandHeart 
} from 'lucide-react';

export default function Home() {
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.getAppointments().then(r => setAppointments(r.data || [])).catch(() => {});
    api.getNotifications().then(r => setNotifications(r.data || [])).catch(() => {});
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;
  const upcoming = appointments.filter(a => a.status === 'CONFIRMED').slice(0, 2);

  return (
    <div>
      {/* Home Header */}
      <div className="home-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="home-greeting">Xin chào <HandHeart size={16} className="inline ml-1" /></div>
            <div className="home-name">Nguyễn Văn An</div>
            <div className="home-hospital">
              <Building2 size={16} />
              <span style={{ marginLeft: 6 }}>Bệnh Viện Nhi Đồng Thành Phố</span>
            </div>
          </div>
          <button 
            className="header-action" 
            onClick={() => navigate('/notifications')}
            style={{ position: 'relative' }}
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="nav-badge" style={{ top: -2, right: -2 }}>{unreadCount}</span>}
          </button>
        </div>
      </div>

      <div className="page-content no-pad-top" style={{ marginTop: -8 }}>
        {/* Quick Actions */}
        <div className="quick-actions">
          <Link to="/book-exam" className="quick-action">
            <div className="quick-action-icon" style={{ background: '#E3F2FD', color: '#1976D2' }}>
              <Stethoscope size={24} />
            </div>
            <span className="quick-action-label">Đặt Lịch Khám Bệnh</span>
          </Link>
          <Link to="/book-vax" className="quick-action">
            <div className="quick-action-icon" style={{ background: '#E0F2F1', color: '#00796B' }}>
              <Syringe size={24} />
            </div>
            <span className="quick-action-label">Đặt Lịch Tiêm Chủng</span>
          </Link>
          <Link to="/tracking" className="quick-action">
            <div className="quick-action-icon" style={{ background: '#FFF3E0', color: '#E65100' }}>
              <MapPin size={24} />
            </div>
            <span className="quick-action-label">Theo Dõi Lượt Khám</span>
          </Link>
          <Link to="/history" className="quick-action">
            <div className="quick-action-icon" style={{ background: '#F3E5F5', color: '#7B1FA2' }}>
              <ClipboardList size={24} />
            </div>
            <span className="quick-action-label">Lịch Sử Đặt Lịch</span>
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <div className="section-header">
          <h3 className="section-title">Lịch hẹn sắp tới</h3>
          <Link to="/history" className="section-action">Xem tất cả →</Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <Calendar size={32} style={{ margin: '0 auto 8px', color: 'var(--text-muted)' }} />
            <p className="text-muted text-sm">Không có lịch hẹn sắp tới</p>
          </div>
        ) : (
          upcoming.map(apt => (
            <div key={apt.id} className="card" onClick={() => navigate(`/history`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, color: 'var(--text-primary)' }}>
                    {apt.type === 'VACCINATION' ? <Syringe size={16} /> : <Stethoscope size={16} />}
                    <span className="font-semibold" style={{ fontSize: '0.9rem' }}>
                      {apt.type === 'VACCINATION' ? 'Tiêm chủng' : 'Khám bệnh'}
                    </span>
                  </div>
                  <div className="text-sm text-secondary">{apt.patientName}</div>
                  <div className="text-sm text-muted mt-8" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> {apt.date} — {apt.time}
                  </div>
                </div>
                <span className="badge badge-confirmed">{apt.status === 'CONFIRMED' ? 'Đã xác nhận' : apt.status}</span>
              </div>
            </div>
          ))
        )}

        {/* Active Tracking */}
        <div className="section-header">
          <h3 className="section-title">Đang theo dõi</h3>
          <Link to="/tracking" className="section-action">Xem tất cả →</Link>
        </div>

        {appointments.filter(a => a.status === 'CHECKED_IN').length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <CheckCircle2 size={32} style={{ margin: '0 auto 8px', color: 'var(--success)' }} />
            <p className="text-muted text-sm">Không có lượt khám đang hoạt động</p>
          </div>
        ) : (
          appointments.filter(a => a.status === 'CHECKED_IN').map(apt => (
            <div key={apt.id} className="card" onClick={() => navigate('/tracking')} style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="card-icon blue" style={{ color: apt.type === 'VACCINATION' ? '#00796B' : '#1976D2' }}>
                  {apt.type === 'VACCINATION' ? <Syringe size={20} /> : <Stethoscope size={20} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="font-semibold" style={{ fontSize: '0.9rem' }}>
                    {apt.patientName}
                  </div>
                  <div className="text-sm text-muted">
                    {apt.type === 'VACCINATION' ? 'Tiêm chủng' : 'Khám bệnh'} — {apt.bookingCode}
                  </div>
                </div>
                <span className="badge badge-active">Đang xử lý</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

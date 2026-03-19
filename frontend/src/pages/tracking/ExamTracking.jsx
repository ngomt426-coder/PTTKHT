import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import { api, formatCurrency } from '../../services/api';
import { 
  User, Stethoscope, MapPin, 
  Clock, Volume2, CheckCircle2, ChevronRight, Hash, Hourglass, AlertCircle 
} from 'lucide-react';

export default function ExamTracking() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentCalledNumber, setCurrentCalledNumber] = useState(null);
  const prevStatusRef = useRef(null);

  const loadVisit = async () => {
    try {
      const res = await api.getVisit(visitId);
      const v = res.data;
      setVisit(v);
      
      const activeTicket = v.queueTickets?.find(t => t.status === 'CALLED' || t.status === 'WAITING');
      if (activeTicket) {
        const qtRes = await api.getQueueTickets(null, activeTicket.servicePointId);
        const called = qtRes.data.find(t => t.status === 'CALLED');
        setCurrentCalledNumber(called ? called.queueNumber : '—');
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadVisit();
    const interval = setInterval(loadVisit, 5000); // Tăng tốc độ poll lên 5s để nhận thông báo nhanh hơn
    return () => clearInterval(interval);
  }, [visitId]);

  const activeTicket = visit?.queueTickets?.find(t => t.status === 'CALLED' || t.status === 'WAITING');

  useEffect(() => {
    if (activeTicket) {
      // Nếu trạng thái trước đó là WAITING và giờ chuyển thành CALLED thì thông báo
      if (prevStatusRef.current === 'WAITING' && activeTicket.status === 'CALLED') {
        alert(`Mời bệnh nhân ${visit.patient?.fullName} vào phòng khám (Số ${activeTicket.queueNumber})!`);
      }
      prevStatusRef.current = activeTicket.status;
    }
  }, [activeTicket?.status]);

  const handleAdvance = async () => {
    try {
      await api.advanceVisit(visitId);
      loadVisit();
    } catch (e) { console.error(e); }
  };

  if (loading) {
    return (
      <div>
        <Header title="Theo dõi khám bệnh" />
        <div className="loading-container">
          <div className="loading-spinner" />
          <div className="loading-text">Đang tải...</div>
        </div>
      </div>
    );
  }

  if (!visit) {
    return (
      <div>
        <Header title="Theo dõi khám bệnh" />
        <div className="empty-state">
          <div className="empty-icon" style={{ background: '#FFEBEE', color: '#EF5350' }}><AlertCircle size={32} /></div>
          <div className="empty-title">Không tìm thấy lượt khám</div>
        </div>
      </div>
    );
  }

  const currentStage = visit.stages[visit.currentStageIndex];

  return (
    <div>
      <Header title="Theo dõi khám bệnh" subtitle={visit.visitCode} />

      <div className="page-content">
        {/* Patient & Visit info */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div className="patient-avatar" style={{ background: '#E3F2FD', color: '#1976D2' }}>
              <User size={24} />
            </div>
            <div>
              <div className="font-semibold">{visit.patient?.fullName}</div>
              <div className="text-xs text-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {visit.doctorName && <><Stethoscope size={12} /> {visit.doctorName} •</>} {visit.departmentName}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>Mã: {visit.visitCode}</span>
            <span>Check-in: {new Date(visit.checkinTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        {/* Current Status Card */}
        {activeTicket && (
          <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="text-xs" style={{ opacity: 0.85, marginBottom: 4 }}>ĐANG TẠI</div>
              <div className="font-bold" style={{ fontSize: '1.1rem', marginBottom: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <MapPin size={18} /> {activeTicket.servicePointName}
              </div>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: 8 }}>Tầng {activeTicket.floor}</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)' }}>{currentCalledNumber || '—'}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Số đang khám</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{activeTicket.queueNumber || '—'}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Số của bạn</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                    {activeTicket.status === 'CALLED' ? <Volume2 size={24} /> : <Hourglass size={24} />}
                  </div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                    {activeTicket.status === 'CALLED' ? 'Đã gọi' : 'Đang chờ'}
                  </div>
                </div>
                {activeTicket.estimatedWait && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>~{activeTicket.estimatedWait}'</div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Chờ ước tính</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Stage Progress */}
        <h3 style={{ marginBottom: 12, marginTop: 16 }}>Tiến trình khám</h3>
        <div className="tracking-progress">
          {visit.stages.map((stage, i) => {
            const status = stage.completedAt ? 'completed' : (i === visit.currentStageIndex ? 'active' : '');
            return (
              <div key={i} className={`tracking-stage ${status}`}>
                <div className="stage-dot" style={{ display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
                  {stage.completedAt ? <CheckCircle2 size={16} /> : (i === visit.currentStageIndex ? <div style={{width:8,height:8,borderRadius:'50%',background:'white'}} /> : i + 1)}
                </div>
                <div className="stage-info">
                  <div className="stage-label">{stage.label}</div>
                  {stage.completedAt && (
                    <div className="stage-sublabel" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} style={{ color: 'var(--success)' }} /> Hoàn tất lúc {new Date(stage.completedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                  {i === visit.currentStageIndex && !stage.completedAt && (
                    <div className="stage-sublabel" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> Đang xử lý...
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Demo: Advance button */}
        {visit.currentStageIndex < visit.stages.length - 1 && (
          <button className="btn btn-outline btn-full mt-16" onClick={handleAdvance} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ChevronRight size={18} /> Demo: Chuyển giai đoạn tiếp theo
          </button>
        )}

        {visit.currentStageIndex >= visit.stages.length - 1 && (
          <div className="success-container" style={{ padding: 20 }}>
            <div className="success-icon" style={{ background: '#E8F5E9', color: '#4CAF50', width: 64, height: 64, margin: '0 auto 16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={32} />
            </div>
            <div className="success-title">Đã hoàn tất!</div>
            <div className="success-message">Lượt khám đã kết thúc. Cảm ơn bạn đã sử dụng dịch vụ.</div>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Về trang chủ</button>
          </div>
        )}
      </div>
    </div>
  );
}

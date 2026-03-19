import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import { api, formatCurrency } from '../../services/api';
import { 
  User, Syringe, MapPin, 
  Clock, Volume2, CheckCircle2, ChevronRight, Hash, Hourglass, Timer, AlertCircle 
} from 'lucide-react';

export default function VaxTracking() {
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
    const interval = setInterval(loadVisit, 5000); // Tốc độ poll 5s để nhận thông báo nhanh
    return () => clearInterval(interval);
  }, [visitId]);

  const activeTicket = visit?.queueTickets?.find(t => t.status === 'CALLED' || t.status === 'WAITING');

  useEffect(() => {
    if (activeTicket) {
      // Phát alert khi tới lượt
      if (prevStatusRef.current === 'WAITING' && activeTicket.status === 'CALLED') {
        alert(`Mời bệnh nhân ${visit.patient?.fullName} vào phòng (Số ${activeTicket.queueNumber})!`);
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
        <Header title="Theo dõi tiêm chủng" />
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
        <Header title="Theo dõi tiêm chủng" />
        <div className="empty-state">
          <div className="empty-icon" style={{ background: '#FFEBEE', color: '#EF5350' }}><AlertCircle size={32} /></div>
          <div className="empty-title">Không tìm thấy lần tiêm</div>
        </div>
      </div>
    );
  }

  const currentStage = visit.stages[visit.currentStageIndex];
  const isObservation = currentStage?.stage === 'IN_OBSERVATION';

  return (
    <div>
      <Header title="Theo dõi tiêm chủng" subtitle={visit.visitCode} />

      <div className="page-content">
        {/* Patient info */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="patient-avatar" style={{ background: '#E0F2F1', color: '#00796B' }}>
              <User size={24} />
            </div>
            <div>
              <div className="font-semibold">{visit.patient?.fullName}</div>
              <div className="text-xs text-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Mã: {visit.visitCode} • <Syringe size={12} /> Tiêm chủng</div>
            </div>
          </div>
        </div>

        {activeTicket && (
          <div className="card" style={{ background: 'linear-gradient(135deg, #00897B, #00695C)', color: 'white' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="text-xs" style={{ opacity: 0.85, marginBottom: 4 }}>ĐANG TẠI</div>
              <div className="font-bold" style={{ fontSize: '1.1rem', marginBottom: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <MapPin size={18} /> {activeTicket.servicePointName}
              </div>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: 8 }}>Tầng {activeTicket.floor}</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#00E676' }}>{currentCalledNumber || '—'}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Số đang tiêm</div>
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

        {/* Observation Stage */}
        {isObservation && (
          <div className="card" style={{ background: '#FFF3E0', border: '1px solid #FFE0B2' }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ marginBottom: 8, color: '#E65100' }}><Timer size={32} /></div>
              <div className="font-bold" style={{ color: '#E65100' }}>Theo dõi sau tiêm</div>
              <div className="text-sm text-secondary" style={{ marginTop: 4 }}>
                Vui lòng ở lại phòng theo dõi ít nhất <strong>30 phút</strong> sau khi tiêm
              </div>
              <div style={{ marginTop: 12, padding: '8px 12px', background: 'white', borderRadius: 8, width: '100%', maxWidth: 200 }}>
                <div className="text-xs text-muted">Bắt đầu theo dõi</div>
                <div className="font-bold" style={{ color: '#E65100', fontSize: '1.2rem' }}>30:00</div>
              </div>
            </div>
          </div>
        )}

        {/* Vaccine Items */}
        {visit.vaccineItems && visit.vaccineItems.length > 0 && (
          <>
            <h3 style={{ marginBottom: 8, marginTop: 16 }}>Vắc xin ({visit.vaccineItems.length})</h3>
            {visit.vaccineItems.map((item, i) => (
              <div key={i} className="card card-compact">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div className="font-semibold text-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Syringe size={14} /> {item.vaccineName}</div>
                    <div className="text-xs text-muted">Mũi {item.doseNumber} • {formatCurrency(item.price)}</div>
                  </div>
                  <span className={`badge ${item.status === 'DONE' ? 'badge-done' : 'badge-pending'}`}>
                    {item.status === 'DONE' ? 'Đã tiêm' : 'Chờ tiêm'}
                  </span>
                </div>
              </div>
            ))}
          </>
        )}

        {/* Stage Progress */}
        <h3 style={{ marginBottom: 12, marginTop: 16 }}>Tiến trình tiêm chủng</h3>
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
                    <div className="stage-sublabel" style={{ color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> Đang xử lý...
                    </div>
                  )}
                  {stage.stage === 'IN_OBSERVATION' && i === visit.currentStageIndex && (
                    <div className="stage-card" style={{ background: '#FFF3E0' }}>
                      <div className="text-xs" style={{ color: '#E65100' }}>Theo dõi phản ứng sau tiêm 30 phút</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Demo advance */}
        {visit.currentStageIndex < visit.stages.length - 1 && (
          <button className="btn btn-outline btn-full mt-16" onClick={handleAdvance} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ChevronRight size={18} /> Demo: Chuyển giai đoạn tiếp theo
          </button>
        )}

        {visit.currentStageIndex >= visit.stages.length - 1 && (
          <div className="success-container" style={{ padding: 20 }}>
            <div className="success-icon" style={{ background: '#E0F2F1', color: '#00796B', width: 64, height: 64, margin: '0 auto 16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={32} />
            </div>
            <div className="success-title">Tiêm chủng hoàn tất!</div>
            <div className="success-message">
              Đã hoàn tất tiêm chủng và theo dõi. Cảm ơn bạn.
            </div>
            <div className="card" style={{ textAlign: 'left' }}>
              <div className="text-sm text-muted mb-8" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={14} /> Hướng dẫn sau tiêm
              </div>
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Tiếp tục theo dõi bé tại nhà 24-48 giờ
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Sốt nhẹ, đau chỗ tiêm là bình thường
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Liên hệ bệnh viện nếu có phản ứng bất thường
                </li>
                <li style={{ padding: '4px 0', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <CheckCircle2 size={14} style={{ color: '#00796B', marginTop: 2, flexShrink: 0 }} /> Ghi nhận vào sổ tiêm chủng
                </li>
              </ul>
            </div>
            <button className="btn btn-primary mt-16" onClick={() => navigate('/')}>Về trang chủ</button>
          </div>
        )}
      </div>
    </div>
  );
}

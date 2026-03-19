import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { api } from '../services/api';
import { 
  Monitor, User, Clock, CheckCircle2, Volume2, ChevronRight, Activity 
} from 'lucide-react';

export default function HISDashboard() {
  const navigate = useNavigate();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await api.getVisits();
      setVisits(res.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Tự động làm mới mỗi 5s
    return () => clearInterval(interval);
  }, []);

  const handleCallTicket = async (ticketId) => {
    try {
      await api.callTicket(ticketId);
      loadData();
    } catch (e) { console.error(e); }
  };

  const handleAdvance = async (visitId) => {
    try {
      await api.advanceVisit(visitId);
      loadData();
    } catch (e) { console.error(e); }
  };

  if (loading) {
    return (
      <div style={{ background: '#F5F7FA', minHeight: '100vh' }}>
        <Header title="Hệ thống HIS (Staff)" />
        <div className="loading-container">
          <div className="loading-spinner" />
          <div className="loading-text">Đang tải dữ liệu HIS...</div>
        </div>
      </div>
    );
  }

  // Thu thập tất cả tickets từ các visits
  const allTickets = [];
  visits.forEach(visit => {
    if (visit.status === 'COMPLETED') return; // Bỏ qua nếu đã xong
    visit.queueTickets.forEach(ticket => {
      if (ticket.status !== 'DONE') {
        allTickets.push({
          ...ticket,
          patientName: visit.patientName,
          visitCode: visit.visitCode,
          visitStatus: visit.status,
          isVax: visit.type === 'VACCINATION'
        });
      }
    });
  });

  // Nhóm theo servicePointName
  const grouped = allTickets.reduce((acc, ticket) => {
    if (!acc[ticket.servicePointName]) acc[ticket.servicePointName] = [];
    acc[ticket.servicePointName].push(ticket);
    return acc;
  }, {});

  return (
    <div style={{ background: '#F5F7FA', minHeight: '100vh', paddingBottom: 40 }}>
      {/* Custom Header for Staff */}
      <div style={{ background: '#004D40', color: 'white', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Activity size={24} />
          <div>
            <div className="font-bold" style={{ fontSize: '1.2rem' }}>HIS Dashboard</div>
            <div className="text-xs" style={{ opacity: 0.8 }}>Dành cho nhân viên y tế</div>
          </div>
        </div>
        <button className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }} onClick={() => navigate('/')}>
          Đóng
        </button>
      </div>

      <div className="page-content" style={{ maxWidth: 800, margin: '0 auto', paddingTop: 20 }}>
        {Object.keys(grouped).length === 0 ? (
          <div className="empty-state card">
            <CheckCircle2 size={48} style={{ color: 'var(--success)', marginBottom: 16 }} />
            <div className="font-bold">Không có bệnh nhân chờ</div>
            <div className="text-sm text-muted">Tất cả hàng đợi đã được giải quyết.</div>
          </div>
        ) : (
          Object.keys(grouped).map(spName => {
            const tickets = grouped[spName].sort((a, b) => a.queueNumber - b.queueNumber);
            const calledTicket = tickets.find(t => t.status === 'CALLED');
            const waitingTickets = tickets.filter(t => t.status === 'WAITING');

            return (
              <div key={spName} className="card" style={{ marginBottom: 20 }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 12, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
                  <Monitor size={20} style={{ color: 'var(--primary)' }} />
                  {spName}
                  <span className="badge badge-pending" style={{ marginLeft: 'auto' }}>{tickets.length} Hàng đợi</span>
                </h3>

                {/* Đang gọi */}
                {calledTicket && (
                  <div style={{ background: '#E8F5E9', border: '1px solid #C8E6C9', borderRadius: 12, padding: 16, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ background: '#4CAF50', color: 'white', width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800 }}>
                        {calledTicket.queueNumber}
                      </div>
                      <div>
                        <div className="text-xs font-bold" style={{ color: '#4CAF50', letterSpacing: 0.5 }}>ĐANG GỌI</div>
                        <div className="font-bold text-lg">{calledTicket.patientName}</div>
                        <div className="text-xs text-secondary">{calledTicket.visitCode}</div>
                      </div>
                    </div>
                    <div>
                      <button className="btn btn-primary" onClick={() => handleAdvance(calledTicket.visitId)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px' }}>
                        Hoàn tất <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Đang chờ */}
                {waitingTickets.length > 0 && (
                  <div>
                    <div className="text-sm font-bold text-muted" style={{ marginBottom: 8 }}>ĐANG CHỜ ({waitingTickets.length})</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {waitingTickets.map(ticket => (
                        <div key={ticket.id} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ background: 'var(--background)', width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-primary)' }}>
                              {ticket.queueNumber}
                            </div>
                            <div>
                              <div className="font-semibold">{ticket.patientName}</div>
                              <div className="text-xs text-secondary" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                {ticket.visitCode} • <Clock size={10} /> Chờ {ticket.estimatedWait}' 
                              </div>
                            </div>
                          </div>
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '6px 12px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}
                            onClick={() => handleCallTicket(ticket.id)}
                          >
                            <Volume2 size={14} /> Gọi bệnh nhân
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

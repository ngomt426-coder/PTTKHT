import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { api, calculateAge } from '../services/api';

export default function Profile() {
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: '', dob: '', gender: 'male', relationship: '' });

  useEffect(() => {
    api.getPatients().then(r => setPatients(r.data || [])).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!form.fullName || !form.dob || !form.gender) return;
    try {
      const res = await api.createPatient(form);
      setPatients(prev => [...prev, res.data]);
      setShowForm(false);
      setForm({ fullName: '', dob: '', gender: 'male', relationship: '' });
    } catch (e) { console.error(e); }
  };

  return (
    <div>
      <Header title="Hồ sơ bệnh nhi" subtitle="Quản lý thông tin người bệnh" />
      <div className="page-content">
        {/* User info card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #1565C0, #0D47A1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.3rem', fontWeight: 700 }}>
              A
            </div>
            <div>
              <div className="font-bold" style={{ fontSize: '1.05rem' }}>Nguyễn Văn An</div>
              <div className="text-sm text-muted">📱 0901234567</div>
              <div className="text-sm text-muted">📧 nguyenvanan@email.com</div>
            </div>
          </div>
        </div>

        <div className="section-header">
          <h3 className="section-title">Hồ sơ bệnh nhi ({patients.length})</h3>
          <button className="section-action" onClick={() => setShowForm(!showForm)}>
            + Thêm mới
          </button>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="card" style={{ borderColor: 'var(--primary)', borderWidth: 2 }}>
            <h4 style={{ marginBottom: 12 }}>Thêm hồ sơ mới</h4>
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input className="form-input" placeholder="Nhập họ tên bé" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày sinh *</label>
              <input className="form-input" type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Giới tính *</label>
              <select className="form-input" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quan hệ</label>
              <input className="form-input" placeholder="Ví dụ: Con trai, Con gái" value={form.relationship} onChange={e => setForm({ ...form, relationship: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>Hủy</button>
              <button className="btn btn-primary btn-sm" onClick={handleCreate}>Lưu hồ sơ</button>
            </div>
          </div>
        )}

        {/* Patient list */}
        {patients.map(p => (
          <div key={p.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="patient-avatar">
                {p.gender === 'male' ? '👦' : '👧'}
              </div>
              <div style={{ flex: 1 }}>
                <div className="font-semibold">{p.fullName}</div>
                <div className="text-sm text-muted">
                  {calculateAge(p.dob)} • {p.gender === 'male' ? 'Nam' : 'Nữ'} • {p.relationship}
                </div>
                <div className="text-xs text-muted mt-8">
                  {p.bloodType && `Nhóm máu: ${p.bloodType}`}
                  {p.insuranceNumber && ` • BHYT: ${p.insuranceNumber}`}
                </div>
              </div>
            </div>
            {p.allergies && p.allergies.length > 0 && (
              <div style={{ marginTop: 8, padding: '6px 10px', background: '#FFEBEE', borderRadius: 8, fontSize: '0.78rem', color: '#C62828' }}>
                ⚠️ Dị ứng: {p.allergies.join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

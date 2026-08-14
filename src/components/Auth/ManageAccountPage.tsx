import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Users,
  UserPlus,
  Trash2,
  Lock,
  User,
} from 'lucide-react';


export default function ManageAccountPage() {
  const { isSuperAdmin, accounts, addAccount, removeAccount } = useAuth();
  
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Protect route
  if (!isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addAccount(newUsername, newPassword);
    
    if (result.success) {
      toast.success('Akun berhasil ditambahkan!');
      setNewUsername('');
      setNewPassword('');
    } else {
      toast.error(result.error || 'Gagal menambahkan akun.');
    }
  };

  const handleDeleteAccount = async (username: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus akun "${username}"?`)) {
      await removeAccount(username);
      toast.success('Akun berhasil dihapus.');
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="section-header">
        <div className="section-icon" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}>
          <Users size={20} />
        </div>
        <div>
          <h2 className="section-title">Manage Account</h2>
          <p className="section-subtitle">Kelola akses pengguna ke sistem Invoice Generator</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tambah Akun Form */}
        <div className="md:col-span-1">
          <div className="glass-card sticky top-24">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserPlus size={18} className="text-primary" />
              Tambah Akun Baru
            </h3>
            
            <form onSubmit={handleAddAccount}>
              <div style={{ marginBottom: '16px' }}>
                <label className="label">Username</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Masukkan username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div style={{ marginBottom: '24px' }}>
                <label className="label">Password</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
                    <Lock size={16} />
                  </div>
                  <input
                    type="password"
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Masukkan password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <UserPlus size={16} />
                Tambah Akun
              </button>
            </form>
          </div>
        </div>

        {/* Daftar Akun */}
        <div className="md:col-span-2">
          <div className="glass-card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} className="text-primary" />
              Daftar Akun Terdaftar
            </h3>

            {accounts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-tertiary)' }}>
                <Users size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
                <p>Belum ada akun pengguna tambahan yang terdaftar.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1.5px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600 }}>Username</th>
                      <th style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600 }}>Tanggal Dibuat</th>
                      <th style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600, width: '100px', textAlign: 'center' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((acc, index) => (
                      <tr 
                        key={acc.username}
                        style={{ 
                          borderBottom: index !== accounts.length - 1 ? '1px solid var(--border-color)' : 'none',
                          transition: 'background-color 0.2s',
                        }}
                      >
                        <td style={{ padding: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {acc.username}
                        </td>
                        <td style={{ padding: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {acc.created_at ? new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(acc.created_at)) : '-'}
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <button
                            onClick={() => handleDeleteAccount(acc.username)}
                            className="btn-icon"
                            style={{ color: 'var(--color-danger)' }}
                            title="Hapus Akun"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

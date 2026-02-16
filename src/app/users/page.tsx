"use client";

import { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Shield, 
  User as UserIcon,
  Loader2,
  Mail,
  Lock,
  ArrowRightLeft,
  Pencil
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUsers, User } from '@/hooks/useUsers';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dropdown } from '@/components/ui/Dropdown';

export default function UsersPage() {
  const { users, loading, deleteUser, createUser, updateUser } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Form state
  const [userData, setUserData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user'
  });
  
  const [actionLoading, setActionLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState('');

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorStatus('');
    try {
      await createUser(userData);
      setIsCreateModalOpen(false);
      setUserData({ username: '', email: '', password: '', role: 'user' });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setActionLoading(true);
    setErrorStatus('');
    try {
      await updateUser(editingUser.id, {
        username: userData.username,
        email: userData.email,
        role: userData.role
      });
      setEditingUser(null);
      setUserData({ username: '', email: '', password: '', role: 'user' });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await deleteUser(deleteId);
      setDeleteId(null);
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeRole = async (user: User) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await updateUser(user.id, { role: newRole });
    } catch (err: any) {
      setErrorStatus(err.message);
    }
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setUserData({
      username: user.username,
      email: user.email,
      password: '', // Password not editable here for now
      role: user.role
    });
    setErrorStatus('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground font-medium">Manage platform administrators and regular users.</p>
        </div>
        <button 
          onClick={() => {
            setUserData({ username: '', email: '', password: '', role: 'user' });
            setIsCreateModalOpen(true);
          }}
          className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
        >
          <UserPlus size={20} />
          <span>Add New User</span>
        </button>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center gap-4">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all font-medium text-sm"
            />
          </div>
          <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 text-xs font-bold text-muted-foreground tracking-wider uppercase">
            {filteredUsers.length} Users Total
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left">
            <thead>
              <tr className="text-muted-foreground text-xs font-bold uppercase tracking-widest border-b border-white/5">
                <th className="px-8 py-5">User</th>
                <th className="px-8 py-5">Role</th>
                <th className="px-8 py-5">Joined</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Loader2 className="animate-spin text-primary" size={32} />
                      <span className="text-muted-foreground font-medium">Fetching users...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-50">
                      <Users size={48} />
                      <span className="text-muted-foreground font-medium">No users found</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold group-hover:scale-110 transition-transform uppercase">
                          {user.username.slice(0, 2)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{user.username}</span>
                          <span className="text-xs text-muted-foreground">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                        user.role === 'admin' 
                          ? "bg-purple-500/10 text-purple-400 border-purple-500/20" 
                          : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      )}>
                        {user.role === 'admin' ? <Shield size={10} /> : <UserIcon size={10} />}
                        {user.role}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-muted-foreground font-medium">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <Dropdown 
                        trigger={
                          <button className="p-2 hover:bg-white/10 rounded-xl transition-all text-muted-foreground">
                            <MoreVertical size={18} />
                          </button>
                        }
                        items={[
                          { 
                            label: 'Edit Profile', 
                            icon: <Pencil size={16} />, 
                            onClick: () => openEditModal(user) 
                          },
                          { 
                            label: `Promote to ${user.role === 'admin' ? 'User' : 'Admin'}`, 
                            icon: <ArrowRightLeft size={16} />, 
                            onClick: () => handleChangeRole(user) 
                          },
                          { 
                            label: 'Delete User', 
                            icon: <Trash2 size={16} />, 
                            variant: 'danger', 
                            onClick: () => setDeleteId(user.id) 
                          }
                        ]}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Criação */}
      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => !actionLoading && setIsCreateModalOpen(false)} 
        title="New User"
      >
        <form onSubmit={handleCreateUser} className="space-y-5">
          <div className="space-y-4">
            <div className="relative group">
              <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                required
                placeholder="Username"
                value={userData.username}
                onChange={e => setUserData({...userData, username: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>

            <div className="relative group">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="email" 
                required
                placeholder="Email Address"
                value={userData.email}
                onChange={e => setUserData({...userData, email: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>

            <div className="relative group">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="password" 
                required
                placeholder="Initial Password"
                value={userData.password}
                onChange={e => setUserData({...userData, password: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => setUserData({...userData, role: 'user'})}
                className={cn(
                  "py-3 rounded-2xl font-bold border transition-all text-sm",
                  userData.role === 'user' 
                    ? "bg-primary/10 border-primary text-primary" 
                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                )}
              >
                Standard User
              </button>
              <button 
                type="button"
                onClick={() => setUserData({...userData, role: 'admin'})}
                className={cn(
                  "py-3 rounded-2xl font-bold border transition-all text-sm",
                  userData.role === 'admin' 
                    ? "bg-purple-500/10 border-purple-500 text-purple-400" 
                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                )}
              >
                Administrator
              </button>
            </div>
          </div>

          {errorStatus && (
            <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium animate-in fade-in duration-300">
              {errorStatus}
            </div>
          )}

          <button 
            type="submit"
            disabled={actionLoading}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            {actionLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>Create Account</>
            )}
          </button>
        </form>
      </Modal>

      {/* Modal de Edição */}
      <Modal 
        isOpen={!!editingUser} 
        onClose={() => !actionLoading && setEditingUser(null)} 
        title="Edit User"
      >
        <form onSubmit={handleEditUser} className="space-y-5">
          <div className="space-y-4">
            <div className="relative group">
              <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                required
                placeholder="Username"
                value={userData.username}
                onChange={e => setUserData({...userData, username: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>

            <div className="relative group">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="email" 
                required
                placeholder="Email Address"
                value={userData.email}
                onChange={e => setUserData({...userData, email: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => setUserData({...userData, role: 'user'})}
                className={cn(
                  "py-3 rounded-2xl font-bold border transition-all text-sm",
                  userData.role === 'user' 
                    ? "bg-primary/10 border-primary text-primary" 
                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                )}
              >
                Standard User
              </button>
              <button 
                type="button"
                onClick={() => setUserData({...userData, role: 'admin'})}
                className={cn(
                  "py-3 rounded-2xl font-bold border transition-all text-sm",
                  userData.role === 'admin' 
                    ? "bg-purple-500/10 border-purple-500 text-purple-400" 
                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                )}
              >
                Administrator
              </button>
            </div>
          </div>

          {errorStatus && (
            <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium animate-in fade-in duration-300">
              {errorStatus}
            </div>
          )}

          <button 
            type="submit"
            disabled={actionLoading}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
          >
            {actionLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>Save Changes</>
            )}
          </button>
        </form>
      </Modal>

      {/* Dialog de Confirmação de Deleção */}
      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => {
          setDeleteId(null);
          setErrorStatus('');
        }}
        onConfirm={handleDelete}
        title="Delete User"
        description="Are you sure you want to delete this user? This action is permanent and will remove all associated data."
        confirmText="Yes, delete user"
        variant="danger"
        loading={actionLoading}
      />
    </div>
  );
}

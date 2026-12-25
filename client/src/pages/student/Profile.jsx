import { useState } from 'react';
import {
  UserCog,
  KeyRound,
  Users,
  Plus,
  Pencil,
  Trash2,
  Phone,
  Mail,
  Bell,
} from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/Modal.jsx';

const EMPTY_CONTACT = {
  name: '',
  relationship: 'Family',
  phone: '',
  email: '',
  notifyOnSos: true,
};

export default function Profile() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const [contactModal, setContactModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [contactForm, setContactForm] = useState(EMPTY_CONTACT);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [savingContact, setSavingContact] = useState(false);

  const trustedContacts = user?.trustedContacts || [];

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/me', profile);
      setUser(data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await api.put('/users/me/password', pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      showToast('Password changed successfully.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSavingPwd(false);
    }
  };

  const openAddContact = () => {
    setEditingId(null);
    setContactForm(EMPTY_CONTACT);
    setContactModal(true);
  };

  const openEditContact = (c) => {
    setEditingId(c._id);
    setContactForm({
      name: c.name,
      relationship: c.relationship || 'Family',
      phone: c.phone,
      email: c.email || '',
      notifyOnSos: Boolean(c.notifyOnSos),
    });
    setContactModal(true);
  };

  const saveContact = async (e) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      const { data } = editingId
        ? await api.put(`/users/me/trusted-contacts/${editingId}`, contactForm)
        : await api.post('/users/me/trusted-contacts', contactForm);
      setUser((prev) => ({ ...prev, trustedContacts: data.contacts }));
      setContactModal(false);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSavingContact(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/users/me/trusted-contacts/${deleteTarget._id}`);
      setUser((prev) => ({ ...prev, trustedContacts: data.contacts }));
      showToast('Trusted contact removed.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <AppShell
      heading="Profile & Trusted Contacts"
      subtitle="Manage your account details, password, and SOS emergency contacts."
    >
      <div className="space-y-6 max-w-5xl">
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleProfileSave} className="lg:col-span-7 ss-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ss-ink">
              <UserCog className="h-5 w-5 text-ss-primary" /> Update Profile
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Full Name</label>
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="ss-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Phone</label>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  className="ss-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Department</label>
                <input
                  value={profile.department}
                  onChange={(e) => setProfile((p) => ({ ...p, department: e.target.value }))}
                  className="ss-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Email (read-only)</label>
                <input value={user?.email || ''} disabled className="ss-input bg-gray-50 text-gray-500" />
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className="btn-ss-gradient px-6 py-2.5 text-sm">
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="lg:col-span-5 ss-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ss-ink">
              <KeyRound className="h-5 w-5 text-ss-secondary" /> Change Password
            </h2>
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={pwd.currentPassword}
                onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
                className="ss-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={pwd.newPassword}
                onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
                className="ss-input"
              />
            </div>
            <button type="submit" disabled={savingPwd} className="btn-ss-gradient w-full py-2.5 text-sm">
              {savingPwd ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* Trusted Personal Contacts */}
        <div className="ss-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ss-ink">
                <Users className="h-5 w-5 text-ss-primary" /> Trusted Personal Contacts
                <span className="rounded-full bg-pink-50 px-2.5 py-0.5 text-xs font-bold text-ss-primary">
                  {trustedContacts.length}/5
                </span>
              </h2>
              <p className="text-xs text-ss-muted mt-0.5">
                Contacts with email alerts enabled are notified automatically with your live GPS
                link whenever you trigger SOS.
              </p>
            </div>
            {trustedContacts.length < 5 && (
              <button type="button" onClick={openAddContact} className="btn-ss-gradient px-4 py-2 text-sm">
                <Plus className="h-4 w-4" /> Add Contact
              </button>
            )}
          </div>

          {!trustedContacts.length ? (
            <div className="rounded-2xl border border-dashed border-pink-200 bg-pink-50/40 p-6 text-center text-sm text-ss-muted">
              No trusted contacts saved yet. Add a parent, guardian, or close friend so they are
              alerted during emergencies.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trustedContacts.map((c) => (
                <div key={c._id} className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-ss-ink">{c.name}</p>
                        <p className="text-xs font-semibold text-ss-secondary">{c.relationship}</p>
                      </div>
                      {c.notifyOnSos && (
                        <span
                          title="Notified via email on SOS"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
                        >
                          <Bell className="h-3 w-3" /> SOS
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-700">
                      <Phone className="h-3.5 w-3.5 text-ss-primary" /> {c.phone}
                    </p>
                    {c.email && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600 truncate">
                        <Mail className="h-3.5 w-3.5 text-ss-secondary" /> {c.email}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end gap-1.5 pt-2 border-t border-gray-200/70">
                    <button
                      type="button"
                      onClick={() => openEditContact(c)}
                      className="rounded-full bg-white border border-gray-200 p-1.5 text-gray-600 hover:text-ss-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="rounded-full bg-white border border-gray-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={contactModal}
        onClose={() => setContactModal(false)}
        title={editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}
        subtitle="Up to 5 personal contacts can be saved."
      >
        <form onSubmit={saveContact} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Name *</label>
            <input
              required
              value={contactForm.name}
              onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
              className="ss-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                Relationship
              </label>
              <input
                value={contactForm.relationship}
                onChange={(e) => setContactForm((p) => ({ ...p, relationship: e.target.value }))}
                placeholder="Mother / Friend"
                className="ss-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Phone *</label>
              <input
                required
                value={contactForm.phone}
                onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                className="ss-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
              Email (for live SOS email alerts)
            </label>
            <input
              type="email"
              value={contactForm.email}
              onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="name@example.com"
              className="ss-input"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={contactForm.notifyOnSos}
              onChange={(e) => setContactForm((p) => ({ ...p, notifyOnSos: e.target.checked }))}
              className="h-4 w-4 accent-ss-primary"
            />
            Notify this contact automatically when I trigger SOS
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setContactModal(false)}
              className="rounded-full border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingContact} className="btn-ss-gradient px-6 py-2 text-sm">
              {savingContact ? 'Saving...' : 'Save Contact'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Remove Trusted Contact"
        message={`Remove ${deleteTarget?.name || ''} from your SOS emergency contacts?`}
        confirmLabel="Remove"
      />
    </AppShell>
  );
}

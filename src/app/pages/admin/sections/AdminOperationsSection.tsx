import { useEffect, useRef, useState, type FormEvent } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Trash2, Send } from 'lucide-react';
import { SOCKET_ORIGIN } from '../../../../config/apiConfig';
import {
  useCloseChatConversationMutation,
  useCreateAgentMutation,
  useCreateFaqMutation,
  useDeleteFaqMutation,
  useGetAdminConversationsQuery,
  useGetAdminFaqsQuery,
  useGetAdminSettingsQuery,
  useGetAgentsQuery,
  useGetChatMessagesQuery,
  useGetNotificationsQuery,
  useInviteAdminMutation,
  useMarkNotificationReadMutation,
  useUpdateAdminProfileMutation,
  useUpdateAdminSettingsMutation,
  useUpdateAgentMutation,
} from '../../../../store/api/baseApi';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { updateUser } from '../../../../store/slices/authSlice';

export function AdminOperationsSection({
  tab,
}: {
  tab: 'agents' | 'chats' | 'chatbot' | 'notifications' | 'settings' | 'profile';
}) {
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((s) => s.auth);

  const { data: agentsRes } = useGetAgentsQuery(undefined, { skip: user?.userType !== 'admin' });
  const [createAgent] = useCreateAgentMutation();
  const [updateAgent] = useUpdateAgentMutation();

  const { data: convsRes, refetch: refetchConvs } = useGetAdminConversationsQuery(undefined, {
    skip: tab !== 'chats',
  });
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const { data: messagesRes, refetch: refetchMessages } = useGetChatMessagesQuery(selectedConvId || '', {
    skip: !selectedConvId,
  });
  const [closeConversation] = useCloseChatConversationMutation();
  const [chatInput, setChatInput] = useState('');
  const socketRef = useRef<Socket | null>(null);

  const { data: faqsRes } = useGetAdminFaqsQuery(undefined, { skip: tab !== 'chatbot' });
  const [createFaq] = useCreateFaqMutation();
  const [deleteFaq] = useDeleteFaqMutation();

  const { data: notifRes } = useGetNotificationsQuery(undefined, { skip: tab !== 'notifications' });
  const [markRead] = useMarkNotificationReadMutation();

  const { data: settingsRes } = useGetAdminSettingsQuery(undefined, { skip: tab !== 'settings' });
  const [updateSettings] = useUpdateAdminSettingsMutation();

  const [updateProfile] = useUpdateAdminProfileMutation();
  const [inviteAdmin] = useInviteAdminMutation();

  // Form states
  const [agentForm, setAgentForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: 'General', keywords: '' });
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileMobile, setProfileMobile] = useState(user?.mobile || '');
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', mobile: '' });
  const [feedback, setFeedback] = useState('');

  // Settings local state
  const settings = settingsRes?.data;
  const [settingsForm, setSettingsForm] = useState<any>(null);

  useEffect(() => {
    if (settings && !settingsForm) {
      setSettingsForm({
        businessName: settings.businessName || '',
        phone: settings.phone || '',
        whatsappNumber: settings.whatsappNumber || '',
        email: settings.email || '',
        address: settings.address || '',
        workingHours: settings.workingHours || '',
        notificationRecipients: (settings.notificationRecipients || []).join(', '),
        emailNotificationsEnabled: Boolean(settings.emailNotificationsEnabled),
      });
    }
  }, [settings, settingsForm]);

  useEffect(() => {
    if (tab !== 'chats' || !token) return;
    const socket = io(SOCKET_ORIGIN, {
      auth: { token, conversationId: selectedConvId },
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on('chat:new_message', () => {
      refetchMessages();
      refetchConvs();
    });
    socket.on('chat:conversation_created', () => refetchConvs());
    socket.on('chat:conversation_updated', () => refetchConvs());

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [tab, token, selectedConvId, refetchConvs, refetchMessages]);

  const sendSocketMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedConvId || !chatInput.trim() || !socketRef.current) return;
    socketRef.current.emit('chat:send_message', {
      conversationId: selectedConvId,
      message: chatInput.trim(),
    });
    setChatInput('');
  };

  const handleCreateAgent = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback('');
    try {
      await createAgent(agentForm).unwrap();
      setAgentForm({ name: '', email: '', mobile: '', password: '' });
      setFeedback('Agent account created.');
    } catch (err: any) {
      setFeedback(err?.data?.message || 'Failed to create agent');
    }
  };

  const handleCreateFaq = async (e: FormEvent) => {
    e.preventDefault();
    await createFaq(faqForm);
    setFaqForm({ question: '', answer: '', category: 'General', keywords: '' });
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    await updateSettings(settingsForm);
    setFeedback('Settings saved.');
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const res = await updateProfile({ name: profileName, mobile: profileMobile }).unwrap();
    if (res?.data?.user) dispatch(updateUser(res.data.user));
    setFeedback('Profile updated.');
  };

  const handleInviteAdmin = async (e: FormEvent) => {
    e.preventDefault();
    const res = await inviteAdmin(inviteForm).unwrap();
    setInviteForm({ name: '', email: '', mobile: '' });
    setFeedback(
      res?.devInviteToken
        ? `Invitation sent! (Dev Token: ${res.devInviteToken})`
        : 'Admin invitation sent.'
    );
  };

  const agents = agentsRes?.data || [];
  const conversations = convsRes?.data || [];
  const messages = messagesRes?.data?.messages || [];
  const faqs = faqsRes?.data || [];
  const notifications = notifRes?.data || [];

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-lg border border-[#D4AF37]/40 bg-[#F8D65C]/25 p-3 text-xs text-[#242424]">
          {feedback}
        </div>
      )}

      {tab === 'agents' && (
        <>
          <form onSubmit={handleCreateAgent} className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3">
            <h3 className="text-base font-semibold text-[#242424]">Add Agent</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Name *"
                value={agentForm.name}
                onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="email"
                required
                placeholder="Email *"
                value={agentForm.email}
                onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="tel"
                required
                placeholder="Mobile *"
                value={agentForm.mobile}
                onChange={(e) => setAgentForm({ ...agentForm, mobile: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password *"
                value={agentForm.password}
                onChange={(e) => setAgentForm({ ...agentForm, password: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>
            <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]">
              Create Agent
            </button>
          </form>

          <div className="space-y-3">
            {agents.map((a: any) => (
              <div key={a._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h4 className="font-semibold text-[#242424]">{a.name}</h4>
                  <p className="text-xs text-[#777777]">
                    {a.email} • {a.mobile} • Assigned Leads: {a.stats?.assignedLeads || 0} • Converted: {a.stats?.completedLeads || 0}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateAgent({ id: a._id, body: { isActive: !a.isActive } })}
                  className={`rounded px-3 py-1 text-xs ${
                    a.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {a.isActive ? 'Active' : 'Deactivated'}
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'chats' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[520px]">
          <div className="rounded-xl border border-[#E8E6DF] bg-white p-3 overflow-y-auto space-y-2">
            <h3 className="text-sm font-semibold text-[#242424] px-2">Conversations</h3>
            {conversations.length === 0 ? (
              <p className="p-4 text-xs text-[#777777]">No chat conversations yet.</p>
            ) : (
              conversations.map((c: any) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => {
                    setSelectedConvId(c.conversationId);
                    socketRef.current?.emit('chat:join', { conversationId: c.conversationId });
                  }}
                  className={`w-full rounded-lg p-3 text-left transition ${
                    selectedConvId === c.conversationId ? 'bg-[#F8D65C] hover:bg-[#E9BD38]/20 border border-[#D4AF37]/40' : 'bg-[#F8F7F2] hover:bg-[#F8F7F2]'
                  }`}
                >
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#242424]">{c.customerName}</span>
                    {c.unreadAdminCount > 0 && (
                      <span className="rounded-full bg-[#F8D65C] hover:bg-[#E9BD38] px-2 text-[10px] text-[#242424] font-bold">
                        {c.unreadAdminCount}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#777777]">{c.customerMobile} • {c.status}</p>
                  <p className="truncate text-xs text-[#4A4A4A] mt-1">{c.lastMessagePreview}</p>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-2 rounded-xl border border-[#E8E6DF] bg-white p-4 flex flex-col">
            {!selectedConvId ? (
              <p className="m-auto text-sm text-[#777777]">Select a conversation to reply in real time.</p>
            ) : (
              <>
                <div className="flex justify-between items-center border-b border-[#E8E6DF] pb-3">
                  <span className="text-sm font-semibold text-[#242424]">{selectedConvId}</span>
                  <button
                    type="button"
                    onClick={() => closeConversation(selectedConvId)}
                    className="rounded bg-[#F8F7F2] border border-[#E8E6DF] px-3 py-1 text-xs text-[#4A4A4A] hover:bg-white/20"
                  >
                    Close Conversation
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto py-3 space-y-2">
                  {messages.map((m: any) => (
                    <div
                      key={m._id}
                      className={`max-w-[75%] rounded-lg px-3 py-2 text-xs ${
                        m.senderType === 'customer'
                          ? 'bg-[#F8F7F2] border border-[#E8E6DF] text-[#242424]'
                          : 'ml-auto bg-[#F8D65C] hover:bg-[#E9BD38] text-[#242424]'
                      }`}
                    >
                      <p className="font-semibold opacity-75">{m.senderName}</p>
                      <p>{m.message}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendSocketMessage} className="flex gap-2 pt-2 border-t border-[#E8E6DF]">
                  <input
                    type="text"
                    placeholder="Type a reply..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-4 py-2 text-[#242424]">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'chatbot' && (
        <>
          <form onSubmit={handleCreateFaq} className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3">
            <h3 className="text-base font-semibold text-[#242424]">Add Chatbot FAQ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Question *"
                value={faqForm.question}
                onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Keywords (comma-separated)"
                value={faqForm.keywords}
                onChange={(e) => setFaqForm({ ...faqForm, keywords: e.target.value })}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Verified Answer *"
              value={faqForm.answer}
              onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]">
              Add FAQ
            </button>
          </form>
          <div className="space-y-2">
            {faqs.map((f: any) => (
              <div key={f._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 flex justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-[#242424]">{f.question}</h4>
                  <p className="text-xs text-[#4A4A4A] mt-1">{f.answer}</p>
                </div>
                <button type="button" onClick={() => deleteFaq(f._id)} className="text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => markRead('all')}
              className="rounded bg-[#F8F7F2] border border-[#E8E6DF] px-3 py-1.5 text-xs text-[#242424]"
            >
              Mark All Read
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#777777]">No notifications yet.</p>
          ) : (
            notifications.map((n: any) => (
              <div key={n._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 flex justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-[#242424]">{n.title}</h4>
                  <p className="text-xs text-[#777777]">{n.message}</p>
                  <p className="text-[11px] text-[#777777] mt-1">
                    Email: {n.emailStatus} • {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(n._id)}
                    className="h-7 rounded bg-[#F8D65C] hover:bg-[#E9BD38] px-2.5 text-xs font-medium text-[#242424]"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && settingsForm && (
        <form onSubmit={handleSaveSettings} className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-4">
          <h3 className="text-base font-semibold text-[#242424]">Website & Notification Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Business Name"
              value={settingsForm.businessName}
              onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <input
              type="text"
              placeholder="Phone"
              value={settingsForm.phone}
              onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <input
              type="text"
              placeholder="WhatsApp Number"
              value={settingsForm.whatsappNumber}
              onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <input
              type="email"
              placeholder="Business Email"
              value={settingsForm.email}
              onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
          </div>
          <input
            type="text"
            placeholder="Notification Recipients (comma-separated emails)"
            value={settingsForm.notificationRecipients}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, notificationRecipients: e.target.value })
            }
            className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
          />
          <label className="flex items-center gap-2 text-xs text-[#4A4A4A]">
            <input
              type="checkbox"
              checked={settingsForm.emailNotificationsEnabled}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, emailNotificationsEnabled: e.target.checked })
              }
            />
            Enable SMTP Email Notifications
          </label>
          <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]">
            Save Settings
          </button>
        </form>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleSaveProfile} className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3">
            <h3 className="text-base font-semibold text-[#242424]">Admin Profile</h3>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder="Name"
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <input
              type="tel"
              value={profileMobile}
              onChange={(e) => setProfileMobile(e.target.value)}
              placeholder="Mobile"
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]">
              Update Profile
            </button>
          </form>

          {user?.userType === 'admin' && (
            <form onSubmit={handleInviteAdmin} className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3">
              <h3 className="text-base font-semibold text-[#242424]">Invite Future Admin</h3>
              <input
                type="text"
                required
                placeholder="Name"
                value={inviteForm.name}
                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="tel"
                required
                placeholder="Mobile"
                value={inviteForm.mobile}
                onChange={(e) => setInviteForm({ ...inviteForm, mobile: e.target.value })}
                className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <button type="submit" className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]">
                Send Admin Invite
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Download } from 'lucide-react';
import { API_BASE_URL } from '../../../../config/apiConfig';
import {
  useGetAgentsQuery,
  useGetContactsQuery,
  useGetLeadsQuery,
  useGetMeasurementsQuery,
  useGetSiteVisitsQuery,
  useScheduleVisitFromMeasurementMutation,
  useUpdateContactMutation,
  useUpdateLeadMutation,
  useUpdateMeasurementMutation,
  useUpdateSiteVisitMutation,
} from '../../../../store/api/baseApi';
import { useAppSelector } from '../../../../store';

const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Follow-up',
  'Site Visit Scheduled',
  'Quotation Requested',
  'Converted',
  'Closed',
];

export function AdminCrmSection({
  tab,
}: {
  tab: 'leads' | 'measurements' | 'site-visits' | 'contacts';
}) {
  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  const { data: leadsRes } = useGetLeadsQuery({ search, status: statusFilter });
  const { data: measRes } = useGetMeasurementsQuery();
  const { data: visitsRes } = useGetSiteVisitsQuery();
  const { data: contactsRes } = useGetContactsQuery(undefined, { skip: user?.userType !== 'admin' });
  const { data: agentsRes } = useGetAgentsQuery(undefined, { skip: user?.userType !== 'admin' });

  const [updateLead] = useUpdateLeadMutation();
  const [updateMeasurement] = useUpdateMeasurementMutation();
  const [scheduleVisit] = useScheduleVisitFromMeasurementMutation();
  const [updateSiteVisit] = useUpdateSiteVisitMutation();
  const [updateContact] = useUpdateContactMutation();

  const leads = leadsRes?.data || [];
  const measurements = measRes?.data || [];
  const siteVisits = visitsRes?.data || [];
  const contacts = contactsRes?.data || [];
  const agents = agentsRes?.data || [];

  const handleExportCsv = async () => {
    const res = await fetch(`${API_BASE_URL}/leads/export/csv`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'krishna-carpet-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {tab === 'leads' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-white px-3 py-2 text-sm text-[#242424]"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-white px-3 py-2 text-sm text-[#242424]"
              >
                <option value="">All Statuses</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-4 py-2 text-xs font-semibold text-[#242424]"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          {leads.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#777777]">No leads found.</p>
          ) : (
            <div className="space-y-3">
              {leads.map((lead: any) => (
                <div
                  key={lead._id}
                  className="rounded-xl border border-[#E8E6DF] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#242424]">{lead.leadId}</p>
                      <h4 className="text-base font-semibold text-[#242424]">
                        {lead.customerName} • {lead.mobile}
                      </h4>
                      <p className="text-xs text-[#777777]">
                        {lead.propertyType}
                        {lead.cityLocation ? ` • ${lead.cityLocation}` : ''}
                        {lead.interestedProductName ? ` • Product: ${lead.interestedProductName}` : ''}
                        {lead.interestedCategory ? ` • Category: ${lead.interestedCategory}` : ''}
                      </p>
                      {lead.requirementDescription && (
                        <p className="mt-1 text-xs text-[#4A4A4A]">{lead.requirementDescription}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLead({ id: lead._id, body: { status: e.target.value } })}
                        className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2.5 py-1.5 text-xs text-[#242424]"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      {user?.userType === 'admin' && (
                        <select
                          value={lead.assignedAgent?._id || ''}
                          onChange={(e) =>
                            updateLead({ id: lead._id, body: { assignedAgent: e.target.value || null } })
                          }
                          className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2.5 py-1.5 text-xs text-[#242424]"
                        >
                          <option value="">Unassigned</option>
                          {agents.map((a: any) => (
                            <option key={a._id} value={a._id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add internal note..."
                      value={noteInputs[lead._id] || ''}
                      onChange={(e) =>
                        setNoteInputs((prev) => ({ ...prev, [lead._id]: e.target.value }))
                      }
                      className="flex-1 rounded border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs text-[#242424]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const note = noteInputs[lead._id];
                        if (!note?.trim()) return;
                        updateLead({ id: lead._id, body: { note } });
                        setNoteInputs((prev) => ({ ...prev, [lead._id]: '' }));
                      }}
                      className="rounded bg-[#F8F7F2] border border-[#E8E6DF] px-3 py-1.5 text-xs text-[#242424] hover:bg-white/20"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'measurements' && (
        <div className="space-y-3">
          {measurements.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#777777]">No measurement requests yet.</p>
          ) : (
            measurements.map((m: any) => (
              <div key={m._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#242424]">{m.requestId}</p>
                    <h4 className="font-semibold text-[#242424]">
                      {m.customerName} • {m.mobile}
                    </h4>
                    <p className="text-xs text-[#777777]">
                      {m.propertyType} • {m.location}
                      {m.totalApproxAreaSqFt ? ` • Approx. ${m.totalApproxAreaSqFt} sq.ft` : ' • Needs on-site measurement'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      value={m.status}
                      onChange={(e) =>
                        updateMeasurement({ id: m._id, body: { status: e.target.value } })
                      }
                      className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2.5 py-1 text-xs"
                    >
                      {['Pending', 'Contacted', 'Site Visit Scheduled', 'Measured', 'Completed', 'Cancelled'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={() => scheduleVisit({ id: m._id, body: {} })}
                      className="rounded bg-[#F8D65C] hover:bg-[#E9BD38] px-3 py-1 text-xs font-medium text-[#242424]"
                    >
                      Schedule Site Visit
                    </button>
                  </div>
                </div>
                {m.roomImages?.length > 0 && (
                  <div className="flex gap-2 pt-2">
                    {m.roomImages.map((img: string, idx: number) => (
                      <img key={idx} src={img} alt="Room" className="h-16 w-16 rounded object-cover" />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'site-visits' && (
        <div className="space-y-3">
          {siteVisits.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#777777]">No site visit requests yet.</p>
          ) : (
            siteVisits.map((v: any) => (
              <div key={v._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-xs text-[#242424]">{v.visitId}</p>
                  <h4 className="font-semibold text-[#242424]">
                    {v.customerName} • {v.mobile}
                  </h4>
                  <p className="text-xs text-[#777777]">
                    {v.propertyType} • {v.location}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <select
                    value={v.status}
                    onChange={(e) => updateSiteVisit({ id: v._id, body: { status: e.target.value } })}
                    className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2.5 py-1.5 text-xs"
                  >
                    {['Requested', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {user?.userType === 'admin' && (
                    <select
                      value={v.assignedAgent?._id || ''}
                      onChange={(e) =>
                        updateSiteVisit({
                          id: v._id,
                          body: { assignedAgent: e.target.value || null },
                        })
                      }
                      className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Assign Agent</option>
                      {agents.map((a: any) => (
                        <option key={a._id} value={a._id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'contacts' && (
        <div className="space-y-3">
          {contacts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#777777]">No contact enquiries yet.</p>
          ) : (
            contacts.map((c: any) => (
              <div key={c._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 space-y-2">
                <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-[#242424]">{c.enquiryId}</p>
                    <h4 className="font-semibold text-[#242424]">
                      {c.name} ({c.email}) {c.phone ? `• ${c.phone}` : ''}
                    </h4>
                    <p className="text-xs text-[#777777]">Subject: {c.subject}</p>
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) => updateContact({ id: c._id, body: { status: e.target.value } })}
                    className="h-8 rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2 text-xs"
                  >
                    {['New', 'Read', 'Replied', 'Closed'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-[#4A4A4A]">{c.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

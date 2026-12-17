// Backend responses look like { message, user | agent | agents | clients | consultation | consultations | booking }.
export const unwrap = (res) => res?.data?.data ?? res?.data
export const list = (res) => {
  const d = unwrap(res)
  return Array.isArray(d)
    ? d
    : d?.items || d?.results || d?.agents || d?.clients || d?.consultations || []
}
export const fullName = (o, prefix = '') =>
  !o ? '' : [o[prefix + 'firstname'], o[prefix + 'lastname']].filter(Boolean).join(' ')
export const idOf = (o) => o?.id ?? o?._id
export const statusOf = (o) => o?.status ?? '—'
export const dateFmt = (v) => (v ? new Date(v).toLocaleString() : '—')
// The agent list/detail endpoints don't return `status`, so agents default to 'active'.
export const agentStatus = (a) =>
  (a?.status ?? (a?.isActive === false || a?.suspended ? 'inactive' : 'active'))
    .toString()
    .toLowerCase()
export const matches = (o, q) =>
  !q || JSON.stringify(o).toLowerCase().includes(q.trim().toLowerCase())

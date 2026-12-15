import { useState } from 'react';
import {
  CalendarDays, LifeBuoy, Megaphone, MapPin, Sparkles,
} from 'lucide-react';
import PageHeader from '../../../shared/components/PageHeader';
import Tabs from '../../../shared/components/Tabs';
import CrudPage from '../../../shared/components/CrudPage';
import Badge from '../../../shared/components/Badge';
import useOptions from '../../../shared/hooks/useOptions';
import ComplaintsPanel from '../components/ComplaintsPanel';
import { fmtDate } from '../../../utils/format';

const EVENT_CATEGORY_TONE = {
  academic: 'indigo',
  cultural: 'violet',
  sports: 'emerald',
  holiday: 'amber',
  exam: 'rose',
  other: 'slate',
};

const CATEGORY_OPTIONS = [
  'academic',
  'cultural',
  'sports',
  'holiday',
  'exam',
  'other',
].map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }));

function Notices() {
  const { options: courses } = useOptions(
    '/admin/courses',
    (c) => `${c.code} - ${c.name}`
  );
  return (
    <CrudPage
      embedded
      singular="Notice"
      endpoint="/admin/notices"
      searchKeys={['title', 'body', 'createdByName']}
      searchPlaceholder="Search notice..."
      columns={[
        {
          key: 'title',
          label: 'Notice',
          render: (r) => (
            <div className="max-w-sm">
              <p className="font-bold leading-snug text-slate-800">{r.title}</p>
              {r.body && (
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{r.body}</p>
              )}
            </div>
          ),
        },
        {
          key: 'audience',
          label: 'Audience',
          render: (r) => (
            <Badge tone="slate">
              {r.audience}
              {r.course ? ` · ${r.course.code}` : ''}
            </Badge>
          ),
        },
        {
          key: 'priority',
          label: 'Priority',
          render: (r) => <Badge value={r.priority} />,
        },
        {
          key: 'createdByName',
          label: 'Published by',
          render: (r) => (
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {r.createdByName || '—'}
              </p>
              {r.createdByRole && (
                <p className="mt-0.5 text-[11px] font-medium capitalize text-slate-400">
                  {r.createdByRole}
                </p>
              )}
            </div>
          ),
        },
        {
          key: 'createdAt',
          label: 'Date',
          render: (r) => (
            <span className="text-xs font-medium text-slate-500">
              {fmtDate(r.createdAt)}
            </span>
          ),
        },
      ]}
      fields={[
        { name: 'title', label: 'Title', required: true, full: true },
        {
          name: 'body',
          label: 'Notice text',
          type: 'textarea',
          required: true,
          rows: 5,
        },
        {
          name: 'audience',
          label: 'Audience',
          type: 'select',
          options: [
            { value: 'all', label: 'Everyone' },
            { value: 'students', label: 'Students only' },
            { value: 'faculty', label: 'Faculty only' },
          ],
        },
        {
          name: 'priority',
          label: 'Priority',
          type: 'select',
          options: [
            { value: 'normal', label: 'Normal' },
            { value: 'important', label: 'Important' },
            { value: 'urgent', label: 'Urgent' },
          ],
        },
        {
          name: 'course',
          label: 'Specific course (optional)',
          type: 'select',
          options: courses,
          placeholder: 'All courses',
          full: true,
        },
      ]}
      defaultValues={{ audience: 'all', priority: 'normal' }}
      modalSize="lg"
    />
  );
}

function Events() {
  return (
    <CrudPage
      embedded
      singular="Event"
      endpoint="/admin/events"
      searchKeys={['title', 'venue']}
      searchPlaceholder="Search event or venue..."
      columns={[
        {
          key: 'title',
          label: 'Event',
          render: (r) => (
            <div className="max-w-sm">
              <p className="font-bold leading-snug text-slate-800">{r.title}</p>
              {r.description && (
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {r.description}
                </p>
              )}
            </div>
          ),
        },
        {
          key: 'date',
          label: 'Date',
          render: (r) => (
            <span className="text-xs font-medium text-slate-500">
              {fmtDate(r.date)}
            </span>
          ),
        },
        {
          key: 'venue',
          label: 'Venue',
          render: (r) =>
            r.venue ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin size={12} className="text-slate-400" />
                {r.venue}
              </span>
            ) : (
              <span className="text-slate-400">—</span>
            ),
        },
        {
          key: 'category',
          label: 'Category',
          render: (r) => (
            <Badge tone={EVENT_CATEGORY_TONE[r.category] || 'slate'}>
              {r.category}
            </Badge>
          ),
        },
      ]}
      fields={[
        { name: 'title', label: 'Event title', required: true, full: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'venue', label: 'Venue' },
        { name: 'category', label: 'Category', type: 'select', options: CATEGORY_OPTIONS },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      defaultValues={{ category: 'other' }}
    />
  );
}

export default function NoticeManagement() {
  const [tab, setTab] = useState('notices');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notice Management"
        subtitle="Notices, events aur student complaints / feedback ek hi jagah se."
        badge="Communication"
        tone="amber"
        icon={Megaphone}
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'notices', label: 'Notices', icon: Megaphone },
          { key: 'events', label: 'Events', icon: CalendarDays },
          { key: 'complaints', label: 'Complaints & Feedback', icon: LifeBuoy },
        ]}
      />

      {tab === 'notices' && <Notices />}
      {tab === 'events' && <Events />}
      {tab === 'complaints' && <ComplaintsPanel />}
    </div>
  );
}
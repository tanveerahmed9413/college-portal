import CrudPage from '../../../shared/components/CrudPage';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import useOptions from '../../../shared/hooks/useOptions';
import { SEMESTERS, toInputDate } from '../../../utils/format';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export default function StudentManagement() {
  const { options: courses } = useOptions(
    '/admin/courses',
    (c) => `${c.code} - ${c.name}`
  );

  const fields = [
    {
      name: 'photo',
      label: 'Profile photo',
      type: 'image',
      full: true,
      existing: (row) => row?.user?.avatar,
    },
    {
      name: 'name',
      label: 'Full name',
      required: true,
      placeholder: 'e.g. Rahul Sharma',
    },
    {
      name: 'email',
      label: 'Email (login id)',
      type: 'email',
      required: true,
      placeholder: 'student@college.edu',
    },
    {
      name: 'phone',
      label: 'Phone',
      placeholder: '10-digit mobile number',
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      hint: 'Blank chhodein to default password (Student@123) ya purana password rahega',
    },
    {
      name: 'rollNo',
      label: 'Roll number',
      required: true,
      placeholder: 'e.g. CS2023001',
    },
    {
      name: 'course',
      label: 'Course',
      type: 'select',
      options: courses,
      required: true,
    },
    {
      name: 'semester',
      label: 'Semester',
      type: 'select',
      options: SEMESTERS,
      required: true,
    },
    {
      name: 'section',
      label: 'Section',
      placeholder: 'e.g. A',
      hint: 'Class section — A, B, C...',
    },
    {
      name: 'gender',
      label: 'Gender',
      type: 'select',
      options: GENDER_OPTIONS,
    },
    {
      name: 'dob',
      label: 'Date of birth',
      type: 'date',
    },
    {
      name: 'admissionYear',
      label: 'Admission year',
      type: 'number',
      placeholder: 'e.g. 2023',
    },
    {
      name: 'guardianName',
      label: 'Guardian name',
    },
    {
      name: 'guardianPhone',
      label: 'Guardian phone',
      placeholder: '10-digit mobile number',
    },
    {
      name: 'address',
      label: 'Address',
      type: 'textarea',
      rows: 2,
    },
    {
      name: 'isActive',
      label: 'Account active',
      type: 'checkbox',
      hideOn: 'create',
    },
  ];

  const columns = [
    {
      key: 'rollNo',
      label: 'Roll No',
      render: (r) => (
        <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
          {r.rollNo}
        </span>
      ),
    },
    {
      key: 'user.name',
      label: 'Student',
      render: (r) => <PersonCell name={r.user?.name} sub={r.user?.email} src={r.user?.avatar} />,
    },
    {
      key: 'course',
      label: 'Class',
      render: (r) => {
        const parts = [
          r.course?.code || '—',
          `Sem ${r.semester}`,
          r.section ? `Sec ${r.section}` : null,
        ].filter(Boolean);
        return (
          <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
            {parts.join(' · ')}
          </span>
        );
      },
    },
    {
      key: 'user.phone',
      label: 'Phone',
      render: (r) =>
        r.user?.phone ? (
          <span className="font-mono text-xs text-slate-600">{r.user.phone}</span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge value={r.user?.isActive ? 'active' : 'inactive'} />,
    },
  ];

  const toForm = (r) => ({
    name: r.user?.name || '',
    email: r.user?.email || '',
    phone: r.user?.phone || '',
    password: '',
    isActive: r.user?.isActive ?? true,
    rollNo: r.rollNo || '',
    course: r.course?._id || '',
    semester: r.semester || '',
    section: r.section || '',
    gender: r.gender || '',
    dob: toInputDate(r.dob),
    admissionYear: r.admissionYear ?? '',
    guardianName: r.guardianName || '',
    guardianPhone: r.guardianPhone || '',
    address: r.address || '',
  });

  return (
    <CrudPage
      title="Student Management"
      subtitle="Students ke accounts aur academic details manage karein."
      singular="Student"
      endpoint="/admin/students"
      columns={columns}
      fields={fields}
      toForm={toForm}
      modalSize="lg"
      serverPaging
      searchKeys={['rollNo', 'user.name', 'user.email', 'user.phone']}
      searchPlaceholder="Search by name, roll no, email..."
      filters={[
        { name: 'course', label: 'Course', options: courses },
        { name: 'semester', label: 'Semester', options: SEMESTERS },
      ]}
      defaultValues={{ section: 'A', isActive: true }}
      deleteMessage="Student ka login account, fees, marks aur complaints bhi delete ho jayenge."
    />
  );
}
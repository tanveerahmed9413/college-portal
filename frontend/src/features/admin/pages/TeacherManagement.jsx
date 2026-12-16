import CrudPage from '../../../shared/components/CrudPage';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import useOptions from '../../../shared/hooks/useOptions';
import { toInputDate } from '../../../utils/format';

export default function TeacherManagement() {
  const { options: departments } = useOptions('/admin/departments', (d) => d.name);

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
      placeholder: 'e.g. Dr. Anita Sharma',
    },
    {
      name: 'email',
      label: 'Email (login id)',
      type: 'email',
      required: true,
      placeholder: 'faculty@college.edu',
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
      hint: 'Blank chhodein to default password (Faculty@123) ya purana password rahega',
    },
    {
      name: 'employeeId',
      label: 'Employee ID',
      required: true,
      placeholder: 'e.g. EMP2023001',
    },
    {
      name: 'department',
      label: 'Department',
      type: 'select',
      options: departments,
      required: true,
    },
    {
      name: 'designation',
      label: 'Designation',
      placeholder: 'e.g. Assistant Professor',
    },
    {
      name: 'qualification',
      label: 'Qualification',
      placeholder: 'e.g. M.Tech, Ph.D',
    },
    {
      name: 'experienceYears',
      label: 'Experience (years)',
      type: 'number',
      min: 0,
      placeholder: 'e.g. 5',
    },
    {
      name: 'joiningDate',
      label: 'Joining date',
      type: 'date',
      hint: 'Faculty ne college join kab kiya',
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
      key: 'employeeId',
      label: 'Emp ID',
      render: (r) => (
        <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
          {r.employeeId}
        </span>
      ),
    },
    {
      key: 'user.name',
      label: 'Faculty',
      render: (r) => <PersonCell name={r.user?.name} sub={r.user?.email} src={r.user?.avatar} tone="violet" />,
    },
    {
      key: 'department.name',
      label: 'Department',
      render: (r) =>
        r.department?.name ? (
          <span className="inline-block rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-600 ring-1 ring-violet-100">
            {r.department.name}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      key: 'designation',
      label: 'Designation',
      render: (r) =>
        r.designation ? (
          <span className="text-sm font-medium text-slate-700">
            {r.designation}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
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
    employeeId: r.employeeId || '',
    department: r.department?._id || '',
    designation: r.designation || '',
    qualification: r.qualification || '',
    experienceYears: r.experienceYears ?? '',
    joiningDate: toInputDate(r.joiningDate),
  });

  return (
    <CrudPage
      title="Faculty Management"
      subtitle="Faculty accounts banayein. Subjects ka assignment 'Departments & Courses > Subjects' me hota hai."
      singular="Faculty"
      endpoint="/admin/faculty"
      columns={columns}
      fields={fields}
      toForm={toForm}
      modalSize="lg"
      serverPaging
      searchKeys={['employeeId', 'user.name', 'user.email', 'department.name']}
      searchPlaceholder="Search by name, emp ID, email..."
      filters={[{ name: 'department', label: 'Department', options: departments }]}
      defaultValues={{ designation: 'Assistant Professor', isActive: true }}
      deleteMessage="Faculty account ke saath unke assignments, materials aur notices bhi unassign ho jayenge."
    />
  );
}
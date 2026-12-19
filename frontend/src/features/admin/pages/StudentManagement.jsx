import { useState } from 'react';
import CrudPage from "../../../shared/components/CrudPage";
import PersonCell from "../../../shared/components/PersonCell";
import Badge from "../../../shared/components/Badge";
import useOptions from "../../../shared/hooks/useOptions";
import { SEMESTERS, toInputDate } from "../../../utils/format";

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export default function StudentManagement() {
  const [selected, setSelected] = useState(null);
  const { options: courses } = useOptions(
    "/admin/courses",
    (c) => `${c.code} - ${c.name}`,
  );

  const fields = [
    {
      name: "photo",
      label: "Profile photo",
      type: "image",
      full: true,
      existing: (row) => row?.user?.avatar,
    },
    {
      name: "name",
      label: "Full name",
      required: true,
      placeholder: "e.g. Rahul Sharma",
    },
    {
      name: "email",
      label: "Email (login id)",
      type: "email",
      required: true,
      placeholder: "student@college.edu",
    },
    {
      name: "phone",
      label: "Phone",
      placeholder: "10-digit mobile number",
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      hint: "Blank chhodein to default password (Student@123) ya purana password rahega",
    },
    {
      name: "rollNo",
      label: "Roll number",
      required: true,
      placeholder: "e.g. CS2023001",
    },
    {
      name: "course",
      label: "Course",
      type: "select",
      options: courses,
      required: true,
    },
    {
      name: "semester",
      label: "Semester",
      type: "select",
      options: SEMESTERS,
      required: true,
    },
    {
      name: "section",
      label: "Section",
      placeholder: "e.g. A",
      clearable: true,
      hint: "Class section — A, B, C... Clear section to leave the student unassigned to a section.",
    },
    {
      name: "gender",
      label: "Gender",
      type: "select",
      options: GENDER_OPTIONS,
    },
    {
      name: "dob",
      label: "Date of birth",
      type: "date",
    },
    {
      name: "admissionYear",
      label: "Admission year",
      type: "number",
      placeholder: "e.g. 2023",
    },
    {
      name: "guardianName",
      label: "Guardian name",
    },
    {
      name: "guardianPhone",
      label: "Guardian phone",
      placeholder: "10-digit mobile number",
    },
    {
      name: "address",
      label: "Address",
      type: "textarea",
      rows: 2,
    },
    {
      name: "isActive",
      label: "Account active",
      type: "checkbox",
      hideOn: "create",
    },
  ];

  const columns = [
    {
      key: "rollNo",
      label: "Roll No",
      render: (r) => (
        <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
          {r.rollNo}
        </span>
      ),
    },
    {
      key: "user.name",
      label: "Student",
      render: (r) => (
        <PersonCell
          name={r.user?.name}
          sub={r.user?.email}
          src={r.user?.avatar}
        />
      ),
    },
    {
      key: "course",
      label: "Class",
      render: (r) => {
        const parts = [
          r.course?.code || "—",
          `Sem ${r.semester}`,
          r.section ? `Sec ${r.section}` : null,
        ].filter(Boolean);
        return (
          <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
            {parts.join(" · ")}
          </span>
        );
      },
    },
    {
      key: "user.phone",
      label: "Phone",
      render: (r) =>
        r.user?.phone ? (
          <span className="font-mono text-xs text-slate-600">
            {r.user.phone}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge value={r.user?.isActive ? "active" : "inactive"} />,
    },
  ];

  const toForm = (r) => ({
    name: r.user?.name || "",
    email: r.user?.email || "",
    phone: r.user?.phone || "",
    password: "",
    isActive: r.user?.isActive ?? true,
    rollNo: r.rollNo || "",
    course: r.course?._id || "",
    semester: r.semester || "",

    gender: r.gender || "",
    dob: toInputDate(r.dob),
    admissionYear: r.admissionYear ?? "",
    guardianName: r.guardianName || "",
    guardianPhone: r.guardianPhone || "",
    address: r.address || "",
  });

  return (
    <>
    <CrudPage
      title="Student Management"
      subtitle="Students ke accounts aur academic details manage karein."
      singular="Student"
      endpoint="/admin/students"
      columns={columns}
      onRowClick={setSelected}
      fields={fields}
      toForm={toForm}
      modalSize="lg"
      serverPaging
      searchKeys={["rollNo", "user.name", "user.email", "user.phone"]}
      searchPlaceholder="Search by name, roll no, email..."
      filters={[
        { name: "course", label: "Course", options: courses },
        { name: "semester", label: "Semester", options: SEMESTERS },
      ]}
      defaultValues={{ section: "A", isActive: true }}
      deleteMessage="Student ka login account, fees, marks aur complaints bhi delete ho jayenge."
    />
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between"><div><h2 className="text-xl font-bold text-slate-800">{selected.user?.name}</h2><p className="mt-1 text-sm text-slate-500">{selected.rollNo}</p></div><button type="button" onClick={() => setSelected(null)} className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-slate-100">Close</button></div><div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">{[['Email', selected.user?.email], ['Phone', selected.user?.phone], ['Course', selected.course?.name], ['Semester', selected.semester], ['Section', selected.section], ['Guardian', selected.guardianName], ['Guardian phone', selected.guardianPhone], ['Address', selected.address]].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold uppercase text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value || '—'}</p></div>)}</div></div></div>}
    </>
  );
}

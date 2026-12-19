// Permission catalogue. `roles` = kin roles ke liye ye permission editable hai.
// Admin ke paas hamesha '*' (sab kuch) hota hai.
export const PERMISSION_CATALOG = [
  // Faculty
  {
    key: "students:read",
    label: "View class-wise student lists",
    roles: ["faculty"],
  },
  {
    key: "attendance:write",
    label: "Mark daily attendance",
    roles: ["faculty"],
  },
  {
    key: "attendance:correction",
    label: "Request attendance correction",
    roles: ["faculty"],
  },
  {
    key: "assignments:manage",
    label: "Upload, check and grade assignments",
    roles: ["faculty"],
  },
  { key: "marks:write", label: "Upload internal marks", roles: ["faculty"] },
  {
    key: "materials:manage",
    label: "Upload study materials",
    roles: ["faculty"],
  },
  {
    key: "notices:publish",
    label: "Publish notices and announcements",
    roles: ["faculty"],
  },
  {
    key: "queries:reply",
    label: "Reply to student queries",
    roles: ["faculty"],
  },
  {
    key: "reports:download",
    label: "Download class attendance report",
    roles: ["faculty"],
  },
  // Student
  { key: "attendance:view", label: "View own attendance", roles: ["student"] },
  { key: "assignments:view", label: "View assignments", roles: ["student"] },
  {
    key: "assignments:submit",
    label: "Submit assignments",
    roles: ["student"],
  },
  {
    key: "materials:view",
    label: "Download study materials",
    roles: ["student"],
  },
  { key: "fees:view", label: "View own fees", roles: ["student"] },
  {
    key: "complaints:create",
    label: "Raise complaints / feedback / queries",
    roles: ["student"],
  },
];

export const DEFAULT_ROLES = [
  { name: "admin", locked: true, permissions: ["*"] },
  {
    name: "faculty",
    permissions: PERMISSION_CATALOG.filter((p) =>
      p.roles.includes("faculty"),
    ).map((p) => p.key),
  },
  {
    name: "student",
    permissions: PERMISSION_CATALOG.filter((p) =>
      p.roles.includes("student"),
    ).map((p) => p.key),
  },
];

export const ALL_PERMISSION_KEYS = PERMISSION_CATALOG.map((p) => p.key);

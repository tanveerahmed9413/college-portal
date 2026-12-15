export const pct = (part, total) => (total ? Math.round((part / total) * 1000) / 10 : 0);

// 'late' present maana jaata hai, 'leave' (approved leave) count me nahi aata.
export const studentStats = (attendanceDocs, studentId) => {
  let present = 0;
  let absent = 0;
  let late = 0;
  for (const doc of attendanceDocs) {
    const rec = doc.records.find((r) => String(r.student) === String(studentId));
    if (!rec || rec.status === 'leave') continue;
    if (rec.status === 'present') present++;
    else if (rec.status === 'late') late++;
    else absent++;
  }
  const total = present + late + absent;
  return { present: present + late, late, absent, total, percentage: pct(present + late, total) };
};

export const todayStr = () => new Date().toISOString().slice(0, 10);

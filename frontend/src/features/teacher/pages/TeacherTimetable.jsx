import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import TimetableGrid from '../../../shared/components/TimetableGrid';
import { SectionLoader } from '../../../shared/components/Loader';

export default function TeacherTimetable() {
  const { data, loading } = useFetch('/faculty/timetable');
  return (
    <div>
      <PageHeader title="Class Timetable" subtitle="Aapki weekly teaching schedule. Aaj ka din highlight hota hai." />
      {loading ? <SectionLoader /> : <TimetableGrid slots={data || []} showClass showFaculty={false} />}
    </div>
  );
}

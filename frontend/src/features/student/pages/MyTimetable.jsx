import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import TimetableGrid from '../../../shared/components/TimetableGrid';
import { SectionLoader } from '../../../shared/components/Loader';

export default function MyTimetable() {
  const { data, loading } = useFetch('/student/timetable');
  return (
    <div>
      <PageHeader title="My Timetable" subtitle="Aapki class ka weekly schedule. Aaj ka din highlight hota hai." />
      {loading ? <SectionLoader /> : <TimetableGrid slots={data || []} />}
    </div>
  );
}

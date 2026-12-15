import useFetch from '../../../shared/hooks/useFetch';

// Subjects assigned to the logged in teacher
export default function useMySubjects() {
  return useFetch('/faculty/subjects');
}

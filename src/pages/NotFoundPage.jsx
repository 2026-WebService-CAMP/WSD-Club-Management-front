import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader eyebrow="404" title="없는 페이지입니다" />
      <Link to="/" className="btn btn-solid">대시보드로 이동</Link>
    </>
  );
}

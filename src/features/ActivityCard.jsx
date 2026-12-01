import { Link } from 'react-router-dom';
import { dateParts } from '../lib/format.js';

// 활동 id에 따라 네 가지 판형을 번갈아 사용한다.
const PLATES = ['ink', 'paper', 'signal', 'stone'];

export default function ActivityCard({ activity }) {
  const date = dateParts(activity.activityDate);
  return (
    <Link to={`/activities/${activity.id}`} className={`plate plate-${PLATES[activity.id % PLATES.length]}`}>
      <span className="plate-top">
        <span className="plate-year">{date ? `${date.year} · ${date.weekday}요일` : '날짜 미정'}</span>
        {activity.reportContent?.trim() && <span className="plate-badge">보고서</span>}
      </span>
      <span className="plate-date">{date ? `${date.month}.${date.day}` : '—'}</span>
      <span className="plate-title">{activity.title}</span>
      <span className="plate-place">{activity.location || '장소 미정'}</span>
    </Link>
  );
}

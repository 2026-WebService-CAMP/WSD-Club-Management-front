import { TEXT_LIMIT } from '../lib/constants.js';

export const activityFields = [
  { name: 'title', label: '제목', required: true },
  { name: 'activityDate', label: '활동 날짜', type: 'date' },
  { name: 'location', label: '장소' },
  { name: 'description', label: '내용', multiline: true, rows: 4, limit: TEXT_LIMIT },
];

/** PUT은 전체 필드를 보내야 하므로, 일부만 수정할 때도 기존 값을 채운다. */
export const toActivityRequest = (activity, changes) => ({
  title: activity.title,
  description: activity.description,
  activityDate: activity.activityDate,
  location: activity.location,
  reportContent: activity.reportContent,
  ...changes,
});

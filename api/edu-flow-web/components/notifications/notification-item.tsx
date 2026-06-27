import { Notification } from '@/store/notification-store';

interface Props {
  item: Notification;
  onRead: () => void;
}

export default function NotificationItem({
  item,
  onRead,
}: Props) {
  return (
    <div
      className={`
      p-3 border-b cursor-pointer
      ${item.isRead ? 'opacity-60' : 'bg-gray-100'}
      `}
      onClick={onRead}
    >
      <h4 className="font-bold text-sm">
        {item.title}
      </h4>

      <p className="text-xs text-gray-500">
        {item.message}
      </p>
    </div>
  );
}
'use client';

import { useState } from 'react';

import { useNotificationStore } from '@/store/notification-store';

import NotificationItem from './notification-item';

import { notificationService } from '@/services/notification.service';

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);

  const {
    notifications,
    markAsRead,
  } = useNotificationStore();

  const unreadCount =
    notifications.filter(
      (n) => !n.isRead,
    ).length;

  const handleRead = async (id: string) => {
    markAsRead(id);

    await notificationService.markAsRead(id);
  };

  return (
    <div className="relative">

      <button
        onClick={() =>
          setOpen(!open)
        }
        className="relative"
      >
        🔔

        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-xl overflow-hidden">

          {notifications.map(
            (item) => (
              <NotificationItem
                key={item.id}
                item={item}
                onRead={() =>
                  handleRead(
                    item.id,
                  )
                }
              />
            ),
          )}

        </div>
      )}

    </div>
  );
}
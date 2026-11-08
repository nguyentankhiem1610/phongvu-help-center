// Notification service for in-app and email notifications
export const notificationService = {
  async sendNotification(userId, { title, message, type = 'info' }) {
    // TODO: Implement with Supabase
    console.log(`Notification to ${userId}:`, { title, message, type });
  },

  async getNotifications(userId) {
    // TODO: Fetch user notifications
    return [];
  },

  async markAsRead(notificationId) {
    // TODO: Mark notification as read
  },

  async markAllAsRead(userId) {
    // TODO: Mark all as read
  },
};


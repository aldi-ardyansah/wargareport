import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  userReadNotifications: {},
  adminReadNotifications: []
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    markUserNotificationAsRead: (state, action) => {
      const { userId, notificationId } = action.payload;

      if (userId == null || notificationId == null) return;

      const userKey = String(userId);
      const notificationKey = String(notificationId);

      if (!state.userReadNotifications[userKey]) {
        state.userReadNotifications[userKey] = [];
      }

      if (
        !state.userReadNotifications[userKey].some(
          (id) => String(id) === notificationKey
        )
      ) {
        state.userReadNotifications[userKey].push(notificationKey);
      }
    },

    markAllUserNotificationsAsRead: (state, action) => {
      const { userId, notificationIds } = action.payload;

      if (userId == null || !Array.isArray(notificationIds)) return;

      const userKey = String(userId);

      if (!state.userReadNotifications[userKey]) {
        state.userReadNotifications[userKey] = [];
      }

      state.userReadNotifications[userKey] = [
        ...new Set([
          ...state.userReadNotifications[userKey].map(String),
          ...notificationIds
            .filter((id) => id != null)
            .map(String)
        ])
      ];
    },

    markAdminNotificationAsRead: (state, action) => {
      const { notificationId } = action.payload;

      if (notificationId == null) return;

      const notificationKey = String(notificationId);

      if (
        !state.adminReadNotifications.some(
          (id) => String(id) === notificationKey
        )
      ) {
        state.adminReadNotifications.push(notificationKey);
      }
    },

    markAllAdminNotificationsAsRead: (state, action) => {
      const { notificationIds } = action.payload;

      if (!Array.isArray(notificationIds)) return;

      state.adminReadNotifications = [
        ...new Set([
          ...state.adminReadNotifications.map(String),
          ...notificationIds
            .filter((id) => id != null)
            .map(String)
        ])
      ];
    },

    resetUserNotifications: (state, action) => {
      const { userId } = action.payload;

      if (userId == null) return;

      delete state.userReadNotifications[String(userId)];
    }
  }
});

export const {
  markUserNotificationAsRead,
  markAllUserNotificationsAsRead,
  markAdminNotificationAsRead,
  markAllAdminNotificationsAsRead,
  resetUserNotifications
} = notificationSlice.actions;

export const selectUserReadNotifications = (state, userId) => {
  if (userId == null) return [];

  return state.notification.userReadNotifications[String(userId)] || [];
};

export const selectAdminReadNotifications = (state) =>
  state.notification.adminReadNotifications;

export default notificationSlice.reducer;
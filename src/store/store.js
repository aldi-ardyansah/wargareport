import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER
} from "redux-persist";

import authReducer, { migrateUsers } from "./slices/authSlice";
import reportReducer from "./slices/reportSlice";
import officerReducer, { migrateOfficers } from "./slices/officerSlice";
import agencyReducer from "./slices/agencySlice";
import notificationReducer from "./slices/notificationSlice";

const storage = {
  getItem: (key) => Promise.resolve(localStorage.getItem(key)),
  setItem: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve(value);
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  }
};

const rootReducer = combineReducers({
  auth: authReducer,
  report: reportReducer,
  officer: officerReducer,
  agency: agencyReducer,
  notification: notificationReducer
});

const initialState = rootReducer(undefined, {
  type: "@@redux/INIT"
});

const legacyKeys = [
  "users",
  "currentUser",
  "reports",
  "reportDraft",
  "lastSubmittedReportId",
  "officers",
  "agencies",
  "readNotifications",
  "adminReadNotifications"
];

function getLegacyData(key) {
  try {
    const value = localStorage.getItem(key);

    if (value === null) return undefined;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch {
    return undefined;
  }
}

function isValidArray(value) {
  return Array.isArray(value);
}

function isValidObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function migrateLegacyData(state) {
  const migratedState = {
    auth: { ...initialState.auth, ...state?.auth },
    report: { ...initialState.report, ...state?.report },
    officer: { ...initialState.officer, ...state?.officer },
    agency: { ...initialState.agency, ...state?.agency },
    notification: {
      ...initialState.notification,
      ...state?.notification
    }
  };

  const legacyUsers = getLegacyData("users");
  const legacyCurrentUser = getLegacyData("currentUser");

  if (
    migratedState.auth.users === initialState.auth.users &&
    isValidArray(legacyUsers)
  ) {
    migratedState.auth.users = legacyUsers;
  }

  migratedState.auth.users = migrateUsers(migratedState.auth.users);

  if (migratedState.auth.currentUser === null && isValidObject(legacyCurrentUser)) {
    const currentUser = { ...legacyCurrentUser };
    delete currentUser.password;
    migratedState.auth.currentUser = currentUser;
  }

  const legacyReports = getLegacyData("reports");
  const legacyDraft = getLegacyData("reportDraft");
  const legacyLastSubmittedReportId = getLegacyData("lastSubmittedReportId");

  if (
    migratedState.report.reports === initialState.report.reports &&
    isValidArray(legacyReports)
  ) {
    migratedState.report.reports = legacyReports;
  }

  if (
    migratedState.report.draft === initialState.report.draft &&
    isValidObject(legacyDraft)
  ) {
    migratedState.report.draft = legacyDraft;
  }

  if (
    migratedState.report.lastSubmittedReportId === null &&
    legacyLastSubmittedReportId !== undefined
  ) {
    migratedState.report.lastSubmittedReportId = legacyLastSubmittedReportId;
  }

  migratedState.report.error = "";
  migratedState.report.submitting = false;

  const legacyOfficers = getLegacyData("officers");

  if (
    migratedState.officer.officers === initialState.officer.officers &&
    isValidArray(legacyOfficers)
  ) {
    migratedState.officer.officers = migrateOfficers(legacyOfficers);
  }

  const legacyAgencies = getLegacyData("agencies");

  if (
    migratedState.agency.agencies === initialState.agency.agencies &&
    isValidArray(legacyAgencies)
  ) {
    migratedState.agency.agencies = legacyAgencies;
  }

  const legacyUserReadNotifications = getLegacyData("readNotifications");
  const legacyAdminReadNotifications = getLegacyData("adminReadNotifications");

  if (!isValidObject(migratedState.notification.userReadNotifications)) {
    migratedState.notification.userReadNotifications = {};
  }

  if (!isValidArray(migratedState.notification.adminReadNotifications)) {
    migratedState.notification.adminReadNotifications = [];
  }

  if (
    isValidArray(legacyUserReadNotifications) &&
    migratedState.auth.currentUser?.id != null
  ) {
    const userKey = String(migratedState.auth.currentUser.id);

    migratedState.notification.userReadNotifications[userKey] = [
      ...new Set([
        ...(migratedState.notification.userReadNotifications[userKey] || []),
        ...legacyUserReadNotifications
      ])
    ];
  }

  if (isValidArray(legacyAdminReadNotifications)) {
    migratedState.notification.adminReadNotifications = [
      ...new Set([
        ...migratedState.notification.adminReadNotifications,
        ...legacyAdminReadNotifications
      ])
    ];
  }

  return migratedState;
}

const persistConfig = {
  key: "root",
  version: 1,
  storage,
  migrate: migrateLegacyData
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER
        ]
      }
    })
});

export const persistor = persistStore(store);

let cleanupStarted = false;

persistor.subscribe(() => {
  if (!persistor.getState().bootstrapped || cleanupStarted) return;

  cleanupStarted = true;

  persistor.flush()
    .then(() => {
      legacyKeys.forEach((key) => {
        localStorage.removeItem(key);
      });
    })
    .catch((error) => {
      console.error("Failed to clean up legacy storage:", error);
      cleanupStarted = false;
    });
});

export default store;
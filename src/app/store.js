import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import reportReducer from "../features/report/reportSlice";
import officerReducer from "../features/officer/officerSlice";
import agencyReducer from "../features/agency/agencySlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    report: reportReducer,
    officer: officerReducer,
    agency: agencyReducer
  }
});

export default store;
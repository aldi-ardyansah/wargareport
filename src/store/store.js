import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import reportReducer from "./slices/reportSlice";
import officerReducer from "./slices/officerSlice";
import agencyReducer from "./slices/agencySlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    report: reportReducer,
    officer: officerReducer,
    agency: agencyReducer
  }
});

export default store;

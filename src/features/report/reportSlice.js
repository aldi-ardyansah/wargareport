import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "reports";
const DRAFT_KEY = "reportDraft";
const LAST_SUBMITTED_KEY = "lastSubmittedReportId";
const MAX_FILE_SIZE = 1 * 1024 * 1024;
const MAX_FILES = 3;

const initialDraft = {
  category: null,
  location: {
    district: "",
    place: "",
    address: "",
    coordinates: ""
  },
  evidence: [],
  review: {
    title: "",
    description: "",
    anonymous: false,
    reporterName: "",
    reporterEmail: "",
    reporterPhone: "",
    notificationEmail: false,
    notificationSms: false,
    declaration: false
  }
};

function getStoredData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function getInitialReports() {
  return getStoredData(STORAGE_KEY, []);
}

function getInitialDraft() {
  const storedDraft = getStoredData(DRAFT_KEY, {});

  return {
    ...initialDraft,
    ...storedDraft,
    location: {
      ...initialDraft.location,
      ...storedDraft.location
    },
    review: {
      ...initialDraft.review,
      ...storedDraft.review
    }
  };
}

function getInitialLastSubmittedReportId() {
  const storedId = getStoredData(LAST_SUBMITTED_KEY, null);

  if (storedId) return storedId;

  const reports = getInitialReports();

  return reports.length > 0
    ? reports[reports.length - 1].id
    : null;
}

function createActivity(status, note, adminName) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    status,
    note,
    actor: adminName || "Administrator",
    createdAt: new Date().toISOString()
  };
}

export const submitReport = createAsyncThunk(
  "report/submitReport",
  async ({ userId }, { getState, rejectWithValue }) => {
    try {
      const { draft, reports } = getState().report;

      if (!userId) {
        return rejectWithValue("User not found. Please log in again.");
      }

      if (!draft.category) {
        return rejectWithValue("Please select a report category.");
      }

      if (!draft.location.address.trim()) {
        return rejectWithValue("Please complete the report location.");
      }

      if (!draft.review.title.trim()) {
        return rejectWithValue("Report title is required.");
      }

      if (draft.review.description.trim().length < 15) {
        return rejectWithValue("Report description must be at least 15 characters.");
      }

      if (!draft.review.declaration) {
        return rejectWithValue("Please agree to the report declaration.");
      }

      const now = new Date();
      const year = now.getFullYear();

      let reference;

      do {
        reference = `CMP-${year}-${Math.floor(
          1000 + Math.random() * 9000
        )}`;
      } while (reports.some((report) => report.reference === reference));

      const report = {
        id: `${Date.now()}`,
        reference,
        userId,
        category: draft.category,
        location: draft.location,
        evidence: draft.evidence,
        ...draft.review,
        status: "Submitted",
        priority: "Standard",
        agencyId: null,
        agency: "",
        officer: null,
        slaHours: null,
        dueAt: null,
        activityHistory: [
          createActivity(
            "Submitted",
            "Report submitted by citizen.",
            draft.review.reporterName || "Citizen"
          )
        ],
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };

      const updatedReports = [...reports, report];

      if (!saveToStorage(STORAGE_KEY, updatedReports)) {
        return rejectWithValue(
          "Failed to save the report. Local storage capacity is insufficient."
        );
      }

      return report;
    } catch {
      return rejectWithValue("An error occurred while submitting the report.");
    }
  }
);

const reportSlice = createSlice({
  name: "report",
  initialState: {
    reports: getInitialReports(),
    draft: getInitialDraft(),
    lastSubmittedReportId: getInitialLastSubmittedReportId(),
    error: "",
    submitting: false
  },
  reducers: {
    updateCategory: (state, action) => {
      state.draft.category = action.payload;
      saveToStorage(DRAFT_KEY, state.draft);
      state.error = "";
    },

    updateLocation: (state, action) => {
      state.draft.location = {
        ...state.draft.location,
        ...action.payload
      };
      saveToStorage(DRAFT_KEY, state.draft);
      state.error = "";
    },

    addEvidence: (state, action) => {
      const file = action.payload;

      if (!file || !file.name || !file.data) {
        state.error = "Invalid evidence file.";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        state.error = "Maximum file size is 1 MB.";
        return;
      }

      const exists = state.draft.evidence.some(
        (item) => item.name === file.name && item.size === file.size
      );

      if (exists) {
        state.error = "This file has already been added.";
        return;
      }

      if (state.draft.evidence.length >= MAX_FILES) {
        state.error = "You can upload a maximum of 3 evidence files.";
        return;
      }

      const updatedEvidence = [...state.draft.evidence, file];
      const updatedDraft = {
        ...state.draft,
        evidence: updatedEvidence
      };

      if (!saveToStorage(DRAFT_KEY, updatedDraft)) {
        state.error = "Storage is full. Please remove some evidence files first.";
        return;
      }

      state.draft.evidence = updatedEvidence;
      state.error = "";
    },

    removeEvidence: (state, action) => {
      state.draft.evidence = state.draft.evidence.filter(
        (file) => file.id !== action.payload
      );
      saveToStorage(DRAFT_KEY, state.draft);
      state.error = "";
    },

    updateReview: (state, action) => {
      state.draft.review = {
        ...state.draft.review,
        ...action.payload
      };
      saveToStorage(DRAFT_KEY, state.draft);
      state.error = "";
    },

    resetDraft: (state) => {
      state.draft = {
        ...initialDraft,
        location: { ...initialDraft.location },
        review: { ...initialDraft.review }
      };

      saveToStorage(DRAFT_KEY, state.draft);
      state.error = "";
    },

    updateReportRouting: (state, action) => {
      const {
        reportId,
        category,
        agencyId,
        agency,
        officer,
        priority,
        slaHours,
        note,
        adminName
      } = action.payload;

      const report = state.reports.find(
        (item) => item.id === reportId
      );

      if (!report) return;

      const now = new Date();

      report.category = category;
      report.agencyId = agencyId;
      report.agency = agency;
      report.officer = officer;
      report.priority = priority;
      report.slaHours = slaHours;
      report.dueAt = new Date(
        now.getTime() + slaHours * 60 * 60 * 1000
      ).toISOString();
      report.status = "Assigned";
      report.updatedAt = now.toISOString();

      if (!Array.isArray(report.activityHistory)) {
        report.activityHistory = [];
      }

      report.activityHistory.push(
        createActivity(
          "Assigned",
          note || `Report verified and assigned to ${agency}.`,
          adminName
        )
      );

      saveToStorage(STORAGE_KEY, state.reports);
    },

    rejectReport: (state, action) => {
      const { reportId, note, reason, adminName } = action.payload;
      const rejectionNote = note || reason;

      const report = state.reports.find(
        (item) => item.id === reportId
      );

      if (!report) return;

      const now = new Date();

      report.status = "Rejected";
      report.rejectionReason = rejectionNote;
      report.updatedAt = now.toISOString();

      if (!Array.isArray(report.activityHistory)) {
        report.activityHistory = [];
      }

      report.activityHistory.push(
        createActivity(
          "Rejected",
          rejectionNote,
          adminName
        )
      );

      saveToStorage(STORAGE_KEY, state.reports);
    },

    clearReportError: (state) => {
      state.error = "";
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitReport.pending, (state) => {
        state.submitting = true;
        state.error = "";
      })
      .addCase(submitReport.fulfilled, (state, action) => {
        state.submitting = false;
        state.reports.push(action.payload);
        state.lastSubmittedReportId = action.payload.id;

        state.draft = {
          ...initialDraft,
          location: { ...initialDraft.location },
          review: { ...initialDraft.review }
        };

        saveToStorage(DRAFT_KEY, state.draft);
        saveToStorage(LAST_SUBMITTED_KEY, state.lastSubmittedReportId);
        state.error = "";
      })
      .addCase(submitReport.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to submit the report.";
      });
  }
});

export const {
  updateCategory,
  updateLocation,
  addEvidence,
  removeEvidence,
  updateReview,
  resetDraft,
  updateReportRouting,
  rejectReport,
  clearReportError
} = reportSlice.actions;

export const selectReports = (state) => state.report.reports;
export const selectReportDraft = (state) => state.report.draft;
export const selectReportError = (state) => state.report.error;
export const selectLastSubmittedReportId = (state) =>
  state.report.lastSubmittedReportId;

export const selectReportById = (state, id) =>
  state.report.reports.find((report) => report.id === id);

export const selectReportByReference = (state, reference) =>
  state.report.reports.find((report) => report.reference === reference);

export default reportSlice.reducer;
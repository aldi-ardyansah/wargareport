import { createSlice } from "@reduxjs/toolkit";

const initialOfficers = [
  {
    id: 1,
    name: "Hendra Kurniawan",
    email: "hendra.k@pamjaya.co.id",
    agencyId: 2,
    agency: "Perumda PAM JAYA (Clean Drinking Water)",
    badgeId: "PAM-JKT-044",
    phone: "+62 813-8820-4100",
    status: "Active"
  },
  {
    id: 2,
    name: "Raka Wijaya",
    email: "raka.wijaya@binamarga.jakarta.go.id",
    agencyId: 1,
    agency: "Dinas Bina Marga DKI Jakarta (Roads & Sidewalks)",
    badgeId: "DBM-JKT-104",
    phone: "+62 811-3401-992",
    status: "Active"
  }
];

function migrateOfficers(officers) {
  return officers.map((officer) => {
    if (officer.agencyId) {
      return officer;
    }

    const agencyId =
      officer.agency === "PAM JAYA"
        ? 2
        : officer.agency === "Dinas Bina Marga"
          ? 1
          : null;

    const agency = initialOfficers.find(
      (item) => item.agencyId === agencyId
    )?.agency || officer.agency;

    return {
      ...officer,
      agencyId,
      agency
    };
  });
}

const officerSlice = createSlice({
  name: "officer",
  initialState: {
    officers: initialOfficers
  },
  reducers: {
    addOfficer: (state, action) => {
      const newOfficer = {
        ...action.payload,
        id: Date.now()
      };

      state.officers.push(newOfficer);
    },

    updateOfficer: (state, action) => {
      const { id, updatedData } = action.payload;

      state.officers = state.officers.map((officer) =>
        officer.id === id
          ? { ...officer, ...updatedData }
          : officer
      );
    },

    deleteOfficer: (state, action) => {
      state.officers = state.officers.filter(
        (officer) => officer.id !== action.payload
      );
    },

    toggleOfficerStatus: (state, action) => {
      state.officers = state.officers.map((officer) =>
        officer.id === action.payload
          ? {
              ...officer,
              status: officer.status === "Active" ? "Inactive" : "Active"
            }
          : officer
      );
    }
  }
});

export const {
  addOfficer,
  updateOfficer,
  deleteOfficer,
  toggleOfficerStatus
} = officerSlice.actions;

export const selectOfficers = (state) => state.officer.officers;

export { migrateOfficers };

export default officerSlice.reducer;
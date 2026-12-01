import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "agencies";

const initialAgencies = [
  {
    id: 1,
    name: "Dinas Bina Marga DKI Jakarta (Roads & Sidewalks)",
    jurisdiction: "Jalan protokol, trotoar pejalan kaki, jembatan penyeberangan orang (JPO), dan grill saluran air",
    hotline: "+62 (21) 384-5120",
    email: "pengaduan@binamarga.jakarta.go.id",
    address: "Jl. Taman Jatibaru No. 1, Gambir, Jakarta Pusat 10150",
    response: 2.1,
    cases: 142,
  },
  {
    id: 2,
    name: "Perumda PAM JAYA (Clean Drinking Water)",
    jurisdiction: "Clean drinking water distribution, water supply, and pipeline maintenance",
    hotline: "+62 (21) 570-4250",
    email: "layanan@pamjaya.co.id",
    address: "DKI Jakarta",
    response: 1.4,
    cases: 64,
  },
  {
    id: 3,
    name: "Dinas Perhubungan DKI Jakarta (PJU & Traffic)",
    jurisdiction: "Public street lighting, traffic management, and transportation facilities",
    hotline: "+62 (21) 350-1349",
    email: "dispatch@dishub.jakarta.go.id",
    address: "DKI Jakarta",
    response: 1.8,
    cases: 95,
  },
  {
    id: 4,
    name: "Dinas Lingkungan Hidup DKI Jakarta (Waste & Rivers)",
    jurisdiction: "Waste management, sanitation, river cleanliness, and environmental services",
    hotline: "+62 (21) 809-2740",
    email: "satgas.kebersihan@lingkunganhidup.jakarta.go.id",
    address: "DKI Jakarta",
    response: 1.6,
    cases: 89,
  },
  {
    id: 5,
    name: "Dinas Pertamanan dan Hutan Kota DKI Jakarta",
    jurisdiction: "Public parks, urban forests, trees, and green open spaces",
    hotline: "+62 (21) 532-8454",
    email: "forestry@pertamanan.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.8,
    cases: 41,
  },
  {
    id: 6,
    name: "Satpol PP Provinsi DKI Jakarta (Public Order)",
    jurisdiction: "Public order, public disturbances, and enforcement of local regulations",
    hotline: "+62 (21) 382-2255",
    email: "pengaduan@satpolpp.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.3,
    cases: 53,
  },
  {
    id: 7,
    name: "Dinas Cipta Karya, Tata Ruang & Pertanahan (Citata)",
    jurisdiction: "Building permits, spatial planning, land affairs, and construction regulations",
    hotline: "+62 (21) 382-2081",
    email: "pengaduan@citata.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.6,
    cases: 37,
  },
];

function getInitialAgencies() {
  try {
    const storedAgencies = localStorage.getItem(STORAGE_KEY);

    if (storedAgencies) {
      const parsedAgencies = JSON.parse(storedAgencies);

      if (Array.isArray(parsedAgencies)) {
        return parsedAgencies;
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialAgencies));
    return initialAgencies;
  } catch (error) {
    console.error("Failed to load agencies:", error);
    return initialAgencies;
  }
}

function saveAgencies(agencies) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(agencies));
    return true;
  } catch (error) {
    console.error("Failed to save agencies:", error);
    return false;
  }
}

const agencySlice = createSlice({
  name: "agency",
  initialState: {
    agencies: getInitialAgencies()
  },
  reducers: {
    addAgency: (state, action) => {
      const newAgency = {
        ...action.payload,
        id: Date.now(),
        cases: 0
      };

      state.agencies.push(newAgency);
      saveAgencies(state.agencies);
    },

    updateAgency: (state, action) => {
      const { id, updatedData } = action.payload;

      state.agencies = state.agencies.map((agency) =>
        agency.id === id
          ? {
              ...agency,
              ...updatedData
            }
          : agency
      );

      saveAgencies(state.agencies);
    },

    deleteAgency: (state, action) => {
      state.agencies = state.agencies.filter(
        (agency) => agency.id !== action.payload
      );

      saveAgencies(state.agencies);
    }
  }
});

export const {
  addAgency,
  updateAgency,
  deleteAgency
} = agencySlice.actions;

export const selectAgencies = (state) => state.agency.agencies;

export default agencySlice.reducer;
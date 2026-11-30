import { useState } from "react";
import { Link } from "react-router";
import NavAdmin from "../../components/NavAdmin";
import Footer from "../../components/Footer";
import ModalCreateAgency from "../../components/ModalCreateAgency";
import ModalEditAgency from "../../components/ModalEditAgency";

const initialAgencies = [
  {
    name: "Dinas Bina Marga DKI Jakarta (Roads & Sidewalks)",
    jurisdiction: "Jalan protokol, trotoar pejalan kaki, jembatan penyeberangan orang (JPO), dan grill saluran air",
    hotline: "+62 (21) 384-5120",
    email: "pengaduan@binamarga.jakarta.go.id",
    address: "Jl. Taman Jatibaru No. 1, Gambir, Jakarta Pusat 10150",
    response: 2.1,
    cases: 142,
  },
  {
    name: "Perumda PAM JAYA (Clean Drinking Water)",
    jurisdiction: "Clean drinking water distribution, water supply, and pipeline maintenance",
    hotline: "+62 (21) 570-4250",
    email: "layanan@pamjaya.co.id",
    address: "DKI Jakarta",
    response: 1.4,
    cases: 64,
  },
  {
    name: "Dinas Perhubungan DKI Jakarta (PJU & Traffic)",
    jurisdiction: "Public street lighting, traffic management, and transportation facilities",
    hotline: "+62 (21) 350-1349",
    email: "dispatch@dishub.jakarta.go.id",
    address: "DKI Jakarta",
    response: 1.8,
    cases: 95,
  },
  {
    name: "Dinas Lingkungan Hidup DKI Jakarta (Waste & Rivers)",
    jurisdiction: "Waste management, sanitation, river cleanliness, and environmental services",
    hotline: "+62 (21) 809-2740",
    email: "satgas.kebersihan@lingkunganhidup.jakarta.go.id",
    address: "DKI Jakarta",
    response: 1.6,
    cases: 89,
  },
  {
    name: "Dinas Pertamanan dan Hutan Kota DKI Jakarta",
    jurisdiction: "Public parks, urban forests, trees, and green open spaces",
    hotline: "+62 (21) 532-8454",
    email: "forestry@pertamanan.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.8,
    cases: 41,
  },
  {
    name: "Satpol PP Provinsi DKI Jakarta (Public Order)",
    jurisdiction: "Public order, public disturbances, and enforcement of local regulations",
    hotline: "+62 (21) 382-2255",
    email: "pengaduan@satpolpp.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.3,
    cases: 53,
  },
  {
    name: "Dinas Cipta Karya, Tata Ruang & Pertanahan (Citata)",
    jurisdiction: "Building permits, spatial planning, land affairs, and construction regulations",
    hotline: "+62 (21) 382-2081",
    email: "pengaduan@citata.jakarta.go.id",
    address: "DKI Jakarta",
    response: 2.6,
    cases: 37,
  },
];

function Agencies() {
  const [agencies, setAgencies] = useState(initialAgencies);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState(null);

  function handleCreateAgency(newAgency) {
    setAgencies((prev) => [
      ...prev,
      {
        ...newAgency,
        cases: 0,
      }
    ]);

    setIsCreateModalOpen(false);
  }

  function handleEditAgency(updatedAgency) {
    setAgencies((prev) =>
      prev.map((agency) =>
        agency === selectedAgency
          ? {
              ...agency,
              ...updatedAgency
            }
          : agency
      )
    );

    setSelectedAgency(null);
  }

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavAdmin />
      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div className="flex flex-col gap-3 py-5">
          <span className="font-['IBM_Plex_Mono'] text-xs font-semibold tracking-widest text-(--font-color-gray-light)">SYSTEM GOVERNANCE</span>
          <h1 className="font-['Fraunces'] text-2xl font-semibold text-(--font-color-black) sm:text-2xl md:text-3xl">Civic Administration & Policies</h1>
          <p className="max-w-180 text-sm leading-[1.75] text-(--font-color-gray)">Verify incoming citizen reports, route them to the responsible bureau, and configure statutory SLA benchmarks, taxonomy, and agency contacts.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-(--border-color-gray) pb-3">
          <Link to="/admin/escalation-desk" className="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-(--font-color-gray)">
            Escalation Desk
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-(--bg-color-green)/10 font-['IBM_Plex_Mono'] text-xs text-(--font-color-green)">1</span>
          </Link>
          <Link to="/admin/sla-benchmark" className="rounded-full px-4 py-2 text-xs font-medium text-(--font-color-gray)">SLA Benchmarks</Link>
          <Link to="/admin/categories" className="rounded-full px-4 py-2 text-xs font-medium text-(--font-color-gray)">Categories</Link>
          <Link to="/admin/agencies" className="rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white)">Agencies</Link>
          <Link to="/admin/officer-accounts" className="rounded-full px-4 py-2 text-xs font-medium text-(--font-color-gray)">Officer Accounts</Link>
          <Link to="/admin/moderation" className="rounded-full px-4 py-2 text-xs font-medium text-(--font-color-gray)">Moderation</Link>
        </div>

        <section className="mt-8 flex flex-col gap-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) sm:text-sm">REGISTERED MUNICIPAL BUREAUS ({agencies.length})</h2>
              <p className="text-xs leading-relaxed text-(--font-color-gray-light)">Agencies available for report routing and officer assignment.</p>
            </div>
            <button type="button" onClick={() => setIsCreateModalOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-full bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white) sm:w-fit">
              <img src="/icons/i-plus.svg" alt="Icon Plus" />
              Add agency
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white)">
            <div className="hidden grid-cols-[minmax(0,2.5fr)_minmax(130px,1.2fr)_minmax(90px,0.7fr)_minmax(75px,0.6fr)_70px] items-center gap-4 border-b border-(--border-color-gray) bg-(--bg-color-gray)/50 px-4 py-3 font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray) md:grid">
              <span>AGENCY</span>
              <span>CONTACT PHONE</span>
              <span className="text-center">AVG. RESPONSE</span>
              <span className="text-center">OPEN CASES</span>
              <span className="text-right">SETTINGS</span>
            </div>

            {agencies.map((item, index) => (
              <div key={`${item.name}-${index}`} className="grid grid-cols-1 gap-3 border-b border-(--border-color-gray) px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,2.5fr)_minmax(130px,1.2fr)_minmax(90px,0.7fr)_minmax(75px,0.6fr)_70px] md:items-center md:gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-xs font-semibold text-(--font-color-black)">{item.name}</span>
                  <span className="break-all text-xs text-(--font-color-gray-light)">{item.email}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-gray-light) md:hidden">CONTACT PHONE</span>
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">{item.hotline}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:justify-center">
                  <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-gray-light) md:hidden">AVG. RESPONSE</span>
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-green)">{item.response}d</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:justify-center">
                  <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-gray-light) md:hidden">OPEN CASES</span>
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-black)">{item.cases}</span>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setSelectedAgency(item)} className="flex items-center gap-1 rounded-full px-2 py-2 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green) hover:bg-gray-200">
                    <img src="/icons/i-pencil-green.svg" alt="Icon Pencil" />
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />

      <ModalCreateAgency
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateAgency}
      />

      <ModalEditAgency
        isOpen={selectedAgency !== null}
        onClose={() => setSelectedAgency(null)}
        agency={selectedAgency}
        onSave={handleEditAgency}
      />
    </div>
  );
}

export default Agencies;
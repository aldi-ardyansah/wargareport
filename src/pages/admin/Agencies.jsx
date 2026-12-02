import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import NavAdmin from "../../components/NavAdmin";
import Footer from "../../components/Footer";
import ModalCreateAgency from "../../components/ModalCreateAgency";
import ModalEditAgency from "../../components/ModalEditAgency";
import {
  addAgency,
  updateAgency,
  deleteAgency,
  selectAgencies
} from "../../features/agency/agencySlice";
import { selectReports } from "../../features/report/reportSlice";

function Agencies() {
  const dispatch = useDispatch();
  const agencies = useSelector(selectAgencies);
  const reports = useSelector(selectReports);

  const pendingReports = reports.filter(
    (report) =>
      report.status === "Submitted" || report.status === "In review"
  );

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState(null);

  function handleCreateAgency(newAgency) {
    dispatch(addAgency(newAgency));

    setIsCreateModalOpen(false);
  }

  function handleEditAgency(updatedAgency) {
    dispatch(
      updateAgency({
        id: selectedAgency.id,
        updatedData: updatedAgency
      })
    );

    setSelectedAgency(null);
  }

  function handleDeleteAgency(agencyId) {
    dispatch(deleteAgency(agencyId));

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
          <Link
            to="/admin/escalation-desk"
            className="flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Escalation Desk
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-(--bg-color-green)/10 font-['IBM_Plex_Mono'] text-xs text-(--font-color-green)">{pendingReports.length}</span>
          </Link>
          <Link to="/admin/sla-benchmark" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">SLA Benchmarks</Link>
          <Link to="/admin/categories" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Categories</Link>
          <Link to="/admin/agencies" className="rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white)">Agencies</Link>
          <Link to="/admin/officer-accounts" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Officer Accounts</Link>
          <Link to="/admin/moderation" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Moderation</Link>
        </div>

        <section className="mt-8 flex flex-col gap-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) sm:text-sm">REGISTERED MUNICIPAL BUREAUS ({agencies.length})</h2>
              <p className="text-xs leading-relaxed text-(--font-color-gray-light)">Agencies available for report routing and officer assignment.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:w-fit"
            >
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

            {agencies.map((item) => (
              <div key={item.id} className="grid grid-cols-1 gap-3 border-b border-(--border-color-gray) px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,2.5fr)_minmax(130px,1.2fr)_minmax(90px,0.7fr)_minmax(75px,0.6fr)_70px] md:items-center md:gap-4">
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
                  <button
                    type="button"
                    onClick={() => setSelectedAgency(item)}
                    className="flex cursor-pointer items-center gap-1 rounded-full border border-transparent px-2 py-2 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                  >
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
        onDelete={handleDeleteAgency}
      />
    </div>
  );
}

export default Agencies;
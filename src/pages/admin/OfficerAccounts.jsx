import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import NavAdmin from "../../components/NavAdmin";
import Footer from "../../components/Footer";
import ModalAddOfficerAccount from "../../components/ModalAddOfficerAccount";
import ModalCreatedOfficerAccount from "../../components/ModalCreatedOfficerAccount";
import {
  addOfficer,
  selectOfficers,
  toggleOfficerStatus
} from "../../features/officer/officerSlice";
import { selectReports } from "../../features/report/reportSlice";

const generatePassword = () => {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const characters = uppercase + lowercase + numbers;

  const requiredCharacters = [
    uppercase[Math.floor(Math.random() * uppercase.length)],
    lowercase[Math.floor(Math.random() * lowercase.length)],
    numbers[Math.floor(Math.random() * numbers.length)]
  ];

  while (requiredCharacters.length < 8) {
    requiredCharacters.push(
      characters[Math.floor(Math.random() * characters.length)]
    );
  }

  return requiredCharacters
    .sort(() => Math.random() - 0.5)
    .join("");
};

function OfficerAccounts() {
  const dispatch = useDispatch();
  const officers = useSelector(selectOfficers);
  const reports = useSelector(selectReports);

  const pendingReports = reports.filter(
    (report) =>
      report.status === "Submitted" || report.status === "In review"
  );

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createdOfficer, setCreatedOfficer] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function handleCreateOfficer(newOfficer) {
    const emailExists = officers.some(
      (officer) => officer.email.toLowerCase() === newOfficer.email.toLowerCase()
    );

    if (emailExists) {
      alert("An officer account with this email already exists.");
      return;
    }

    const badgeId = newOfficer.badgeId || `WR-OFF-${Math.floor(100 + Math.random() * 900)}`;

    const badgeExists = officers.some(
      (officer) => officer.badgeId === badgeId
    );

    if (badgeExists) {
      alert("This Badge ID is already registered.");
      return;
    }

    const officer = {
      ...newOfficer,
      badgeId,
      status: "Active"
    };

    dispatch(addOfficer(officer));

    const password = generatePassword();

    setGeneratedPassword(password);
    setCreatedOfficer(officer);
    setSuccessMessage(`Officer account created for ${officer.name}.`);
    setIsCreateModalOpen(false);
  }

  function handleToggleOfficerStatus(officer) {
    dispatch(toggleOfficerStatus(officer.id));

    setSuccessMessage(
      `Officer account ${officer.status === "Active" ? "deactivated" : "activated"} for ${officer.name}.`
    );
  }

  function handleCloseCreatedModal() {
    setCreatedOfficer(null);
    setGeneratedPassword("");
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

        {successMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-(--border-color-green) bg-(--bg-color-green)/5 px-3 py-2.5 text-sm text-(--font-color-green)">
            <img src="/icons/i-check-green.svg" alt="Icon Check" className="h-4 w-4" />
            {successMessage}
          </div>
        )}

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
          <Link to="/admin/agencies" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Agencies</Link>
          <Link to="/admin/officer-accounts" className="rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white)">Officer Accounts</Link>
          <Link to="/admin/moderation" className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Moderation</Link>
        </div>

        <section className="mt-8 flex min-h-72 flex-col gap-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">OFFICER ACCOUNTS</h2>
              <p className="text-xs leading-relaxed text-(--font-color-gray-light)">{officers.length} officer accounts across 7 available agencies.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSuccessMessage("");
                setIsCreateModalOpen(true);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:w-fit"
            >
              <img src="/icons/i-plus.svg" alt="Icon Plus" />
              Add officer account
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white)">
            <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1.8fr)_minmax(100px,0.7fr)_minmax(120px,0.9fr)_70px] items-center gap-4 border-b border-(--border-color-gray) bg-(--bg-color-gray)/50 px-4 py-3 font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray) md:grid">
              <span>OFFICER</span>
              <span>AGENCY</span>
              <span>BADGE ID</span>
              <span>PHONE</span>
              <span className="text-right">STATUS</span>
            </div>

            {officers.map((officer) => (
              <div key={officer.badgeId} className="grid grid-cols-1 gap-3 border-b border-(--border-color-gray) px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.8fr)_minmax(100px,0.7fr)_minmax(120px,0.9fr)_70px] md:items-center md:gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm font-semibold text-(--font-color-black)">{officer.name}</span>
                  <span className="break-all text-xs text-(--font-color-gray-light)">{officer.email}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) md:hidden">AGENCY</span>
                  <span className="text-sm text-(--font-color-black)">{officer.agency}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) md:hidden">BADGE ID</span>
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">{officer.badgeId}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:block">
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) md:hidden">PHONE</span>
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">{officer.phone}</span>
                </div>

                <div className="flex items-center justify-between gap-2 md:justify-end">
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) md:hidden">STATUS</span>
                  <button
                    type="button"
                    onClick={() => handleToggleOfficerStatus(officer)}
                    className={`cursor-pointer rounded-full border px-2 py-1 font-['IBM_Plex_Mono'] text-xs transition-colors ${
                      officer.status === "Active"
                        ? "border-(--border-color-green) bg-(--bg-color-green)/10 text-(--font-color-green) hover:bg-(--bg-color-green-light)"
                        : "border-red-300 bg-red-50 text-red-700 hover:border-red-400 hover:bg-red-100"
                    }`}
                  >
                    {officer.status.toUpperCase()}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />

      <ModalAddOfficerAccount
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateOfficer}
      />

      <ModalCreatedOfficerAccount
        isOpen={createdOfficer !== null}
        onClose={handleCloseCreatedModal}
        officer={createdOfficer}
        password={generatedPassword}
      />
    </div>
  );
}

export default OfficerAccounts;
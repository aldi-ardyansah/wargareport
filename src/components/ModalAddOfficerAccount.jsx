import { useSelector } from "react-redux";
import { selectAgencies } from "../features/agency/agencySlice";

function ModalAddOfficerAccount({ isOpen, onClose, onCreate }) {
  const agencies = useSelector(selectAgencies);

  function handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const agencyId = Number(formData.get("agency"));
    const selectedAgency = agencies.find(
      (item) => item.id === agencyId
    );

    const newOfficer = {
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),
      agencyId,
      agency: selectedAgency?.name || "",
      badgeId: formData.get("badgeId").trim()
    };

    onCreate(newOfficer);
    e.target.reset();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-2000 flex justify-end bg-black/50">
      <div className="flex h-full w-[90%] flex-col overflow-hidden border-l border-(--border-color-gray) bg-(--bg-color-white) sm:w-full sm:max-w-105">
        <div className="flex items-start justify-between border-b border-(--border-color-gray) bg-(--bg-color-gray) px-4 py-4">
          <div className="flex flex-col gap-1">
            <span className="font-['IBM_Plex_Mono'] text-xs tracking-widest text-(--font-color-gray-light)">OFFICER ACCESS</span>
            <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">Create officer account</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-lg text-(--font-color-gray) transition-colors hover:text-(--font-color-black)"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="officer-name" className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray)">FULL NAME</label>
                <input
                  type="text"
                  id="officer-name"
                  name="name"
                  required
                  autoFocus
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-sm text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="officer-email" className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray)">EMAIL ADDRESS</label>
                <input
                  type="email"
                  id="officer-email"
                  name="email"
                  required
                  placeholder="officer@agency.go.id"
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-sm text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="officer-phone" className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray)">PHONE NUMBER</label>
                <input
                  type="tel"
                  id="officer-phone"
                  name="phone"
                  required
                  placeholder="+62 8xx-xxxx-xxxx"
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-sm text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="officer-agency" className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray)">AGENCY</label>
                <select
                  id="officer-agency"
                  name="agency"
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-sm text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                >
                  <option value="" disabled>Select agency</option>
                  {agencies.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="officer-badge" className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray)">BADGE ID</label>
                <input
                  type="text"
                  id="officer-badge"
                  name="badgeId"
                  placeholder="Auto-generated if blank"
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-sm text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />
              </div>
            </div>

            <p className="mt-3 font-['Public_Sans'] text-xs leading-relaxed text-(--font-color-gray-light)">Officers sign in with this email and the generated password.</p>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-(--border-color-gray) px-4 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 text-sm font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Create account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModalAddOfficerAccount;
function ModalCreatedOfficerAccount({ isOpen, onClose, officer, password }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(password);
      alert("Password copied to clipboard.");
    } catch {
      alert("Failed to copy password.");
    }
  }

  if (!isOpen || !officer) return null;

  return (
    <div className="fixed inset-0 z-2100 flex items-center justify-center bg-black/50 px-4 py-6">
      <div className="w-full overflow-hidden rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) shadow-xl sm:w-1/2">
        <div className="flex items-start justify-between border-b border-(--border-color-gray) bg-(--bg-color-gray) px-4 py-4">
          <div className="flex flex-col gap-1">
            <span className="font-['IBM_Plex_Mono'] text-xs tracking-widest text-(--font-color-gray-light)">
              OFFICER ACCOUNT
            </span>
            <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">
              Account created
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-lg text-(--font-color-gray) transition-colors hover:text-(--font-color-black)"
          >
            &times;
          </button>
        </div>

        <div className="flex flex-col gap-3 px-4 py-4">
          <p className="text-sm leading-relaxed text-(--font-color-gray)">
            Share these sign-in details with the officer. The password is shown only once.
          </p>

          <div className="flex flex-col gap-2 rounded-lg border border-dashed border-(--border-color-gray) bg-(--bg-color-gray) p-3">
            <div>
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                Full name
              </span>
              <p className="mt-1 text-sm font-medium text-(--font-color-black)">
                {officer.name}
              </p>
            </div>

            <div>
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                Email
              </span>
              <p className="mt-1 break-all text-sm text-(--font-color-black)">
                {officer.email}
              </p>
            </div>

            <div>
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                Agency
              </span>
              <p className="mt-1 text-sm text-(--font-color-black)">
                {officer.agency}
              </p>
            </div>

            <div>
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                Badge ID
              </span>
              <p className="mt-1 font-['IBM_Plex_Mono'] text-sm text-(--font-color-black)">
                {officer.badgeId}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">
              GENERATED PASSWORD
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="cursor-pointer rounded-md border border-transparent px-2 py-1 text-sm font-semibold text-(--font-color-green) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Copy
            </button>
          </div>

          <div className="rounded-lg border border-(--border-color-gray-light) bg-(--bg-color-gray) px-3 py-2">
            <p className="font-['IBM_Plex_Mono'] text-sm text-(--font-color-black)">
              {password}
            </p>
          </div>

          <p className="text-xs text-(--font-color-gray-light)">
            8 characters · uppercase, lowercase, and numbers
          </p>

          <div className="mt-1 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCreatedOfficerAccount;
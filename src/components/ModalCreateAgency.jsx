function ModalCreateAgency({ isOpen, onClose, onCreate }) {
  function handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);

    const newAgency = {
      name: formData.get("name"),
      jurisdiction: formData.get("jurisdiction"),
      hotline: formData.get("hotline"),
      email: formData.get("email"),
      address: formData.get("address"),
      response: Number(formData.get("response"))
    };

    onCreate(newAgency);
    e.target.reset();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-2000 flex justify-end bg-black/50">
      <div className="flex h-full w-[90%] flex-col overflow-hidden border-l border-(--border-color-gray) bg-(--bg-color-white) sm:w-full sm:max-w-105">
        <div className="flex items-start justify-between border-b border-(--border-color-gray) bg-(--bg-color-gray) px-4 py-4">
          <div className="flex flex-col gap-1">
            <span className="font-['IBM_Plex_Mono'] text-[10px] tracking-widest text-(--font-color-gray-light)">NEW AGENCY</span>
            <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">Create municipal bureau</h2>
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
                <label htmlFor="agency-name" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">AGENCY NAME</label>
                <input
                  type="text"
                  id="agency-name"
                  name="name"
                  required
                  autoFocus
                  className="w-full rounded-xl border border-(--border-color-green) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agency-jurisdiction" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">JURISDICTION STATEMENT</label>
                <textarea
                  id="agency-jurisdiction"
                  name="jurisdiction"
                  rows={3}
                  required
                  className="w-full resize-none rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2.5 text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agency-hotline" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">SUPPORT HOTLINE</label>
                <input
                  type="tel"
                  id="agency-hotline"
                  name="hotline"
                  required
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agency-email" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">DISPATCH EMAIL</label>
                <input
                  type="email"
                  id="agency-email"
                  name="email"
                  required
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agency-address" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">OFFICE ADDRESS</label>
                <input
                  type="text"
                  id="agency-address"
                  name="address"
                  required
                  placeholder="Street, district, city"
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agency-response" className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">AVERAGE RESPONSE (DAYS)</label>
                <input
                  type="number"
                  id="agency-response"
                  name="response"
                  min="1"
                  step="1"
                  defaultValue="2"
                  required
                  className="w-full rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-(--border-color-gray) px-4 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Create Agency
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModalCreateAgency;
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { addEvidence, removeEvidence } from "../../features/report/reportSlice";
import NavLogin from "../../components/NavUser";
import Footer from "../../components/Footer";

export default function Proof() {
  const dispatch = useDispatch();
  const evidence = useSelector((state) => state.report.draft.evidence);
  const reportError = useSelector((state) => state.report.error);

  const MAX_FILE_SIZE = 1 * 1024 * 1024;
  const MAX_FILES = 3;

  const formatFileSize = (size) => {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files || []);

    if (evidence.length + files.length > MAX_FILES) {
      alert(`You can upload a maximum of 3 files. You currently have ${evidence.length} file(s) attached.`);
      event.target.value = "";
      return;
    }

    files.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        alert(`${file.name}: Maximum file size is 1 MB.`);
        return;
      }

      if (!["image/", "audio/", "video/"].some((type) => file.type.startsWith(type))) {
        alert(`${file.name}: Unsupported file format.`);
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        dispatch(addEvidence({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          data: reader.result
        }));
      };

      reader.onerror = () => {
        alert(`Failed to read file ${file.name}.`);
      };

      reader.readAsDataURL(file);
    });

    event.target.value = "";
  };

  const handleRemoveEvidence = (id) => {
    dispatch(removeEvidence(id));
  };

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavLogin />
      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-9">
          <div className="w-full lg:w-1/4">
            <span className="font-['IBM_Plex_Mono'] text-xs tracking-[1px] text-(--font-color-gray-light) font-medium">COMMUNITY INTAKE</span>
            <h2 className="font-['Fraunces'] mt-2 text-2xl font-semibold text-(--font-color-black)">Report an Issue</h2>
            <span className="font-['Public_Sans'] mt-2 block text-sm leading-[1.4] text-(--font-color-gray)">Public civic reporting for Indonesian municipal services.</span>
            <div className="mt-3 flex flex-col gap-1">
              <span className="button-flow-transparent flex items-center gap-3 rounded-full px-3 py-3 text-(--font-color-gray-light)">
                <span className="font-['IBM_Plex_Mono'] text-xs">01</span>
                <span className="font-['Public_Sans'] text-sm">Topic</span>
                <img className="ml-auto h-4 w-4" src="/icons/i-check-green.svg" alt="Icon Check" />
              </span>
              <span className="button-flow-transparent flex items-center gap-3 rounded-full px-3 py-3 text-(--font-color-gray-light)">
                <span className="font-['IBM_Plex_Mono'] text-xs">02</span>
                <span className="font-['Public_Sans'] text-sm">Location</span>
                <img className="ml-auto h-4 w-4" src="/icons/i-check-green.svg" alt="Icon Check" />
              </span>
              <span className="button-flow-green flex items-center gap-3 rounded-full bg-(--bg-color-green) px-3 py-3 text-(--font-color-white)">
                <span className="font-['IBM_Plex_Mono'] text-xs">03</span>
                <span className="font-['Public_Sans'] text-sm">Proof</span>
              </span>
              <span className="button-flow-transparent flex items-center gap-3 rounded-full px-3 py-3 text-(--font-color-gray-light)">
                <span className="font-['IBM_Plex_Mono'] text-xs">04</span>
                <span className="font-['Public_Sans'] text-sm">Review & Send</span>
              </span>
            </div>
            <div className="mt-3 rounded-xl border border-dashed border-(--border-color-gray-light) bg-(--bg-color-white) p-3">
              <span className="font-['Public_Sans'] flex items-center gap-2 text-xs font-semibold text-(--font-color-black)">
                <img src="/icons/i-shield.svg" alt="Icon Shield" />Independent Verification
              </span>
              <p className="font-['Public_Sans'] mt-2 text-xs leading-[1.7] text-(--font-color-gray-light)">Our verification desk checks each report and routes it to the municipal agency (Bina Marga, PAM JAYA, Dishub, DLH, Satpol PP, Citata). Resolution timestamps are tracked publicly.</p>
            </div>
            <Link to="/live-feed" className="font-['Public_Sans'] mt-3 block text-sm font-semibold text-(--font-color-green) transition-colors hover:text-(--font-color-black)">Cancel and return to feed</Link>
          </div>
          <div className="w-full rounded-2xl border border-(--border-color-gray-light) bg-(--bg-color-white) p-4 sm:p-5 md:p-7.5 lg:w-3/4">
            <div className="pb-3">
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">STEP 03 OF 04</span>
              <h1 className="font-['Fraunces'] mt-1 text-2xl font-semibold text-(--font-color-black)">Attach evidence</h1>
              <span className="font-['Public_Sans'] mt-1 block text-sm text-(--font-color-gray)">Reports with photographic proof or audio notes are prioritized by field dispatchers.</span>
            </div>
            <div className="py-3">
              <div className="flex flex-col items-center rounded-xl border border-dashed border-(--border-color-gray-light) bg-(--bg-color-white) px-4 py-5 text-center sm:px-6">
                <img src="/icons/i-upload-green.svg" alt="Icon Upload" className="h-8 w-8" />
                <span className="font-['Public_Sans'] mt-3 text-sm font-medium text-(--font-color-black)">Upload evidence files or use camera simulation</span>
                <span className="font-['Public_Sans'] mt-1 text-xs text-(--font-color-gray-light)">Images, audio voice notes, inspection video clips (JPG, MP4, M4A)</span>
                <span className="font-['Public_Sans'] mt-1 text-xs text-(--font-color-green)">Maximum 3 files · 1 MB per file</span>
                <input id="capture-photo" type="file" accept="image/*" capture="environment" multiple onChange={handleFileUpload} className="hidden" />
                <input id="record-audio" type="file" accept="audio/*" multiple onChange={handleFileUpload} className="hidden" />
                <input id="attach-video" type="file" accept="video/*" multiple onChange={handleFileUpload} className="hidden" />
                <div className="mt-2 flex flex-wrap justify-center gap-2 font-['Public_Sans']">
                  <label htmlFor="capture-photo" className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:px-4">
                    <img src="/icons/i-camera-black.svg" alt="Icon Camera" />Capture Photo
                  </label>
                  <label htmlFor="record-audio" className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:px-4">
                    <img src="/icons/i-record-black.svg" alt="Icon Record" />Record Audio Memo
                  </label>
                  <label htmlFor="attach-video" className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:px-4">
                    <img src="/icons/i-video-black.svg" alt="Icon Video" />Attach Video Clip
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">ATTACHED EVIDENCE ({evidence.length})</span>
                  <span className="font-['Public_Sans'] text-xs text-(--font-color-green)">Click any card to inspect</span>
                </div>
                {reportError && (
                  <p className="mt-2 text-xs text-red-600">{reportError}</p>
                )}
                {evidence.length === 0 ? (
                  <div className="mt-2 rounded-xl border border-dashed border-(--border-color-gray-light) p-6 text-center">
                    <span className="font-['Public_Sans'] text-sm text-(--font-color-gray-light)">No evidence files attached yet.</span>
                  </div>
                ) : (
                  <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {evidence.map((file) => (
                      <div key={file.id} className="overflow-hidden rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white)">
                        {file.type.startsWith("image/") && (
                          <img src={file.data} alt={file.name} className="aspect-video w-full object-cover" />
                        )}
                        {file.type.startsWith("audio/") && (
                          <div className="flex aspect-video w-full items-center justify-center bg-(--bg-color-body) p-4">
                            <audio src={file.data} controls className="w-full" />
                          </div>
                        )}
                        {file.type.startsWith("video/") && (
                          <video src={file.data} controls className="aspect-video w-full bg-black object-contain" />
                        )}
                        <div className="p-3">
                          <span className="font-['Public_Sans'] flex items-center justify-between gap-2 text-xs font-medium text-(--font-color-black)">
                            <span className="min-w-0 break-all">{file.name}</span>
                            <button type="button" onClick={() => handleRemoveEvidence(file.id)} className="shrink-0 cursor-pointer rounded-full border border-transparent p-1 transition-colors hover:border-(--border-color-red) hover:bg-(--bg-color-red-light)" aria-label={`Remove ${file.name}`}>
                              <img src="/icons/i-trashbin.svg" alt="Icon Trashbin" className="h-4 w-4" />
                            </button>
                          </span>
                          <span className="font-['IBM_Plex_Mono'] mt-1 block text-xs text-(--font-color-gray-light)">{file.type.split("/")[0].toUpperCase()} · {formatFileSize(file.size)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-(--border-color-gray-light) pt-3">
              <Link to="/user/location" className="font-['Public_Sans'] flex items-center gap-2 rounded-full border border-(--border-color-gray) px-4 py-2 text-sm font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">
                <img src="/icons/i-arrow-left.svg" alt="Icon Arrow Left" />Back
              </Link>
              <Link to="/user/review" className="font-['Public_Sans'] flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-5 py-2.5 text-sm font-semibold text-(--font-color-white) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">
                Continue<img src="/icons/i-arrow-right.svg" alt="Icon Arrow Right" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
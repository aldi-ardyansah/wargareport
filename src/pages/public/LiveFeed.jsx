import { useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import NavPublic from "../../components/NavPublic";
import Footer from "../../components/Footer";

function LiveFeed() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [photosOnly, setPhotosOnly] = useState(false);

  const reports = useSelector((state) => state.report.reports);

  const categories = [
    { label: `All Issues (${reports.length})`, value: "All", icon: null },
    { label: "Roads & Transit", value: "Roads & Transit", icon: "i-warning.svg" },
    { label: "Water & Sewage", value: "Water & Sewage", icon: "i-water.svg" },
    { label: "Street Lighting", value: "Street Lighting", icon: "i-lighting.svg" },
    { label: "Sanitation & Waste", value: "Sanitation & Waste", icon: "i-trashbin.svg" },
    { label: "Public Parks & Trees", value: "Public Parks & Trees", icon: "i-tree.svg" },
    { label: "Noise & Disturbance", value: "Noise & Disturbance", icon: "i-speaker.svg" },
    { label: "Building & Zoning", value: "Building & Zoning", icon: "i-building.svg" }
  ];

  const statuses = ["All", "Submitted", "Received", "In review", "Assigned", "Awaiting your info", "Resolved", "Closed"];

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "submitted":
        return {
          icon: "i-clock.svg",
          className: "border-(--border-color-gray) bg-(--bg-color-gray) text-(--font-color-gray)"
        };

      case "received":
        return {
          icon: "i-inbox.svg",
          className: "border-(--border-color-green-light) bg-(--bg-color-green-light) text-(--font-color-green)"
        };

      case "in review":
        return {
          icon: "i-search.svg",
          className: "border-(--border-color-orange-light) bg-(--bg-color-orange-light) text-(--font-color-orange)"
        };

      case "assigned":
        return {
          icon: "i-user-check.svg",
          className: "border-(--border-color-blue-light) bg-(--bg-color-blue-light) text-(--font-color-blue)"
        };

      case "awaiting your info":
        return {
          icon: "i-clock.svg",
          className: "border-(--border-color-orange-light) bg-(--bg-color-orange-light) text-(--font-color-orange)"
        };

      case "resolved":
        return {
          icon: "i-check-circle.svg",
          className: "border-(--border-color-green-light) bg-(--bg-color-green-light) text-(--font-color-green)"
        };

      case "closed":
        return {
          icon: "i-check-circle.svg",
          className: "border-(--border-color-gray) bg-(--bg-color-gray) text-(--font-color-gray)"
        };

      default:
        return {
          icon: "i-clock.svg",
          className: "border-(--border-color-gray) bg-(--bg-color-gray) text-(--font-color-gray)"
        };
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    });
  };

  const publicReports = [...reports].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const filteredReports = publicReports.filter((report) => {
    const status = report.status || "Submitted";
    const category = report.category?.name || "";
    const agency = report.category?.bureau || "";
    const location = report.location?.address || "";

    const matchesSearch = [
      report.reference,
      agency,
      report.title,
      location,
      category,
      status
    ].some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    );

    const matchesCategory =
      selectedCategory === "All" || category === selectedCategory;

    const matchesStatus =
      selectedStatus === "All" || status === selectedStatus;

    const hasPhoto = (report.evidence || []).some((file) =>
      file.type?.startsWith("image/")
    );

    const matchesPhotos = !photosOnly || hasPhoto;

    return matchesSearch && matchesCategory && matchesStatus && matchesPhotos;
  });

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavPublic />
      <main className="mx-auto mt-10 w-[90%] px-4 md:px-9">
        <div className="flex flex-col gap-6 pt-10 md:pt-12">
          <div className="flex flex-col gap-3">
            <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-wide text-(--font-color-gray-light)">PUBLIC INCIDENT REGISTRY</span>
            <h1 className="font-['Fraunces'] text-3xl font-semibold text-(--font-color-black) sm:text-4xl">Community Reports & Fixes</h1>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <p className="max-w-150 text-sm text-(--font-color-gray)">Open incident feed in Jakarta and surrounding urban regions. Public visitors may browse; sign in to interact.</p>
              <div className="flex items-center self-start rounded-full border border-(--border-color-gray) bg-(--bg-color-white) p-1">
                <div className="flex items-center gap-2 rounded-full bg-(--font-color-green) px-4 py-2 text-xs font-semibold text-white">
                  <img className="h-4 w-4 shrink-0" src="/icons/i-list.svg" alt="Icon List" />
                  Feed
                </div>
                <div className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs text-(--font-color-gray) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">
                  <img className="h-4 w-4 shrink-0" src="/icons/i-map.svg" alt="Icon Map" />
                  Map
                </div>
              </div>
            </div>
          </div>
          <div className="flex w-full max-w-110 items-center gap-3 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-3 transition-colors focus-within:border-(--border-color-green)">
            <img className="h-4 w-4 shrink-0" src="/icons/i-search-gray.svg" alt="Icon Search" />
            <input className="w-full min-w-0 bg-transparent text-xs text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light)" type="text" placeholder="Search by street name, complaint ID, or keyword..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <label key={category.value} className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 text-xs text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) has-checked:border-(--font-color-green) has-checked:bg-(--font-color-green) has-checked:font-semibold has-checked:text-white sm:px-4">
                <input className="hidden" type="radio" name="category" checked={selectedCategory === category.value} onChange={() => setSelectedCategory(category.value)} />
                {category.icon && <img className="h-4 w-4 shrink-0" src={`/icons/${category.icon}`} alt="" />}
                {category.label}
              </label>
            ))}
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white) p-1 sm:rounded-full">
              <span className="px-3 py-2 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">STATUS:</span>
              {statuses.map((status) => (
                <label key={status} className="cursor-pointer rounded-full px-3 py-2 text-xs text-(--font-color-gray) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) has-checked:bg-(--font-color-green) has-checked:font-semibold has-checked:text-white sm:px-4">
                  <input className="hidden" type="radio" name="status" checked={selectedStatus === status} onChange={() => setSelectedStatus(status)} />
                  {status}
                </label>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-start rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-3 text-xs text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">
              <input className="h-4 w-4 accent-(--font-color-green)" type="checkbox" checked={photosOnly} onChange={(e) => setPhotosOnly(e.target.checked)} />
              With photos/proof only
            </label>
          </div>
        </div>
        <article className="mt-6 flex flex-col overflow-hidden rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white)">
          {filteredReports.length > 0 ? (
            filteredReports.map((report, index) => {
              const statusStyle = getStatusStyle(report.status);
              const imageEvidence = (report.evidence || []).find((file) =>
                file.type?.startsWith("image/")
              );

              return (
                <div key={report.id} className={`flex flex-col items-start gap-3 px-3 py-4 sm:px-4 md:flex-row md:items-center md:gap-3 ${index !== filteredReports.length - 1 ? "border-b border-(--border-color-gray)" : ""}`}>
                  {imageEvidence ? (
                    <img className="h-20 w-20 shrink-0 rounded-xl object-cover" src={imageEvidence.data} alt={imageEvidence.name} />
                  ) : (
                    <div className="hidden h-20 w-20 shrink-0 md:block"></div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${statusStyle.className}`}>
                        <img className="h-4 w-4 shrink-0" src={`/icons/${statusStyle.icon}`} alt="" />{report.status || "Submitted"}
                      </span>
                      <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">{report.reference}</span>
                      <span className="text-xs text-(--font-color-gray-light)">·</span>
                      <span className="wrap-break-words text-xs font-semibold text-(--font-color-black)">{report.category?.bureau || "-"}</span>
                    </div>
                    <span className={`text-sm font-semibold leading-normal ${report.status === "Submitted" ? "text-(--font-color-green)" : "text-(--font-color-black)"}`}>{report.title}</span>
                    <div className="flex flex-wrap items-center gap-1 text-xs leading-normal text-(--font-color-gray-light)">
                      <img className="h-3 w-3 shrink-0" src="/icons/i-map-pin.svg" alt="Icon Map Pin" width="12" height="12" />
                      <span>{report.location?.address || "-"}</span>
                      <span>·</span>
                      <span>{report.category?.name || "-"}</span>
                    </div>
                  </div>
                  <div className="flex w-full shrink-0 flex-wrap items-center gap-3 md:w-auto md:pl-2">
                    <span className="flex items-center gap-1 rounded-full border border-(--border-color-gray) px-3 py-2 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">
                      <img className="h-4 w-4 shrink-0" src="/icons/i-thumbs-up.svg" alt="Icon Thumbs Up" />0
                    </span>
                    <span className="flex items-center gap-1 rounded-full border border-(--border-color-gray) px-3 py-2 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">
                      <img className="h-4 w-4 shrink-0" src="/icons/i-list-green.svg" alt="Icon List" />{(report.evidence || []).length} proof
                    </span>
                    <span className="whitespace-nowrap font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">{formatDate(report.createdAt)}</span>
                    <Link className="flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold text-(--font-color-green) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)" to={`/detail-report/${report.id}`}>
                      Track
                      <img className="h-4 w-4 shrink-0" src="/icons/i-arrow-right-green.svg" alt="Icon Arrow Right" />
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
              <h2 className="font-['Fraunces'] text-xl font-semibold text-(--font-color-black)">No reports found</h2>
              <p className="text-xs text-(--font-color-gray-light)">Try changing your search keyword or filters.</p>
            </div>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}

export default LiveFeed;
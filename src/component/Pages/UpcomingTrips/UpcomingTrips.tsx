import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import APIService from "../../../Services/APIService";
import { createPortal } from "react-dom";

interface IUpcomingTrip {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
  tripItinerary: string | null;
}

type FilterType = "All Trips" | "In Planning" | "Ready";

const themes = [
  {
    icon: "🏔️",
    background: "from-[#403052] to-[#201b31]",
    accent: "#C5A3FF",
  },
  {
    icon: "🏝️",
    background: "from-[#254442] to-[#172b2b]",
    accent: "#9AD7C0",
  },
  {
    icon: "🏙️",
    background: "from-[#35405c] to-[#20273b]",
    accent: "#A9B9FF",
  },
  {
    icon: "🌲",
    background: "from-[#394936] to-[#202b24]",
    accent: "#B6D69B",
  },
];

const UpcomingTrips: React.FC = () => {
  const navigate = useNavigate();

  const userDetails = useSelector((state: any) => state.userDetails);
  const userID = userDetails?.userID;

  const [trips, setTrips] = useState<IUpcomingTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All Trips");
  const [selectedTrip, setSelectedTrip] = useState<IUpcomingTrip | null>(null);
  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const fetchTrips = async () => {
      if (!userID) {
        setTrips([]);
        setLoading(false);
        return;
      }

      try {
        const apiService = new APIService();

        const response = await apiService.getRequest("/trip/fetchTripIDs", {
          userId: userID,
        });

        if (response?.success && Array.isArray(response.data)) {
          setTrips(response.data);
        } else {
          setError("Unable to load your trips.");
        }
      } catch (err) {
        console.error("Error fetching trips:", err);
        setError("Something went wrong while loading your trips.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [userID]);
  useEffect(() => {
    if (!selectedTrip) return;

    const previousOverflow = document.body.style.overflow;

    // Prevent the page behind the modal from scrolling.
    document.body.style.overflow = "hidden";

    return () => {
        document.body.style.overflow = previousOverflow;
    };
}, [selectedTrip]);
useEffect(() => {
    if (selectedTrip) {
        modalScrollRef.current?.scrollTo({
            top: 0,
            behavior: "auto"
        });
    }
}, [selectedTrip?.id]);

  const isReady = (trip: IUpcomingTrip) => {
    return Boolean(trip.tripItinerary);
  };

  const readyCount = trips.filter(isReady).length;
  const planningCount = trips.length - readyCount;

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const matchesSearch = (trip.name || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All Trips" ||
        (activeFilter === "Ready" && isReady(trip)) ||
        (activeFilter === "In Planning" && !isReady(trip));

      return matchesSearch && matchesFilter;
    });
  }, [trips, search, activeFilter]);

  const formatDate = (date: string | null) => {
    if (!date) return "Not selected";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getDuration = (start: string | null, end: string | null) => {
    if (!start || !end) return "Dates not selected";

    const startDate = new Date(start);
    const endDate = new Date(end);

    const days =
      Math.round(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;

    return days > 0 ? `${days} days` : "Dates not selected";
  };

  const getProgress = (trip: IUpcomingTrip) => {
    if (trip.tripItinerary) return 100;
    if (trip.startDate && trip.endDate) return 60;
    if (trip.budget) return 30;
    return 15;
  };


  const parseItinerary = (trip: IUpcomingTrip) => {
    if (!trip.tripItinerary) return null;

    try {
        return JSON.parse(trip.tripItinerary);
    } catch (error) {
        console.error("Unable to parse itinerary:", error);
        return null;
    }
};


  return (
    <div className="min-h-screen bg-[#04080f] px-5 py-8 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-[#B99AFF]">
              Your travel journal
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Every trip has a story ✨
            </h1>

            <p className="mt-2 text-sm text-gray-400 sm:text-base">
              Your adventures, all in one place. Pick up where you left off.
            </p>
          </div>

          <button
            onClick={() => navigate("/chat")}
            className="rounded-xl border border-[#B99AFF]/50 bg-[#241b35] px-5 py-3 text-sm font-semibold text-[#D5BEFF] transition hover:bg-[#34254b]"
          >
            + Plan a new trip
          </button>
        </div>


{/* Your adventures, search and filters */}

{/* Your adventures, search and filters */}
<div className="mb-8 mt-10 flex w-full flex-col gap-4 md:flex-row md:items-center">

    {/* Left side: Heading */}
    <h2 className="shrink-0 text-2xl font-semibold">
        Your adventures
    </h2>

    {/* Right side: Search and filters */}
    <div className="ml-auto flex w-full min-w-0 flex-wrap items-center justify-end gap-2 md:w-auto md:flex-nowrap">

        <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your trips..."
            className="h-12 w-56 shrink-0 rounded-xl border border-white/10 bg-[#18191d] px-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#B99AFF]"
        />

        <div className="flex shrink-0 items-center gap-2">
            {(["All Trips", "In Planning", "Ready"] as FilterType[]).map((filter) => (
                <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`h-12 whitespace-nowrap rounded-xl px-4 text-xs font-medium transition ${
                        activeFilter === filter
                            ? "bg-[#34264a] text-[#D5BEFF] ring-1 ring-[#B99AFF]/40"
                            : "border border-white/10 bg-[#18191d] text-gray-400 hover:text-white"
                    }`}
                >
                    {filter}
                </button>
            ))}
        </div>
    </div>
</div>

        {/* Loading and error states */}
        {loading ? (
          <div className="flex flex-col items-center py-24 text-gray-400">
            <div className="mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#B99AFF] border-t-transparent" />
            Loading your adventures...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-400/20 bg-[#18191d] p-8 text-center text-red-300">
            {error}
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#18191d] px-6 py-16 text-center">
            <div className="mb-4 text-5xl">🌍</div>

            <h3 className="text-xl font-semibold">
              {trips.length === 0
                ? "Your next adventure starts here!"
                : "No matching adventures"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-400">
              {trips.length === 0
                ? "You haven't planned any trips yet. Let's turn your travel dreams into reality."
                : "Try another search or select a different filter."}
            </p>

            {trips.length === 0 && (
              <button
                onClick={() => navigate("/chat")}
                className="mt-6 rounded-xl bg-[#A77BEB] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9262D6]"
              >
                Start planning ✨
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">
            {filteredTrips.map((trip) => {
              const index = trips.findIndex((item) => item.id === trip.id);
              const theme = themes[index % themes.length];
              const ready = isReady(trip);
              const progress = getProgress(trip);

              return (
                <div
                  key={trip.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#18191d] transition duration-300 hover:-translate-y-1 hover:border-[#B99AFF]/50 hover:shadow-[0_12px_40px_rgba(155,110,220,0.10)]"
                >
                  {/* Destination banner */}
                  <div
                    className={`relative flex h-44 flex-col justify-between overflow-hidden bg-gradient-to-br ${theme.background} p-5`}
                  >
                    <div className="absolute -right-5 -top-10 text-[150px] opacity-10 transition duration-500 group-hover:scale-110">
                      {theme.icon}
                    </div>

                    <div className="relative flex items-center justify-between">
                      <span
                        className={`rounded-full border border-white/20 bg-black/20 px-3 py-1 text-[10px] font-semibold tracking-wider ${
                          ready ? "text-green-200" : "text-purple-200"
                        }`}
                      >
                        {ready ? "✓ ITINERARY READY" : "✦ IN PLANNING"}
                      </span>

                      <span className="text-3xl">{theme.icon}</span>
                    </div>

                    <div className="relative">
                      <h3 className="text-2xl font-bold">
                        {trip.name || "Untitled Adventure"}
                      </h3>
                      <p className="mt-1 text-sm text-white/70">
                        {getDuration(trip.startDate, trip.endDate)}
                      </p>
                    </div>
                  </div>

                  {/* Trip information */}
                  <div className="p-5">
                    <div className="mb-5 grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-1 text-xs text-gray-500">START DATE</p>
                        <p className="text-sm font-medium">
                          {formatDate(trip.startDate)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">END DATE</p>
                        <p className="text-sm font-medium">
                          {formatDate(trip.endDate)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">BUDGET</p>
                        <p className="text-sm font-medium">
                          {trip.budget != null
                            ? `₹${trip.budget.toLocaleString("en-IN")}`
                            : "Not set"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">STATUS</p>
                        <p
                          className="text-sm font-medium"
                          style={{ color: theme.accent }}
                        >
                          {ready ? "Ready to go" : "In progress"}
                        </p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mb-5">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-gray-400">Planning progress</span>
                        <span style={{ color: theme.accent }}>{progress}%</span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded-full bg-[#303036]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: theme.accent,
                          }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => navigate(`/chat/${trip.id}`)}
                        className="flex-1 rounded-xl bg-[#A77BEB] px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#9262D6]"
                      >
                        {ready ? "Continue Chat" : "Continue Planning"} →
                      </button>

                      <button
                        onClick={() => setSelectedTrip(trip)}
                        className="rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold text-gray-300 transition hover:border-[#B99AFF] hover:bg-[#29213A] hover:text-white"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      


{/* Trip Details Modal */}
{selectedTrip &&
    createPortal(
        <div
            onClick={() => setSelectedTrip(null)}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 99999,
                display: "grid",
                placeItems: "center",
                padding: "16px",
                background: "rgba(0,0,0,0.82)",
                backdropFilter: "blur(10px)"
            }}
        >
            {/* Modal container: Header / Scroll area / Footer */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="trip-modal-title"
                onClick={(e) => e.stopPropagation()}
                style={{
                    display: "grid",
                    gridTemplateRows: "auto minmax(0, 1fr) auto",
                    width: "100%",
                    maxWidth: "760px",
                    height: "min(88vh, 850px)",
                    minHeight: 0,
                    overflow: "hidden",
                    border: "1px solid #343746",
                    borderRadius: "18px",
                    background: "#10141e",
                    color: "#ffffff",
                    boxShadow: "0 25px 80px rgba(0,0,0,0.65)"
                }}
            >
                {/* HEADER - Fixed */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "16px",
                        padding: "18px 24px",
                        borderBottom: "1px solid #303442",
                        background: "#10141e"
                    }}
                >
                    <div style={{ minWidth: 0 }}>
                        <p
                            style={{
                                margin: 0,
                                color: "#B99AFF",
                                fontSize: "10px",
                                fontWeight: 700,
                                letterSpacing: "2px"
                            }}
                        >
                            YOUR ADVENTURE
                        </p>

                        <h2
                            id="trip-modal-title"
                            style={{
                                margin: "5px 0 0",
                                color: "#ffffff",
                                fontSize: "20px",
                                fontWeight: 700,
                                lineHeight: 1.4
                            }}
                        >
                            {selectedTrip.name || "Untitled Trip"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSelectedTrip(null)}
                        aria-label="Close modal"
                        style={{
                            flexShrink: 0,
                            width: "36px",
                            height: "36px",
                            border: "none",
                            borderRadius: "9px",
                            background: "#252a37",
                            color: "#ffffff",
                            fontSize: "24px",
                            cursor: "pointer"
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* SCROLLABLE MIDDLE SECTION */}
                <div
                    ref={modalScrollRef}
                    style={{
                        minHeight: 0,
                        overflowY: "auto",
                        overflowX: "hidden",
                        padding: "20px 24px",
                        overscrollBehavior: "contain",
                        scrollbarWidth: "thin",
                        scrollbarColor: "#8065a8 #171b25",
                        WebkitOverflowScrolling: "touch"
                    }}
                >
                    {/* Travel dates and budget */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: "12px",
                            marginBottom: "24px"
                        }}
                    >
                        <div
                            style={{
                                padding: "14px",
                                borderRadius: "12px",
                                background: "#1b202b"
                            }}
                        >
                            <p style={{ margin: 0, color: "#a1a1aa", fontSize: "12px" }}>
                                Travel dates
                            </p>

                            <p style={{ margin: "8px 0 0", color: "#ffffff", fontSize: "14px", fontWeight: 600 }}>
                                {formatDate(selectedTrip.startDate)}
                            </p>

                            <p style={{ margin: "3px 0 0", color: "#ffffff", fontSize: "14px", fontWeight: 600 }}>
                                {formatDate(selectedTrip.endDate)}
                            </p>
                        </div>

                        <div
                            style={{
                                padding: "14px",
                                borderRadius: "12px",
                                background: "#1b202b"
                            }}
                        >
                            <p style={{ margin: 0, color: "#a1a1aa", fontSize: "12px" }}>
                                Budget
                            </p>

                            <p style={{ margin: "10px 0 0", color: "#ffffff", fontSize: "20px", fontWeight: 700 }}>
                                {selectedTrip.budget != null
                                    ? `₹${selectedTrip.budget.toLocaleString("en-IN")}`
                                    : "Not set"}
                            </p>
                        </div>
                    </div>

                    {/* Itinerary */}
                    {(() => {
                        const itinerary = parseItinerary(selectedTrip);

                        if (!itinerary) {
                            return (
                                <p style={{ color: "#d1d5db", fontSize: "14px" }}>
                                    No saved itinerary available.
                                </p>
                            );
                        }

                        return (
                            <div>
                                <h3
                                    style={{
                                        margin: "0 0 10px",
                                        color: "#ffffff",
                                        fontSize: "18px",
                                        fontWeight: 700
                                    }}
                                >
                                    {itinerary.itineraryTitle || "Your Itinerary"}
                                </h3>

                                {itinerary.message && (
                                    <p
                                        style={{
                                            margin: "0 0 20px",
                                            color: "#c4c9d4",
                                            fontSize: "13px",
                                            lineHeight: 1.7
                                        }}
                                    >
                                        {itinerary.message}
                                    </p>
                                )}

                                {/* Day cards */}
                                {Array.isArray(itinerary.days) &&
                                    itinerary.days.map((day: any, index: number) => (
                                        <div
                                            key={day.day ?? index}
                                            style={{
                                                marginBottom: "14px",
                                                padding: "16px",
                                                border: "1px solid #303442",
                                                borderRadius: "13px",
                                                background: "#191e29"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "12px",
                                                    marginBottom: "16px"
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        display: "grid",
                                                        placeItems: "center",
                                                        width: "30px",
                                                        height: "30px",
                                                        flexShrink: 0,
                                                        borderRadius: "8px",
                                                        background: "#34264a",
                                                        color: "#D5BEFF",
                                                        fontWeight: 700,
                                                        fontSize: "13px"
                                                    }}
                                                >
                                                    {day.day ?? index + 1}
                                                </span>

                                                <h4
                                                    style={{
                                                        margin: 0,
                                                        color: "#ffffff",
                                                        fontSize: "14px",
                                                        fontWeight: 700
                                                    }}
                                                >
                                                    {day.title || `Day ${index + 1}`}
                                                </h4>
                                            </div>

                                            <div style={{ display: "grid", gap: "16px" }}>
                                                {Array.isArray(day.activities) &&
                                                    day.activities.map(
                                                        (activity: any, activityIndex: number) => (
                                                            <div
                                                                key={activityIndex}
                                                                style={{
                                                                    paddingLeft: "12px",
                                                                    borderLeft: "2px solid #A77BEB"
                                                                }}
                                                            >
                                                                <div
                                                                    style={{
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        justifyContent: "space-between",
                                                                        gap: "8px"
                                                                    }}
                                                                >
                                                                    <span
                                                                        style={{
                                                                            color: "#C5A3FF",
                                                                            fontSize: "12px",
                                                                            fontWeight: 700
                                                                        }}
                                                                    >
                                                                        {activity.time || "Activity"}
                                                                    </span>

                                                                    {activity.crowded?.level && (
                                                                        <span
                                                                            style={{
                                                                                padding: "4px 9px",
                                                                                borderRadius: "20px",
                                                                                background: "#303442",
                                                                                color: "#e5e7eb",
                                                                                fontSize: "10px",
                                                                                whiteSpace: "nowrap"
                                                                            }}
                                                                        >
                                                                            {activity.crowded.level} crowd
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <h5
                                                                    style={{
                                                                        margin: "6px 0 0",
                                                                        color: "#ffffff",
                                                                        fontSize: "14px",
                                                                        fontWeight: 700
                                                                    }}
                                                                >
                                                                    {activity.placeName || "Activity"}
                                                                </h5>

                                                                {activity.description && (
                                                                    <p
                                                                        style={{
                                                                            display: "-webkit-box",
                                                                            WebkitLineClamp: 2,
                                                                            WebkitBoxOrient: "vertical",
                                                                            overflow: "hidden",
                                                                            margin: "5px 0 0",
                                                                            color: "#c4c9d4",
                                                                            fontSize: "12px",
                                                                            lineHeight: 1.6
                                                                        }}
                                                                    >
                                                                        {activity.description}
                                                                    </p>
                                                                )}

                                                                {activity.coordinates?.latitude != null &&
                                                                    activity.coordinates?.longitude != null && (
                                                                        <a
                                                                            href={`https://www.google.com/maps?q=${activity.coordinates.latitude},${activity.coordinates.longitude}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            style={{
                                                                                display: "inline-block",
                                                                                marginTop: "7px",
                                                                                color: "#C5A3FF",
                                                                                fontSize: "12px",
                                                                                fontWeight: 600,
                                                                                textDecoration: "none"
                                                                            }}
                                                                        >
                                                                            View map →
                                                                        </a>
                                                                    )}
                                                            </div>
                                                        )
                                                    )}
                                            </div>
                                        </div>
                                    ))}

                                {/* Travel tips */}
                                {Array.isArray(itinerary.travelTips) &&
                                    itinerary.travelTips.length > 0 && (
                                        <div
                                            style={{
                                                marginTop: "18px",
                                                padding: "16px",
                                                border: "1px solid #49365f",
                                                borderRadius: "12px",
                                                background: "#241b35"
                                            }}
                                        >
                                            <h4
                                                style={{
                                                    margin: "0 0 12px",
                                                    color: "#ffffff",
                                                    fontSize: "14px",
                                                    fontWeight: 700
                                                }}
                                            >
                                                ✨ Travel Tips
                                            </h4>

                                            <ul
                                                style={{
                                                    margin: 0,
                                                    paddingLeft: "18px",
                                                    color: "#e0dce8",
                                                    fontSize: "12px",
                                                    lineHeight: 1.8
                                                }}
                                            >
                                                {itinerary.travelTips.map(
                                                    (tip: string, index: number) => (
                                                        <li key={index}>{tip}</li>
                                                    )
                                                )}
                                            </ul>
                                        </div>
                                    )}
                            </div>
                        );
                    })()}
                </div>

                {/* FOOTER - Fixed */}
                <div
                    style={{
                        padding: "14px 24px",
                        borderTop: "1px solid #303442",
                        background: "#10141e"
                    }}
                >
                    <button
                        type="button"
                        onClick={() => navigate(`/chat/${selectedTrip.id}`)}
                        style={{
                            width: "100%",
                            padding: "13px",
                            border: "none",
                            borderRadius: "11px",
                            background: "#A77BEB",
                            color: "#ffffff",
                            fontSize: "14px",
                            fontWeight: 700,
                            cursor: "pointer"
                        }}
                    >
                        Open this trip →
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )}



    </div>
  );
};

export default UpcomingTrips;

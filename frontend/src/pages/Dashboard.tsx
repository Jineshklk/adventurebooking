import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosInstance";
import Header from "../components/Header";

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]         = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [cancelling, setCancelling]     = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api
      .get(`/bookings/user/${user.email}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBookings(res.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleCancel = async (bookingId: string) => {
    setCancelling(bookingId);
    try {
      await api.patch(
        `/bookings/${bookingId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Update status locally — no need to re-fetch
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: "CANCELLED" } : b
        )
      );
    } catch (err: any) {
      alert(err?.response?.data?.error || "Could not cancel booking.");
    } finally {
      setCancelling(null);
      setCancelTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Bookings</h1>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100"
          >
            Sign out
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <p className="text-gray-500">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No bookings yet.</p>
            <button
              onClick={() => navigate("/")}
              className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700"
            >
              Explore experiences
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b: any) => (
              <div
                key={b._id}
                className={`bg-white rounded-xl shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  b.status === "CANCELLED" ? "opacity-60" : ""
                }`}
              >
                {/* Booking info */}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-base">{b.experienceTitle}</h2>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        b.status === "CONFIRMED"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-500"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {b.date} · {b.time} · {b.seats}{" "}
                    {b.seats === 1 ? "seat" : "seats"}
                  </p>
                  <p className="text-sm text-gray-500">
                    ₹{b.amountPaid.toLocaleString("en-IN")}
                  </p>
                </div>

                {/* Actions */}
                {b.status === "CONFIRMED" && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() =>
                        navigate(`/reviews/${b.experienceId}`, {
                          state: { experienceTitle: b.experienceTitle },
                        })
                      }
                      className="text-xs px-3 py-2 bg-yellow-400 hover:brightness-95 rounded-lg font-semibold"
                    >
                      Write a Review
                    </button>

                    {/* Cancel — shows inline confirm */}
                    {cancelTarget === b._id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Sure?</span>
                        <button
                          onClick={() => handleCancel(b._id)}
                          disabled={cancelling === b._id}
                          className="text-xs px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold disabled:opacity-60"
                        >
                          {cancelling === b._id ? "Cancelling..." : "Yes, cancel"}
                        </button>
                        <button
                          onClick={() => setCancelTarget(null)}
                          className="text-xs px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setCancelTarget(b._id)}
                        className="text-xs px-3 py-2 border border-red-300 text-red-500 rounded-lg hover:bg-red-50 font-semibold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
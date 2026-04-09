import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosInstance";
import Header from "../components/Header";

function StarRating({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type="button"
          onClick={() => onChange && onChange(star)}
          className={`text-2xl transition ${star <= value ? "text-yellow-400" : "text-gray-300"} ${onChange ? "cursor-pointer hover:text-yellow-300" : "cursor-default"}`}>
          ★
        </button>
      ))}
    </div>
  );
}

export default function Reviews() {
  const { id } = useParams();
  const { state } = useLocation() as any;
  const { user, token } = useAuth();

  const [reviews, setReviews]   = useState<any[]>([]);
  const [rating, setRating]     = useState(5);
  const [comment, setComment]   = useState("");
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState(false);

  const fetchReviews = () => {
    api.get(`/reviews/${id}`)
      .then(res => setReviews(res.data))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, [id]);

  const handleSubmit = async () => {
    if (!comment.trim()) { setError("Please write a comment."); return; }
    setSubmitting(true); setError(null);
    try {
      await api.post("/reviews", { experienceId: id, rating, comment }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComment(""); setRating(5); setSuccess(true);
      fetchReviews();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-1">Reviews</h1>
        <p className="text-gray-500 text-sm mb-6">{state?.experienceTitle || "Experience"}</p>

        {avgRating && (
          <div className="bg-white rounded-xl p-4 shadow-sm mb-6 flex items-center gap-3">
            <span className="text-3xl font-bold text-yellow-400">{avgRating}</span>
            <div>
              <StarRating value={Math.round(Number(avgRating))} />
              <p className="text-xs text-gray-400 mt-1">{reviews.length} review{reviews.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
        )}

        {/* Write a review */}
        {user ? (
          <div className="bg-white rounded-xl p-5 shadow-sm mb-8 space-y-3">
            <h2 className="font-semibold text-sm">Write a review</h2>
            <StarRating value={rating} onChange={setRating} />
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your experience..."
              rows={3}
              className="w-full p-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
            />
            {error   && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-600 text-sm">Review submitted!</p>}
            <button onClick={handleSubmit} disabled={submitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg disabled:opacity-60">
              {submitting ? "Submitting..." : "Submit review"}
            </button>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 text-sm text-yellow-800">
            <a href="/auth/login" className="font-semibold underline">Sign in</a> to leave a review.
          </div>
        )}

        {/* All reviews */}
        {loading ? (
          <p className="text-gray-400 text-sm">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r: any) => (
              <div key={r._id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">{r.userName}</span>
                  <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <StarRating value={r.rating} />
                <p className="text-sm text-gray-600 mt-2">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
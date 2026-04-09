import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";

export default function Result() {
  const { state } = useLocation() as any;
  const navigate = useNavigate();

  const referenceId = state?.reference
    ? String(state.reference).slice(-8).toUpperCase()
    : "BK-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="w-full max-w-md sm:max-w-lg lg:max-w-xl">

          {/* Success icon + heading */}
          <div className="mb-6 sm:mb-8">
            <div className="text-4xl sm:text-5xl lg:text-6xl mb-4 sm:mb-6">🎉</div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 mb-3 sm:mb-4">
              Booking Confirmed
            </h1>
          </div>

          {/* Thank you message */}
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 mb-4 sm:mb-6 leading-relaxed">
            Thank you for your booking!
          </p>

          {/* Booking summary card */}
          <div className="bg-gray-50 rounded-xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 lg:mb-10 text-left space-y-3">
            {state?.experience && (
              <div className="flex justify-between text-sm sm:text-base">
                <span className="text-gray-500">Experience</span>
                <span className="font-medium text-gray-900">{state.experience}</span>
              </div>
            )}
            {state?.date && (
              <div className="flex justify-between text-sm sm:text-base">
                <span className="text-gray-500">Date & Time</span>
                <span className="font-medium text-gray-900">{state.date} · {state.time}</span>
              </div>
            )}
            {state?.quantity && (
              <div className="flex justify-between text-sm sm:text-base">
                <span className="text-gray-500">Seats</span>
                <span className="font-medium text-gray-900">{state.quantity}</span>
              </div>
            )}
            {state?.total && (
              <div className="flex justify-between text-sm sm:text-base">
                <span className="text-gray-500">Amount paid</span>
                <span className="font-medium text-gray-900">
                  ₹{Number(state.total).toLocaleString("en-IN")}
                </span>
              </div>
            )}

            <hr className="border-gray-200" />

            <div className="text-center pt-1">
              <p className="text-xs sm:text-sm text-gray-500 mb-1">Booking reference</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600 break-all">
                {referenceId}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-base sm:text-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              View My Bookings
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 border border-gray-300 text-gray-700 rounded-xl text-base sm:text-lg font-medium transition-all duration-200 hover:bg-gray-50 hover:scale-105 active:scale-95"
            >
              Back to Home
            </button>
          </div>

          {/* Email note */}
          <p className="text-sm text-gray-400 mt-8">
            You will receive a confirmation email shortly with all the details.
          </p>

        </div>
      </div>

      <div className="h-8 sm:h-12 lg:h-16"></div>
    </div>
  );
}
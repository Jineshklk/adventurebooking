// backend/routes/bookingRoutes.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Experience = require("../models/Experience");
const Booking = require("../models/Booking");
const Promo = require("../models/Promo");

// POST /bookings
router.post("/", async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      experienceId,
      date,
      time,
      seats = 1,
      name,
      email,
      phone,
      promoCode
    } = req.body;

    if (!experienceId || !date || !time || !name || !email) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: "Missing required fields" });
    }

    const exp = await Experience.findById(experienceId).session(session);
    if (!exp) throw new Error("Experience not found");

    const slot = exp.slots.find(s => s.date === date && s.time === time);
    if (!slot) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: "Slot not found for selected date/time" });
    }

    if ((slot.bookedSeats || 0) + seats > (slot.totalSeats || 0)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ error: "Not enough seats available" });
    }

    slot.bookedSeats = (slot.bookedSeats || 0) + seats;
    await exp.save({ session });

    const subtotal = exp.price * seats;
    const serviceFee = Math.round(subtotal * 0.05);
    const taxes = Math.round(subtotal * 0.18);
    let discount = 0;

    if (promoCode) {
      const promo = await Promo.findOne({ code: promoCode.toUpperCase() }).session(session);
      if (promo) {
        discount = promo.type === "PERCENT"
          ? Math.round((subtotal * promo.value) / 100)
          : promo.value;
      }
    }

    const amountPaid = subtotal + serviceFee + taxes - discount;

    const booking = new Booking({
      experienceId,
      experienceTitle: exp.title,
      date,
      time,
      seats,
      name,
      email,
      phone,
      promoCode,
      amountPaid,
      status: "CONFIRMED"
    });

    await booking.save({ session });
    await session.commitTransaction();
    session.endSession();

    return res.json({
      success: true,
      bookingId: booking._id,
      experienceTitle: exp.title,
      date,
      time,
      seats,
      amountPaid
    });

  } catch (err) {
    console.error("Booking error:", err);
    try { await session.abortTransaction(); session.endSession(); } catch (e) {}
    return res.status(500).json({ error: err.message || "Server error" });
  }
});

// GET /bookings/user/:email — fetch all bookings for a logged-in user
router.get("/user/:email", async (req, res) => {
  try {
    const bookings = await Booking.find({ email: req.params.email })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error("Fetch bookings error:", err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /bookings/:id/cancel — cancel a booking and restore seats
router.patch("/:id/cancel", async (req, res) => {
  console.log("=== CANCEL ROUTE HIT ===");
  console.log("Raw ID param:", req.params.id);
  console.log("Valid ObjectId:", mongoose.Types.ObjectId.isValid(req.params.id));

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.log("❌ Invalid ObjectId — aborting");
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: "Invalid booking ID" });
    }

    console.log("🔍 Looking up booking in DB...");
    const booking = await Booking.findById(req.params.id).session(session);
    console.log("Booking found:", booking ? "YES" : "NO");

    if (!booking) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: "Booking not found" });
    }

    console.log("Booking status:", booking.status);
    if (booking.status === "CANCELLED") {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ error: "Booking is already cancelled" });
    }

    const exp = await Experience.findById(booking.experienceId).session(session);
    console.log("Experience found:", exp ? "YES" : "NO");

    if (exp) {
      const slot = exp.slots.find(
        s => s.date === booking.date && s.time === booking.time
      );
      console.log("Slot found:", slot ? "YES" : "NO");
      if (slot) {
        slot.bookedSeats = Math.max(0, (slot.bookedSeats || 0) - booking.seats);
        await exp.save({ session });
        console.log("✅ Seats restored");
      }
    }

    booking.status = "CANCELLED";
    await booking.save({ session });
    console.log("✅ Booking marked CANCELLED");

    await session.commitTransaction();
    session.endSession();
    console.log("✅ Transaction committed");

    res.json({ success: true, bookingId: booking._id });

  } catch (err) {
    console.error("❌ Cancel booking error:", err.message);
    console.error(err.stack);
    try { await session.abortTransaction(); session.endSession(); } catch (e) {}
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// GET /bookings/:id — fetch a single booking by its MongoDB _id
// ⚠️ Keep this route LAST — it acts as a catch-all for /:id
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ error: "Invalid booking ID" });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    res.json(booking);
  } catch (err) {
    console.error("Fetch booking error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
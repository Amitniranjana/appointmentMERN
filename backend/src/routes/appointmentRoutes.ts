import { Router, type Response } from "express";
import { isValidObjectId } from "mongoose";
import Appointment from "../models/Appointment.js";
import auth, { type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.use(auth);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Authentication required. Please sign in." });
    }

    const appointments = await Appointment.find({ user: req.userId }).sort({
      date: 1,
      timeSlot: 1,
    });
    return res.status(200).json(appointments);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error.";
    return res.status(500).json({ message });
  }
});

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Authentication required. Please sign in." });
    }

    const { doctorName, date, timeSlot, reason } = req.body;

    if (!doctorName?.trim() || !date?.trim() || !timeSlot?.trim()) {
      return res.status(400).json({
        message: "Doctor name, date, and time slot are required.",
      });
    }

    const normalizedDoctor = doctorName.trim();
    const normalizedDate = date.trim();
    const normalizedSlot = timeSlot.trim();

    const today = new Date().toISOString().slice(0, 10);
    if (normalizedDate < today) {
      return res.status(400).json({
        message: "Appointments cannot be booked for past dates.",
      });
    }

    const existingBooking = await Appointment.findOne({
      doctorName: normalizedDoctor,
      date: normalizedDate,
      timeSlot: normalizedSlot,
    });

    if (existingBooking) {
      return res.status(409).json({
        message: "This time slot is already booked. Please choose another.",
      });
    }

    const appointment = await Appointment.create({
      user: req.userId,
      doctorName: normalizedDoctor,
      date: normalizedDate,
      timeSlot: normalizedSlot,
      reason: reason?.trim() || "",
    });

    return res.status(201).json(appointment);
  } catch (error: unknown) {
    // Handle concurrent duplicate booking caught by the unique index
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return res.status(409).json({
        message: "This time slot is already booked. Please choose another.",
      });
    }

    const message = error instanceof Error ? error.message : "Internal server error.";
    return res.status(500).json({ message });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Authentication required. Please sign in." });
    }

    const { id } = req.params;

    if (typeof id !== "string" || !isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid appointment ID." });
    }

    // Scope deletion to req.userId so users can only cancel their own bookings
    const deleted = await Appointment.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    return res.status(200).json({ message: "Appointment cancelled successfully." });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error.";
    return res.status(500).json({ message });
  }
});

export default router;
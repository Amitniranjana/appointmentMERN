import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IAppointment extends Document {
  user: Types.ObjectId;
  doctorName: string;
  date: string; 
  timeSlot: string;
  reason: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
    },
    doctorName: {
      type: String,
      required: [true, "Doctor name is required."],
      trim: true,
    },
    date: {
      type: String,
      required: [true, "Appointment date is required."],
      trim: true,
    },
    timeSlot: {
      type: String,
      required: [true, "Time slot is required."],
      trim: true,
    },
    reason: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double-booking for the same doctor, date, and time slot
appointmentSchema.index({ doctorName: 1, date: 1, timeSlot: 1 }, { unique: true });

const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", appointmentSchema);

export default Appointment;
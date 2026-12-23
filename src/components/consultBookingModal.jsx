"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
// removed unused postInqueriesData; using bookConsultation instead
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
} from "lucide-react";
import { bookConsultation, getSlotByDate } from "@/apis/consultBookingApi";

export default function ConsultBookingModal({ isOpen, onClose }) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    preferredDate: "",
    preferredTime: "",
    schedule_id: "",
  });
  const [time, setTime] = useState([]);
  useEffect(() => {
    const run = async () => {
      if (!formData.preferredDate) {
        setTime([]);
        return;
      }
      const res = await getSlotByDate(formData.preferredDate);
      if (Array.isArray(res)) {
        setTime(res);
      } else if (res && Array.isArray(res.data)) {
        setTime(res.data);
      } else {
        setTime([]);
      }
    };
    run();
  }, [formData.preferredDate]);
  // console.log(time);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "schedule_id") {
      const selected = time.find((t) => String(t.id) === String(value));
      const display = selected
        ? `${selected.start_time} - ${selected.end_time}`
        : "";
      setFormData((prev) => ({
        ...prev,
        schedule_id: value,
        preferredTime: display,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const nameParts = formData.fullName.split(" ");
    const first_name = nameParts[0] || "";
    const last_name = nameParts.slice(1).join(" ") || "";

    const payload = {
      first_name: first_name,
      last_name: last_name,
      email: formData.email,
      phone: formData.phone,
      type: "online",
      schedule_id: formData.schedule_id || null,
      additional_info: {
        preferred_date: formData.preferredDate,
        preferred_time: formData.preferredTime,
      },
    };

    try {
      const bookingPayload = {
        name: formData.fullName,
        first_name: first_name,
        last_name: last_name,
        email: formData.email,
        phone: formData.phone,
        schedule_id: formData.schedule_id || null,
        meeting_type: "online",
        additional_info: {
          preferred_date: formData.preferredDate,
          preferred_time: formData.preferredTime,
        },
      };

      const response = await bookConsultation(bookingPayload);
      if (
        response &&
        (response.success ||
          response.status === "success" ||
          response.id ||
          response.data)
      ) {
        setIsSubmitted(true);
      } else {
        setError(
          response?.message || "Something went wrong. Please try again.",
        );
      }
    } catch (err) {
      console.error("Submission error:", err);
      setError("Failed to submit. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 bg-slate-950/55 backdrop-blur-md transition-opacity duration-300">
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={handleClose}
      ></div>

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl scale-100 flex-col overflow-hidden rounded-[24px] border border-white/70 bg-white text-slate-900 shadow-[0_30px_90px_-30px_rgba(15,23,42,0.55)] transition-all duration-300">
        <div className="relative flex shrink-0 items-center justify-between overflow-hidden border-b border-white/10 bg-brand-primary px-6 py-5 text-white sm:px-8">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-16 h-36 w-36 rounded-full border-[24px] border-white/10"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">
              PECEDU Global
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Book Consultation
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:rotate-90 hover:bg-white/20"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="scroll-none flex-1 overflow-y-auto bg-[#f8fafc] p-5 text-slate-900 sm:p-7">
          {isSubmitted ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-emerald-50 p-4 rounded-full mb-6 animate-bounce">
                <CheckCircle className="w-16 h-16 text-emerald-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Booking Successful!
              </h3>
              <p className="text-gray-600 max-w-md mb-8">
                Thank you for choosing PECEDU Global,{" "}
                <span className="font-semibold">{formData.fullName}</span>! One
                of our expert consultants will contact you shortly to confirm
                your slot on{" "}
                <span className="font-semibold">{formData.dob}</span>.
              </p>
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-brand-accent hover:bg-brand-primary text-white font-semibold rounded-xl transition duration-300 shadow-md cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,23,42,0.45)]">
                <h4 className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-brand-primary">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary text-xs text-white">
                    1
                  </span>
                  Personal Details
                </h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="John"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                      required
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john.doe@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                      Contact Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+880 17XX XXXXXX"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,23,42,0.45)]">
                <h4 className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-brand-primary">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary text-xs text-white">
                    2
                  </span>
                  Session Schedule
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                      Preferred Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="date"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                      Preferred Time Slot{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        name="schedule_id"
                        value={formData.schedule_id}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                        required
                      >
                        <option value="" disabled>
                          {time && time.length > 0
                            ? "Select a time slot"
                            : "No slots available"}
                        </option>
                        {(Array.isArray(time) ? time : []).map((slot, idx) => (
                          <option key={slot.id ?? idx} value={slot.id}>
                            {slot.start_time} - {slot.end_time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`mt-1 flex w-full items-center justify-center rounded-xl bg-brand-primary py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_14px_28px_-16px_rgba(15,23,42,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-accent hover:shadow-lg ${isSubmitting ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
              >
                {isSubmitting ? "Submitting..." : "Submit Request"}
              </button>
              {error && (
                <p className="text-red-600 text-sm mt-2 text-center">{error}</p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

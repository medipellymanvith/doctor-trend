"use client";

import React, { useState } from "react";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { DISEASES_LIST, LOCATIONS_LIST, MONTH_NAMES } from "@/data/mockData";
import { registerPatient } from "@/app/api/actions/register-patient/register-patient";
import { useAuth } from "@/lib/AuthContext";

export interface RegisteredPatient {
  id: string;
  doctorId: string;
  name: string;
  age: number;
  gender: string;
  disease: string;
  year: number;
  month: string;
  location: string;
  severity: string;
  registeredAt: string;
}

export function RegisterPatientForm() {
  const [formData, setFormData] = useState({
    doctorId: "",
    name: "",
    age: "",
    gender: "Male" as "Male" | "Female" | "Other",
    disease: "Dengue",
    customDisease: "",
    year: "2025",
    month: "Aug",
    location: "Hyderabad",
    severity: "Moderate",
    notes: "",
  });
  const { user } = useAuth();
  const DoctorId = user?.doctorId;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Patient full name is required";
    if (!formData.age) {
      newErrors.age = "Age is required";
    } else {
      const ageNum = parseInt(formData.age, 10);
      if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
        newErrors.age = "Please enter a valid age (1-120)";
      }
    }
    if (formData.disease === "Other" && !formData.customDisease.trim()) {
      newErrors.customDisease = "Please specify the custom disease name";
    }
    if (!formData.location) newErrors.location = "Location is required";
    if (!formData.month) newErrors.month = "Month is required";
    if (!formData.year) newErrors.year = "Year is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    const activeDisease =
      formData.disease === "Other"
        ? formData.customDisease.trim()
        : formData.disease;

    const newRecord: RegisteredPatient = {
      id: "",
      doctorId: DoctorId ?? "",
      name: formData.name.trim(),
      age: parseInt(formData.age, 10),
      gender: formData.gender,
      disease: activeDisease,
      year: parseInt(formData.year, 10),
      month: formData.month,
      location: formData.location,
      severity: formData.severity,
      registeredAt: new Date().toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    try {
      const res = await registerPatient(newRecord);
      if (res && !res.status) {
        setErrors({ general: res.error || "Failed to register patient" });
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setSuccessToast(
        `Patient "${newRecord.name}" successfully registered for ${newRecord.disease} (${newRecord.location})!`,
      );

      setFormData({
        doctorId: DoctorId ?? "",
        name: "",
        age: "",
        gender: "Male",
        disease: "Dengue",
        customDisease: "",
        year: "2025",
        month: "August",
        location: "Hyderabad",
        severity: "Moderate",
        notes: "",
      });

      setTimeout(() => setSuccessToast(null), 4000);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Notification */}
      {successToast && (
        <div className="bg-emerald-600 text-white px-5 py-4 rounded-2xl shadow-xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-200 shrink-0" />
            <div>
              <p className="font-bold text-sm">Registration Complete</p>
              <p className="text-xs text-emerald-100">{successToast}</p>
            </div>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-xs text-emerald-200 hover:text-white font-medium cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Registration Form Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/25">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                Register Epidemiological Patient
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Log a new disease incident into clinical surveillance index
              </p>
            </div>
          </div>

          <Badge variant="teal" size="md" dot>
            Surveillance Mode Active
          </Badge>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Demographics */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              1. Patient Demographics
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Full Name */}
              <div className="md:col-span-2">
                <Input
                  label="Patient Full Name"
                  placeholder="e.g. Sarah Jenkins"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: "" });
                  }}
                  error={errors.name}
                />
              </div>

              {/* Age */}
              <div>
                <Input
                  type="number"
                  label="Age (Years)"
                  placeholder="e.g. 32"
                  min={1}
                  max={120}
                  required
                  value={formData.age}
                  onChange={(e) => {
                    setFormData({ ...formData, age: e.target.value });
                    if (errors.age) setErrors({ ...errors, age: "" });
                  }}
                  error={errors.age}
                />
              </div>
            </div>

            {/* Gender Toggle Selector */}
            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Gender <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3 max-w-md">
                {(["Male", "Female", "Other"] as const).map((gender) => (
                  <button
                    key={gender}
                    type="button"
                    onClick={() => setFormData({ ...formData, gender })}
                    className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      formData.gender === gender
                        ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {gender}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Clinical & Disease Information */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              2. Clinical & Pathogen Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Disease Dropdown */}
              <div>
                <Select
                  label="Diagnosed Disease"
                  required
                  value={formData.disease}
                  onChange={(e) =>
                    setFormData({ ...formData, disease: e.target.value })
                  }
                  options={DISEASES_LIST}
                />
              </div>

              {/* Dynamic 'Other' Disease Input */}
              {formData.disease === "Other" && (
                <div className="animate-in fade-in zoom-in-95 duration-200">
                  <Input
                    label="Specify Disease Name"
                    placeholder="e.g. Leptospirosis, Scrub Typhus..."
                    required
                    value={formData.customDisease}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        customDisease: e.target.value,
                      });
                      if (errors.customDisease)
                        setErrors({ ...errors, customDisease: "" });
                    }}
                    error={errors.customDisease}
                  />
                </div>
              )}

              {/* Severity Pill Selector */}
              <div
                className={formData.disease === "Other" ? "md:col-span-2" : ""}
              >
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Severity Grade
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["Mild", "Moderate", "High", "Critical"] as const).map(
                    (sev) => {
                      const isSelected = formData.severity === sev;
                      return (
                        <button
                          key={sev}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, severity: sev })
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            isSelected
                              ? sev === "Critical"
                                ? "bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-500/20"
                                : sev === "High"
                                  ? "bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-500/20"
                                  : "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                              : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {sev}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Temporal & Geographical Data */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              3. Spatiotemporal Coordinates
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Year */}
              <div>
                <Select
                  label="Surveillance Year"
                  value={formData.year}
                  onChange={(e) =>
                    setFormData({ ...formData, year: e.target.value })
                  }
                  options={["2024", "2025", "2026"]}
                />
              </div>

              {/* Month */}
              <div>
                <Select
                  label="Month of Onset"
                  value={formData.month}
                  onChange={(e) =>
                    setFormData({ ...formData, month: e.target.value })
                  }
                  options={MONTH_NAMES}
                />
              </div>

              {/* Location */}
              <div>
                <Select
                  label="District / Location"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  options={LOCATIONS_LIST}
                />
              </div>
            </div>
          </div>

          {/* Submit Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => {
                setFormData({
                  name: "",
                  age: "",
                  gender: "Male",
                  doctorId: "",
                  disease: "Dengue",
                  customDisease: "",
                  year: "",
                  month: "",
                  location: "",
                  severity: "",
                  notes: "",
                });
                setErrors({});
              }}
            >
              Clear Form
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              icon={<UserPlus className="w-4 h-4" />}
              className="px-8 shadow-lg shadow-blue-500/25"
            >
              Register Patient
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

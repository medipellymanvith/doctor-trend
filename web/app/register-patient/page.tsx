"use client";

import React from "react";
import { RegisterPatientForm } from "@/components/patient/RegisterPatientForm";
import { UserPlus, ArrowLeft, HeartPulse } from "lucide-react";
import Link from "next/link";

export default function RegisterPatientPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* Top Header / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Patient Disease Registration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Log clinical diagnoses, epidemiological demographics, and spatial
            onset vectors
          </p>
        </div>
      </div>

      {/* Main Registration Form Component */}
      <RegisterPatientForm />
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, UploadCloud } from "lucide-react";
import { UploadDatasetForm } from "@/components/dataset/UploadDatasetForm";

export default function UploadDatasetPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Upload Surveillance Dataset
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Import epidemiological CSV files to browser storage with schema
            validation
          </p>
        </div>
      </div>

      {/* Main Upload Dataset Component */}
      <UploadDatasetForm />
    </div>
  );
}

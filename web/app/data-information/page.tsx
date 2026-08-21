"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, FileSpreadsheet, UploadCloud } from "lucide-react";
import { DatasetPreviewTable } from "@/components/dataset/DatasetPreviewTable";
import { Button } from "@/components/ui/Button";

export default function DataInformationPage() {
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
            Surveillance Data Information & Preview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Inspect, filter, and review stored epidemiological dataset variables
          </p>
        </div>

        <div>
          <Link href="/upload-dataset">
            <Button
              variant="outline"
              size="sm"
              icon={<UploadCloud className="w-3.5 h-3.5" />}
            >
              Upload New Dataset
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Dataset Preview Table Component */}
      <DatasetPreviewTable />
    </div>
  );
}

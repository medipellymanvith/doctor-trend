"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  Search,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Database,
  Layers,
  Sparkles,
  Download,
  Filter,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StoredDatasetMeta } from "./UploadDatasetForm";
import { SAMPLE_CSV_CONTENT } from "@/data/mockData";

const STORAGE_KEY = "disease_dataset";

export function DatasetPreviewTable() {
  const [dataset, setDataset] = useState<StoredDatasetMeta | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  const loadDatasetFromStorage = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setDataset(JSON.parse(raw));
      } else {
        setDataset(null);
      }
    } catch (e) {
      console.error("Error reading dataset from localStorage", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDatasetFromStorage();
  }, []);

  const handleQuickLoadDemo = () => {
    const lines = SAMPLE_CSV_CONTENT.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const records: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i].split(",").map((col) => col.trim().replace(/^"|"$/g, ""));
      if (currentLine.length === headers.length) {
        const rowObj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          rowObj[h] = currentLine[idx] || "";
        });
        records.push(rowObj);
      }
    }

    const payload: StoredDatasetMeta = {
      fileName: "state_epidemiology_demo_2025.csv",
      fileSizeFormatted: "4.8 KB",
      uploadedAt: new Date().toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      rowCount: records.length,
      columnCount: headers.length,
      headers,
      records,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setDataset(payload);
  };

  // Filter records based on search query
  const filteredRecords = (dataset?.records || []).filter((row) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(term)
    );
  });

  // Export filtered records to CSV
  const handleExportFilteredCSV = () => {
    if (!dataset || filteredRecords.length === 0) return;
    const headers = dataset.headers.join(",");
    const rows = filteredRecords.map((r) =>
      dataset.headers.map((h) => `"${(r[h] || "").replace(/"/g, '""')}"`).join(",")
    );
    const csvContent = [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `filtered_surveillance_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pagination calculation
  const totalRecords = filteredRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentRows = filteredRecords.slice(startIndex, startIndex + pageSize);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 border border-slate-200/90 shadow-soft text-center">
        <p className="text-sm text-slate-400">Loading dataset from storage...</p>
      </div>
    );
  }

  // Empty State
  if (!dataset || dataset.records.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-14 border border-slate-200/90 shadow-card text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <FileSpreadsheet className="w-8 h-8" />
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-2">
          No Surveillance Dataset Uploaded Yet
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
          There is currently no dataset stored in your local browser storage. You can upload a custom CSV/Excel file or load the instant demo dataset.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/upload-dataset">
            <Button
              variant="primary"
              size="md"
              icon={<UploadCloud className="w-4 h-4" />}
            >
              Go to Upload Dataset
            </Button>
          </Link>

          <Button
            onClick={handleQuickLoadDemo}
            variant="secondary"
            size="md"
            icon={<Sparkles className="w-4 h-4 text-blue-600" />}
          >
            Load Demo Dataset
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dataset Metrics Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-soft">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Database className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Total Rows</span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {dataset.rowCount.toLocaleString()}
          </p>
          <span className="text-[11px] text-emerald-600 font-medium">100% Parsed</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-soft">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Layers className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Columns</span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {dataset.columnCount}
          </p>
          <span className="text-[11px] text-slate-500">Variables</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-soft">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <FileSpreadsheet className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-bold uppercase tracking-wider">File Name</span>
          </div>
          <p className="text-sm font-bold text-slate-800 truncate mt-1">
            {dataset.fileName}
          </p>
          <span className="text-[11px] text-slate-500">{dataset.fileSizeFormatted}</span>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-soft">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Uploaded</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 mt-1">
            {dataset.uploadedAt}
          </p>
          <span className="text-[11px] text-slate-500">Local Browser Storage</span>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card overflow-hidden">
        {/* Table Top Toolbar */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold shadow-sm">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800 text-base sm:text-lg">
                  Epidemiological Dataset Records
                </h3>
                {(dataset as any)?.isCleaned ? (
                  <Badge variant="success" size="sm">
                    AI Cleaned
                  </Badge>
                ) : (
                  <Badge variant="secondary" size="sm">
                    Raw Data
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Viewing {currentRows.length} of {totalRecords} records
                {searchTerm && ` (Filtered by "${searchTerm}")`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={loadDatasetFromStorage}
              variant="outline"
              size="sm"
              icon={<Sparkles className="w-3.5 h-3.5 text-blue-600" />}
            >
              Refresh Table
            </Button>
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search across all fields..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              />
            </div>

            {/* Rows Per Page Selector */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="py-2 px-3 text-xs font-semibold bg-slate-50 text-slate-700 rounded-xl border border-slate-200 outline-none cursor-pointer"
            >
              <option value={10}>10 rows</option>
              <option value={20}>20 rows</option>
              <option value={50}>50 rows</option>
            </select>

            {/* Export CSV Button */}
            <Button
              onClick={handleExportFilteredCSV}
              variant="outline"
              size="sm"
              icon={<Download className="w-3.5 h-3.5" />}
              title="Download filtered records as CSV"
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* Tabular View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
                {dataset.headers.map((header) => (
                  <th key={header} className="py-3 px-4 whitespace-nowrap">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {currentRows.length > 0 ? (
                currentRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-center text-slate-400 font-mono text-xs">
                      {startIndex + idx + 1}
                    </td>
                    {dataset.headers.map((header) => {
                      const val = row[header] || "—";
                      const isSeverity = header.toLowerCase().includes("severity");
                      const isDisease = header.toLowerCase().includes("disease");

                      return (
                        <td key={`${idx}-${header}`} className="py-3 px-4 whitespace-nowrap">
                          {isSeverity ? (
                            <Badge
                              variant={
                                String(val).toLowerCase().includes("critical") ||
                                String(val).toLowerCase().includes("severe")
                                  ? "danger"
                                  : String(val).toLowerCase().includes("high") ||
                                    String(val).toLowerCase().includes("moderate")
                                  ? "warning"
                                  : "teal"
                              }
                              size="sm"
                            >
                              {val}
                            </Badge>
                          ) : isDisease ? (
                            <span className="font-semibold text-slate-900">
                              {val}
                            </span>
                          ) : (
                            <span className="text-slate-600">{val}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={dataset.headers.length + 1}
                    className="py-8 text-center text-slate-400 text-xs sm:text-sm"
                  >
                    No records matched the filter "{searchTerm}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <strong>
              {totalRecords > 0 ? startIndex + 1 : 0} –{" "}
              {Math.min(startIndex + pageSize, totalRecords)}
            </strong>{" "}
            of <strong>{totalRecords}</strong> total records
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              icon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Previous
            </Button>

            <span className="text-xs font-semibold px-2">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
              icon={<ChevronRight className="w-3.5 h-3.5" />}
              iconPosition="right"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

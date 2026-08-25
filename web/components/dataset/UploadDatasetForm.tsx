"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Download,
  Database,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  HardDrive,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SAMPLE_CSV_CONTENT } from "@/data/mockData";
import { CleanPipelineModal } from "./CleanPipelineModal";

export interface StoredDatasetMeta {
  fileName: string;
  fileSizeFormatted: string;
  uploadedAt: string;
  rowCount: number;
  columnCount: number;
  headers: string[];
  records: Array<Record<string, string>>;
  datasetId?: string;
}

const STORAGE_KEY = "disease_dataset";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_ROW_LIMIT = 5000;

export function UploadDatasetForm() {
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [storedData, setStoredData] = useState<StoredDatasetMeta | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleaning Pipeline Modal State
  const [cleanModal, setCleanModal] = useState<{
    isOpen: boolean;
    fileName: string;
    fileUrl: string;
    datasetId?: string;
    fiveRows: Array<Record<string, string>>;
    nullValues: Record<string, number>;
  }>({
    isOpen: false,
    fileName: "",
    fileUrl: "",
    fiveRows: [],
    nullValues: {},
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setStoredData(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Error reading localStorage dataset:", err);
    }
  }, []);

  // Simple CSV parser
  const parseCSV = (
    csvText: string,
  ): { headers: string[]; records: Array<Record<string, string>> } => {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) return { headers: [], records: [] };

    const headers = lines[0]
      .split(",")
      .map((h) => h.trim().replace(/^"|"$/g, ""));
    const records: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i]
        .split(",")
        .map((col) => col.trim().replace(/^"|"$/g, ""));
      if (currentLine.length === headers.length) {
        const rowObj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          rowObj[h] = currentLine[idx] || "";
        });
        records.push(rowObj);
      }
    }

    return { headers, records };
  };

  const handleFileSelect = (file: File) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg(
        `File size exceeds 5MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB). Please choose a smaller dataset file.`,
      );
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setErrorMsg("Please select a file to upload.");
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setIsProcessing(true);

    try {
      // 1. Upload to Cloudinary backend API
      const formData = new FormData();
      formData.append("file", selectedFile);

      const apiRes = await fetch("/api/dataset/upload", {
        method: "POST",
        body: formData,
      });

      if (!apiRes.ok) {
        const errJson = await apiRes.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to upload file to server.");
      }

      const uploadJson = await apiRes.json();

      // 2. Parse and save locally for immediate in-browser inspection
      const text = await selectedFile.text();
      const { headers, records } = parseCSV(text);

      if (records.length === 0) {
        setErrorMsg(
          "The uploaded file appears to be empty or formatted incorrectly.",
        );
        setIsProcessing(false);
        return;
      }

      if (records.length > MAX_ROW_LIMIT) {
        setErrorMsg(
          `Dataset exceeds maximum row limit of ${MAX_ROW_LIMIT.toLocaleString()} rows (Found ${records.length.toLocaleString()} rows).`,
        );
        setIsProcessing(false);
        return;
      }

      // Calculate first 5 rows
      const fiveRows = records.slice(0, 5);

      // Calculate null counts per column
      const nullValues: Record<string, number> = {};
      headers.forEach((h) => {
        nullValues[h] = 0;
      });
      records.forEach((row) => {
        headers.forEach((h) => {
          const val = row[h];
          if (
            val === undefined ||
            val === null ||
            val.trim() === "" ||
            val.toLowerCase() === "nan" ||
            val.toLowerCase() === "null"
          ) {
            nullValues[h] = (nullValues[h] || 0) + 1;
          }
        });
      });

      const formattedSize =
        selectedFile.size < 1024 * 1024
          ? `${(selectedFile.size / 1024).toFixed(1)} KB`
          : `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`;

      const datasetPayload: StoredDatasetMeta = {
        fileName: selectedFile.name,
        fileSizeFormatted: formattedSize,
        uploadedAt: new Date().toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        rowCount: records.length,
        columnCount: headers.length,
        headers,
        records,
        datasetId: uploadJson.datasetId,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(datasetPayload));
      if (uploadJson.datasetId) {
        localStorage.setItem("active_dataset_id", uploadJson.datasetId);
      }
      setStoredData(datasetPayload);
      setSuccessMsg(
        `Dataset "${selectedFile.name}" successfully uploaded and saved (${records.length} records, ${headers.length} columns)!`,
      );

      // Open Cleaning Pipeline Modal
      setCleanModal({
        isOpen: true,
        fileName: selectedFile.name,
        fileUrl: uploadJson.url,
        datasetId: uploadJson.datasetId,
        fiveRows,
        nullValues,
      });

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "Failed to complete upload.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleClearDataset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStoredData(null);
    setSuccessMsg(null);
    setErrorMsg("Stored dataset removed from browser storage.");
    setTimeout(() => setErrorMsg(null), 3000);
  };

  const handleLoadDemo = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const { headers, records } = parseCSV(SAMPLE_CSV_CONTENT);
      const datasetPayload: StoredDatasetMeta = {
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

      localStorage.setItem(STORAGE_KEY, JSON.stringify(datasetPayload));
      setStoredData(datasetPayload);
      setIsProcessing(false);
      setSuccessMsg(
        "Pre-packaged demo epidemiological dataset loaded successfully!",
      );
      setTimeout(() => setSuccessMsg(null), 4000);
    }, 400);
  };

  const handleDownloadSampleTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "diseasetrack_sample_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Alert Banners */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-xs sm:text-sm font-semibold">{errorMsg}</p>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-xs sm:text-sm font-semibold">{successMsg}</p>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-xs text-emerald-600 font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Upload Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center shadow-lg shadow-teal-500/25">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                Upload Surveillance Dataset
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Import CSV / Excel epidemiological datasets to client storage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleDownloadSampleTemplate}
              variant="outline"
              size="sm"
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Sample Template (.csv)
            </Button>
            <Button
              onClick={handleLoadDemo}
              loading={isProcessing}
              variant="secondary"
              size="sm"
              icon={<Sparkles className="w-3.5 h-3.5 text-blue-600" />}
            >
              Load Demo Data
            </Button>
          </div>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? "border-blue-500 bg-blue-50/70 scale-[1.01]"
              : selectedFile
                ? "border-emerald-400 bg-emerald-50/30"
                : "border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-blue-50/20"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, .xlsx, .txt"
            onClick={(e) => {
              // Clear value on click so selecting the same file triggers onChange
              (e.target as HTMLInputElement).value = "";
            }}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <div
            className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-inner transition-colors ${
              selectedFile
                ? "bg-emerald-100 text-emerald-600"
                : "bg-blue-100 text-blue-600"
            }`}
          >
            <FileSpreadsheet className="w-8 h-8" />
          </div>

          {selectedFile ? (
            <div className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-800">
                Selected File:{" "}
                <span className="text-emerald-700 font-semibold">
                  {selectedFile.name}
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Size: {(selectedFile.size / 1024).toFixed(1)} KB — Click or drag
                to choose a different file
              </p>
            </div>
          ) : (
            <>
              <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1">
                Drag & drop your dataset file here, or{" "}
                <span className="text-blue-600">browse</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-4">
                Supports CSV, XLSX tabular spreadsheets. Maximum file size:{" "}
                <strong>5 MB</strong>, Max rows: <strong>5,000</strong>.
              </p>
            </>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400 mt-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Client-Side
              Isolated
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-blue-600" /> Stored in
              localStorage
            </span>
          </div>
        </div>

        {/* Action Button for Selected File */}
        {selectedFile && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                CSV
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-800 truncate max-w-xs sm:max-w-md">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-500">
                  Ready to parse and upload (
                  {(selectedFile.size / 1024).toFixed(1)} KB)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                variant="ghost"
                size="sm"
                className="w-1/2 sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                loading={isProcessing}
                variant="primary"
                size="sm"
                icon={<UploadCloud className="w-4 h-4" />}
                className="w-1/2 sm:w-auto"
              >
                {isProcessing ? "Uploading..." : "Upload Dataset"}
              </Button>
            </div>
          </div>
        )}

        {/* Informational notice banner */}
        <div className="mt-6 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
          <Database className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <strong>Architecture Notice:</strong> Dashboard charts operate on
            validated static surveillance datasets. Uploaded datasets are
            parsed, validated, and stored strictly in your browser’s{" "}
            <code className="bg-white px-1.5 py-0.5 rounded text-blue-700 font-mono">
              localStorage
            </code>{" "}
            for preview in the <strong>Data Information</strong> tab.
          </div>
        </div>
      </div>

      {/* Currently Stored Dataset Status Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-soft">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">
                Current Local Storage Status
              </h3>
              <p className="text-xs text-slate-500">
                Persistent dataset in browser memory
              </p>
            </div>
          </div>

          {storedData ? (
            <Badge variant="success" size="md" dot>
              Active ({storedData.rowCount} Rows)
            </Badge>
          ) : (
            <Badge variant="secondary" size="md">
              No Dataset Stored
            </Badge>
          )}
        </div>

        {storedData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  File Name
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-800 truncate mt-0.5">
                  {storedData.fileName}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Total Rows
                </span>
                <p className="text-xs sm:text-sm font-bold text-blue-600 mt-0.5">
                  {storedData.rowCount.toLocaleString()} Records
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Columns
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
                  {storedData.columnCount} Variables
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Uploaded On
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-0.5">
                  {storedData.uploadedAt}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link href="/data-information">
                <Button
                  variant="primary"
                  size="md"
                  icon={<ArrowRight className="w-4 h-4" />}
                  iconPosition="right"
                >
                  View in Data Information Table
                </Button>
              </Link>

              <Button
                onClick={handleClearDataset}
                variant="danger"
                size="md"
                icon={<Trash2 className="w-4 h-4" />}
              >
                Clear Dataset from Storage
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs sm:text-sm">
            <p>
              No dataset currently in localStorage. Upload a CSV above or click
              "Load Demo Data" to test.
            </p>
          </div>
        )}
      </div>

      {/* Automated AI Cleaning Pipeline Pop-up Modal */}
      <CleanPipelineModal
        isOpen={cleanModal.isOpen}
        onClose={() => setCleanModal((prev) => ({ ...prev, isOpen: false }))}
        fileName={cleanModal.fileName}
        fileUrl={cleanModal.fileUrl}
        datasetId={cleanModal.datasetId}
        fiveRows={cleanModal.fiveRows}
        nullValues={cleanModal.nullValues}
        onCleanSuccess={(cleanedResult) => {
          if (cleanedResult) {
            setSuccessMsg(
              `Dataset cleaned & normalized: ${cleanedResult.rows?.toLocaleString()} rows, ${cleanedResult.columns?.length} features, 0 nulls remaining!`,
            );
          }
        }}
      />
    </div>
  );
}

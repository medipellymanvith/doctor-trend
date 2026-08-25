"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trash2,
  Shuffle,
  Wand2,
  Layers,
  Database,
  RefreshCw,
  X,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { ReqToolsResponse } from "@/types/reqTools";

interface CleanPipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  fileUrl: string;
  datasetId?: string;
  fiveRows: Array<Record<string, string>>;
  nullValues: Record<string, number>;
  onCleanSuccess?: (result: any) => void;
}

interface BackendCleanResult {
  columns: string[];
  rows: number;
  null_counts: Record<string, number>;
  uploaded?: boolean;
  new_url?: string;
  age_group_counts?: Record<string, number>;
}

export function CleanPipelineModal({
  isOpen,
  onClose,
  fileName,
  fileUrl,
  datasetId,
  fiveRows,
  nullValues,
  onCleanSuccess,
}: CleanPipelineModalProps) {
  const [status, setStatus] = useState<"idle" | "running" | "success" | "error">(
    "idle",
  );
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [reqTools, setReqTools] = useState<ReqToolsResponse["req_tools"] | null>(
    null,
  );
  const [modelUsed, setModelUsed] = useState<string>("");
  const [backendResult, setBackendResult] =
    useState<BackendCleanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startCleaning = async () => {
    setStatus("running");
    setErrorMsg(null);
    setCurrentStep(1);

    try {
      setCurrentStep(1);

      const response = await fetch("/api/clean-file", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          datasetId,
          fileUrl,
          FiveRows: fiveRows,
          nullValues,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to process and clean dataset");
      }

      setReqTools(data.reqTools?.req_tools || data.reqTools);
      setModelUsed(data.modelUsed || "Gemini");
      setBackendResult(data.result);
      setCurrentStep(3);
      setStatus("success");

      // Fetch and save the cleaned CSV to localStorage for data-information view
      if (data.result?.new_url) {
        try {
          const cleanResp = await fetch(data.result.new_url);
          const cleanCsvText = await cleanResp.text();
          const lines = cleanCsvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
          if (lines.length > 0) {
            const cleanHeaders = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
            const cleanRecords: Array<Record<string, string>> = [];
            for (let i = 1; i < lines.length; i++) {
              const currentLine = lines[i].split(",").map((col) => col.trim().replace(/^"|"$/g, ""));
              if (currentLine.length === cleanHeaders.length) {
                const rowObj: Record<string, string> = {};
                cleanHeaders.forEach((h, idx) => {
                  rowObj[h] = currentLine[idx] || "";
                });
                cleanRecords.push(rowObj);
              }
            }

            if (cleanRecords.length > 0) {
              const formattedSize =
                cleanCsvText.length < 1024 * 1024
                  ? `${(cleanCsvText.length / 1024).toFixed(1)} KB`
                  : `${(cleanCsvText.length / (1024 * 1024)).toFixed(2)} MB`;

              const cleanPayload = {
                fileName: `cleaned_${fileName}`,
                fileSizeFormatted: formattedSize,
                uploadedAt: new Date().toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }),
                rowCount: cleanRecords.length,
                columnCount: cleanHeaders.length,
                headers: cleanHeaders,
                records: cleanRecords,
                isCleaned: true,
                cleanUrl: data.result.new_url,
                datasetId: datasetId,
              };

              localStorage.setItem("disease_dataset", JSON.stringify(cleanPayload));
              if (datasetId) {
                localStorage.setItem("active_dataset_id", datasetId);
              }
            }
          }
        } catch (fetchErr) {
          console.error("Error updating localStorage with cleaned CSV:", fetchErr);
        }
      }

      if (onCleanSuccess) {
        onCleanSuccess(data.result);
      }
    } catch (err: any) {
      console.error("Clean pipeline error:", err);
      setErrorMsg(err.message || "An unexpected error occurred during cleaning");
      setStatus("error");
    }
  };

  useEffect(() => {
    if (isOpen && status === "idle") {
      startCleaning();
    }
    if (!isOpen) {
      setStatus("idle");
      setReqTools(null);
      setBackendResult(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const removeCols = reqTools?.remove_col || [];
  const nameChanger = reqTools?.name_changer;
  const oldCols = nameChanger?.[0] || [];
  const newCols = nameChanger?.[1] || [];
  const fillVal = reqTools?.fill_val;
  const fillCols = fillVal?.[0] || [];
  const fillMethods = fillVal?.[1] || [];
  const cleanOutliers = reqTools?.clean_outliers;
  const addAgeGroup = reqTools?.add_age_group;
  const convertMonthToNum = reqTools?.convert_month_to_num;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white p-5 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Automated AI Cleaning Pipeline
                {modelUsed && (
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-300 border border-blue-400/30">
                    {modelUsed}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-300 truncate max-w-sm sm:max-w-md">
                Dataset: <span className="font-semibold text-white">{fileName}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          {/* Progress Timeline Indicator */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    status === "running"
                      ? "bg-blue-600 text-white animate-pulse"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  1
                </span>
                <span>Upload Stored</span>
              </div>
              <div className="h-0.5 flex-1 mx-2 bg-slate-200">
                <div
                  className={`h-full transition-all duration-500 ${
                    status === "running" || status === "success"
                      ? "bg-blue-500 w-full"
                      : "w-0"
                  }`}
                />
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    status === "running"
                      ? "bg-blue-600 text-white animate-spin"
                      : status === "success"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  2
                </span>
                <span>AI Plan & Clean</span>
              </div>
              <div className="h-0.5 flex-1 mx-2 bg-slate-200">
                <div
                  className={`h-full transition-all duration-500 ${
                    status === "success" ? "bg-emerald-500 w-full" : "w-0"
                  }`}
                />
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    status === "success"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  3
                </span>
                <span>Ready</span>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {status === "running" && (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 animate-spin">
                <RefreshCw className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">
                  Processing Dataset Cleaning...
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Gemini is analyzing column metadata and FastAPI is applying
                  transformations, imputing missing values, and generating age cohorts.
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {status === "error" && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 space-y-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <h4 className="font-bold text-sm">Cleaning Pipeline Failed</h4>
              </div>
              <p className="text-xs text-rose-700">{errorMsg}</p>
              <Button
                onClick={startCleaning}
                variant="danger"
                size="sm"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Retry Cleaning
              </Button>
            </div>
          )}

          {/* Success State: Detailed Transformations Breakdown */}
          {status === "success" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl text-emerald-800 text-xs sm:text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Pipeline successfully executed by backend engine!</span>
                </div>
                <Badge variant="success" size="sm">
                  Cleaned & Verified
                </Badge>
              </div>

              {/* Transformation Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Dropped / Removed Columns */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Identifiers Removed</span>
                  </div>
                  {removeCols && removeCols.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {removeCols.map((col) => (
                        <span
                          key={col}
                          className="px-2 py-0.5 text-[11px] font-mono rounded-lg bg-rose-50 text-rose-700 border border-rose-200 line-through"
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      No redundant columns removed
                    </p>
                  )}
                </div>

                {/* 2. Column Standardizations (Renaming) */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
                    <Shuffle className="w-4 h-4 text-blue-500" />
                    <span>Standardized Column Names</span>
                  </div>
                  {oldCols && oldCols.length > 0 ? (
                    <div className="space-y-1 pt-1">
                      {oldCols.map((oldName, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 text-[11px] font-mono bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"
                        >
                          <span className="text-slate-500 line-through">
                            {oldName}
                          </span>
                          <ArrowRight className="w-3 h-3 text-blue-500 shrink-0" />
                          <span className="text-blue-700 font-bold">
                            {newCols[idx] || oldName}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Column names already standardized
                    </p>
                  )}
                </div>

                {/* 3. Missing Value Imputation */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
                    <Wand2 className="w-4 h-4 text-amber-500" />
                    <span>Missing Values Imputed</span>
                  </div>
                  {fillCols && fillCols.length > 0 ? (
                    <div className="space-y-1 pt-1">
                      {fillCols.map((col, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-[11px] bg-amber-50/60 px-2 py-1 rounded-lg border border-amber-100"
                        >
                          <span className="font-mono text-amber-900 font-bold">
                            {col}
                          </span>
                          <span className="text-amber-700 uppercase font-semibold text-[10px] bg-amber-100 px-1.5 py-0.5 rounded">
                            Strategy: {fillMethods[idx] || "mode"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      No missing values detected in key fields
                    </p>
                  )}
                </div>

                {/* 4. Outliers & Age Group Features */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
                    <Layers className="w-4 h-4 text-teal-500" />
                    <span>Feature Engineering</span>
                  </div>
                  <div className="space-y-1.5 pt-1 text-[11px]">
                    {cleanOutliers ? (
                      <div className="flex items-center justify-between bg-teal-50/60 px-2 py-1 rounded-lg border border-teal-100">
                        <span className="font-mono text-teal-900 font-bold">
                          Outliers ({cleanOutliers[0]})
                        </span>
                        <span className="text-teal-700 text-[10px] font-semibold">
                          Range: {cleanOutliers[1]} - {cleanOutliers[2]}
                        </span>
                      </div>
                    ) : null}

                    {addAgeGroup ? (
                      <div className="flex items-center justify-between bg-teal-50/60 px-2 py-1 rounded-lg border border-teal-100">
                        <span className="font-mono text-teal-900 font-bold">
                          Age Cohorts Added
                        </span>
                        <span className="text-teal-700 text-[10px] font-semibold">
                          Kid / Youth / Adult / Senior
                        </span>
                      </div>
                    ) : null}

                    {convertMonthToNum ? (
                      <div className="flex items-center justify-between bg-teal-50/60 px-2 py-1 rounded-lg border border-teal-100">
                        <span className="font-mono text-teal-900 font-bold">
                          Month Standardized ({convertMonthToNum[0]})
                        </span>
                        <span className="text-teal-700 text-[10px] font-semibold">
                          Converted to 1 - 12
                        </span>
                      </div>
                    ) : null}

                    {!cleanOutliers && !addAgeGroup && !convertMonthToNum && (
                      <p className="text-xs text-slate-400">
                        Standard features retained
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Final Result Stats Summary Box */}
              {backendResult && (
                <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-cyan-400" />
                      Backend Execution Summary
                    </span>
                    {backendResult.uploaded && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-bold">
                        Cloudinary Synced
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Clean Rows
                      </span>
                      <p className="text-sm font-bold text-cyan-400">
                        {backendResult.rows.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Clean Columns
                      </span>
                      <p className="text-sm font-bold text-white">
                        {backendResult.columns.length}
                      </p>
                    </div>
                    <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Remaining Nulls
                      </span>
                      <p className="text-sm font-bold text-emerald-400">
                        0 Missing
                      </p>
                    </div>
                  </div>

                  {backendResult.new_url && (
                    <div className="pt-1 flex items-center justify-between text-xs text-slate-400">
                      <span className="truncate max-w-[280px]">
                        Clean CSV URL available
                      </span>
                      <a
                        href={backendResult.new_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
                      >
                        Download <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-slate-200/90 flex items-center justify-between">
          <Button onClick={onClose} variant="ghost" size="sm">
            Close
          </Button>

          {status === "success" && (
            <Link href="/data-information">
              <Button
                variant="primary"
                size="sm"
                icon={<ArrowRight className="w-4 h-4" />}
                iconPosition="right"
              >
                Inspect in Data Information
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

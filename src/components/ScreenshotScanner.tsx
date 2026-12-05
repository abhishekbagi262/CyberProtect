"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  FileImage,
  Loader2,
  RotateCcw,
  ScanText,
  Trash2,
  Upload,
} from "lucide-react";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

interface ScreenshotScannerProps {
  extractedText: string;
  onTextChange: (text: string) => void;
  onAnalyzeText: (text: string) => void;
  isAnalyzing: boolean;
}

export function ScreenshotScanner({
  extractedText,
  onTextChange,
  onAnalyzeText,
  isAnalyzing,
}: ScreenshotScannerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrNotice, setOcrNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setFileName(null);
    setOcrError(null);
    setOcrNotice(null);
    setOcrProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;

    setOcrError(null);
    setOcrNotice(null);

    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setOcrError(
        "Unsupported file type. Please upload a PNG, JPG, or WebP screenshot."
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setOcrError(
        "File is too large (maximum 5 MB). Please crop or compress the screenshot and try again."
      );
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setFileName(file.name);
    setOcrRunning(true);
    setOcrProgress(5);

    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setOcrProgress(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });

      const {
        data: { text, confidence },
      } = await worker.recognize(file);
      await worker.terminate();

      const cleaned = text.trim();
      // Release image preview from memory once OCR finishes if desired, or keep temporary preview with clear discard control
      if (!cleaned || cleaned.length < 5) {
        setOcrError(
          "No readable text could be extracted from this image. It may be blurry, cropped too tightly, or contain only icons. Try uploading a sharper screenshot or typing the message below."
        );
        onTextChange("");
      } else {
        onTextChange(cleaned);
        if (typeof confidence === "number" && confidence < 55) {
          setOcrNotice(
            `Text extracted with low OCR clarity (${Math.round(confidence)}% confidence). Please review and fix any misread words, numbers, or links before running the fraud check.`
          );
        } else {
          setOcrNotice(
            "Text extracted locally in your browser. Please review or edit any typos before clicking Analyse Extracted Text."
          );
        }
      }
    } catch {
      setOcrError(
        "Screenshot text extraction failed in the browser. You can still type or paste the message from the screenshot below."
      );
    } finally {
      setOcrRunning(false);
      setOcrProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!ocrRunning && !isAnalyzing) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!ocrRunning && !isAnalyzing) {
            handleFileSelected(e.dataTransfer.files?.[0]);
          }
        }}
        className={`rounded-xl border border-dashed p-5 sm:p-6 transition-colors ${
          isDragging
            ? "border-sky-400 bg-sky-500/10"
            : "border-slate-700 bg-[#090f1d]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <FileImage className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Upload or Drop a Screenshot (Processed Locally in Browser)
              </h3>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Drag and drop or select a PNG, JPG, or WebP screenshot (up to 5 MB). OCR extracts text on your device—image files are never uploaded or stored on our servers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              className="sr-only"
              id="screenshot-upload-input"
              disabled={ocrRunning || isAnalyzing}
            />
            <label
              htmlFor="screenshot-upload-input"
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                ocrRunning || isAnalyzing
                  ? "cursor-not-allowed bg-slate-800 text-slate-500"
                  : "bg-sky-500 text-slate-950 hover:bg-sky-400"
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{fileName ? "Choose Another Image" : "Select Screenshot"}</span>
            </label>
            {previewUrl && (
              <button
                type="button"
                onClick={clearImage}
                disabled={ocrRunning || isAnalyzing}
                aria-label="Discard uploaded screenshot"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Discard</span>
              </button>
            )}
          </div>
        </div>

        {ocrRunning && (
          <div className="mt-4 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3.5">
            <div className="flex items-center justify-between text-xs font-medium text-sky-200">
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Reading text from {fileName}...
              </span>
              <span className="font-mono">{ocrProgress}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-sky-400 transition-all duration-200"
                style={{ width: `${ocrProgress}%` }}
              />
            </div>
          </div>
        )}

        {previewUrl && !ocrRunning && (
          <div className="mt-4 flex flex-col sm:flex-row items-start gap-4 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Uploaded screenshot preview"
              className="max-h-36 w-auto rounded border border-slate-800 object-contain"
            />
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-medium text-slate-200">{fileName}</p>
              <p>
                Preview stays in your browser tab only and is cleared when you discard or close this page.
              </p>
            </div>
          </div>
        )}
      </div>

      {ocrError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{ocrError}</span>
        </div>
      )}

      {ocrNotice && !ocrError && (
        <div className="flex items-start gap-3 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-200">
          <ScanText className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          <span>{ocrNotice}</span>
        </div>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="ocr-review-textarea"
            className="text-sm font-medium text-slate-200"
          >
            Extracted Text (Review or Edit Before Analysis)
          </label>
          {extractedText && (
            <button
              type="button"
              onClick={() => onTextChange("")}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Clear text
            </button>
          )}
        </div>
        <textarea
          id="ocr-review-textarea"
          rows={6}
          value={extractedText}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Upload a screenshot above to extract its text automatically, or type/edit the text you see in the screenshot here..."
          className="w-full rounded-xl border border-slate-700 bg-[#090f1d] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
        />
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-slate-400">
            {extractedText.trim().length} / 12,000 characters
          </p>
          <button
            type="button"
            disabled={ocrRunning || isAnalyzing || extractedText.trim().length < 3}
            onClick={() => onAnalyzeText(extractedText)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analysing Extracted Text...</span>
              </>
            ) : (
              <span>Analyse Extracted Text</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

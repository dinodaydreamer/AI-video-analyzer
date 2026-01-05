
import React, { useState, useCallback } from 'react';
import VideoInput from './components/VideoInput';
import AnalysisDisplay from './components/AnalysisDisplay';
import Loader from './components/Loader';
import { analyzeVideo } from './services/geminiService';
import type { AnalysisResult } from './types';
import { CameraIcon, SparklesIcon, DownloadIcon } from './components/Icons';

declare const html2pdf: any;

export default function App(): React.ReactElement {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeClick = useCallback(async () => {
    if (!videoFile) return;

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeVideo(videoFile, setProgressMessage);
      setAnalysisResult(result);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.';
      setError(errMsg);
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  }, [videoFile]);

  const handleReset = () => {
    setVideoFile(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };

  const handleDownloadPDF = () => {
    if (!analysisResult) return;

    const storyboardHtml = analysisResult.storyboard.map(s => `
      <div style="margin-bottom: 25px; border: 1px solid #ddd; padding: 20px; background: #ffffff; border-radius: 4px; page-break-inside: avoid;">
        <div style="font-weight: bold; color: #d97706; font-size: 14px; margin-bottom: 8px; text-transform: uppercase; border-bottom: 1px solid #fef3c7; padding-bottom: 5px;">${s.shot}</div>
        <div style="font-size: 14px; color: #1f2937; margin-bottom: 15px; line-height: 1.6;">${s.description}</div>
        <div style="font-size: 12px; color: #4b5563; font-style: italic; background: #f8fafc; padding: 12px; border: 1px dashed #cbd5e1; border-radius: 2px;">
          <strong style="color: #475569;">AI Generative Prompt:</strong> <span style="font-family: monospace;">${s.prompt}</span>
        </div>
      </div>
    `).join('');

    const element = document.createElement('div');
    element.innerHTML = `
      <div style="padding: 50px; font-family: 'Segoe UI', Arial, sans-serif; color: #111; line-height: 1.7; background: white;">
        <div style="border-bottom: 3px solid #f59e0b; padding-bottom: 25px; margin-bottom: 40px; text-align: center;">
          <h1 style="color: #f59e0b; margin: 0; font-size: 32px; letter-spacing: 2px; font-weight: bold;">BÁO CÁO PHÂN TÍCH ĐIỆN ẢNH</h1>
          <p style="text-transform: uppercase; font-size: 12px; color: #64748b; letter-spacing: 5px; margin-top: 10px; font-weight: 600;">Hệ thống AI VIDEO | Cinematic Analysis Report</p>
        </div>
        <div style="margin-bottom: 40px;">
          <h2 style="border-left: 5px solid #f59e0b; padding-left: 15px; font-size: 20px; color: #1e293b; margin-bottom: 20px; text-transform: uppercase; font-weight: bold;">I. KỊCH BẢN & NỘI DUNG</h2>
          <div style="font-size: 14px; color: #334155; white-space: pre-wrap; background: #fdfcfb; padding: 25px; border-radius: 4px; border: 1px solid #f1f5f9;">${analysisResult.script}</div>
        </div>
        <div style="margin-bottom: 40px;">
          <h2 style="border-left: 5px solid #f59e0b; padding-left: 15px; font-size: 20px; color: #1e293b; margin-bottom: 20px; text-transform: uppercase; font-weight: bold;">II. KỸ THUẬT ĐIỆN ẢNH</h2>
          <div style="font-size: 14px; color: #334155; white-space: pre-wrap; background: #fdfcfb; padding: 25px; border-radius: 4px; border: 1px solid #f1f5f9;">${analysisResult.techniques}</div>
        </div>
        <div style="margin-bottom: 40px;">
          <h2 style="border-left: 5px solid #f59e0b; padding-left: 15px; font-size: 20px; color: #1e293b; margin-bottom: 20px; text-transform: uppercase; font-weight: bold;">III. KẾ HOẠCH SẢN XUẤT</h2>
          <div style="font-size: 14px; color: #334155; white-space: pre-wrap; background: #fdfcfb; padding: 25px; border-radius: 4px; border: 1px solid #f1f5f9;">${analysisResult.plan}</div>
        </div>
        <div style="margin-bottom: 40px;">
          <h2 style="border-left: 5px solid #f59e0b; padding-left: 15px; font-size: 20px; color: #1e293b; margin-bottom: 20px; text-transform: uppercase; font-weight: bold;">IV. STORYBOARD PHÂN CẢNH</h2>
          <div>${storyboardHtml}</div>
        </div>
        <div style="margin-top: 60px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 25px;">
          <p style="font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 3px;">Tạo bởi AI VIDEO Technology • ${new Date().toLocaleDateString('vi-VN')}</p>
        </div>
      </div>
    `;

    const opt = {
      margin: [10, 10],
      filename: `Bao_Cao_AI_Video_${new Date().getTime()}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { scale: 3, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().from(element).set(opt).save();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-amber-500/20 selection:text-amber-300 relative">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black opacity-60 pointer-events-none z-0"></div>

      <div className="w-full max-w-5xl mx-auto z-10">
        <header className="flex flex-col md:flex-row items-center justify-between mb-12 relative border-b border-neutral-800/50 pb-6">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="p-2 bg-amber-500/10 rounded-sm border border-amber-500/20">
              <CameraIcon className="w-8 h-8 text-amber-500" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold tracking-[0.3em] text-amber-500 uppercase">
                AI VIDEO
              </h1>
              <p className="text-neutral-500 text-[10px] tracking-[0.4em] uppercase font-semibold">
                Cinematic Analysis
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
             {analysisResult && (
              <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 text-amber-500 hover:text-amber-300 text-xs uppercase tracking-widest transition-colors border border-amber-500/30 px-4 py-2 rounded-sm hover:bg-amber-500/10 shadow-lg shadow-amber-500/5"
              >
                <DownloadIcon className="w-4 h-4" />
                Xuất PDF Tiếng Việt
              </button>
            )}
          </div>
        </header>

        <main className="bg-neutral-900/30 rounded-sm p-6 sm:p-10 backdrop-blur-sm border border-neutral-800/50 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
          
          {isLoading ? (
            <Loader message={progressMessage} />
          ) : error ? (
            <div className="text-center py-12 border border-red-900/20 bg-red-900/5 rounded-sm">
              <p className="text-red-400 mb-6 font-serif text-lg tracking-wide">{error}</p>
              <button
                onClick={handleReset}
                className="border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white font-bold py-2 px-8 rounded-sm transition-all duration-300 tracking-wider uppercase text-xs"
              >
                Thử lại
              </button>
            </div>
          ) : analysisResult ? (
            <div className="animate-in fade-in duration-700">
              <AnalysisDisplay result={analysisResult} />
              <div className="text-center mt-16 border-t border-neutral-800 pt-8">
                <button
                  onClick={handleReset}
                  className="group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-bold text-amber-500 transition-all duration-300 bg-transparent border border-amber-500 rounded-sm hover:bg-amber-500 hover:text-black focus:outline-none"
                >
                  <span className="relative flex items-center gap-3 uppercase tracking-widest text-xs">
                    <SparklesIcon className="w-4 h-4" />
                    Phân tích video mới
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <VideoInput
              onFileSelect={setVideoFile}
              onAnalyze={handleAnalyzeClick}
            />
          )}
        </main>

        <footer className="text-center mt-12 text-neutral-700 text-[10px] uppercase tracking-[0.25em] flex flex-col gap-2">
          <p>Hệ thống AI chuyên biệt cho Điện ảnh & Nghệ thuật thị giác</p>
          <p className="opacity-50">Powered by Gemini 3 Pro Technology • 2024</p>
        </footer>
      </div>
    </div>
  );
}

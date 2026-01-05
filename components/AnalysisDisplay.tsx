
import React, { useState } from 'react';
import type { AnalysisResult, Shot } from '../types';
import { ScriptIcon, TechniqueIcon, PlanIcon, AIIcon } from './Icons';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

type TabType = 'script' | 'techniques' | 'plan' | 'storyboard';

const StoryboardItem: React.FC<{ item: Shot }> = ({ item }) => (
  <div className="border border-neutral-800 bg-neutral-900/40 rounded-sm overflow-hidden hover:border-amber-500/30 transition-colors h-full">
    <div className="bg-neutral-800/50 px-4 py-2 border-b border-neutral-800 flex justify-between items-center">
      <span className="text-amber-500 font-serif font-bold tracking-widest text-[10px] uppercase">{item.shot}</span>
    </div>
    <div className="p-4 space-y-4">
      <div>
        <h4 className="text-[9px] text-neutral-500 uppercase tracking-widest mb-1">Mô tả cảnh quay</h4>
        <p className="text-neutral-300 leading-relaxed text-sm">{item.description}</p>
      </div>
      <div className="bg-black/40 p-3 rounded-sm border border-neutral-800/50">
        <h4 className="text-[9px] text-amber-500/60 uppercase tracking-widest mb-1 flex items-center gap-2">
          <AIIcon className="w-3 h-3" />
          AI Generative Prompt
        </h4>
        <p className="text-amber-500/40 font-mono text-[10px] break-words italic leading-relaxed">
          {item.prompt}
        </p>
      </div>
    </div>
  </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<TabType>('script');

  const tabs = [
    { id: 'script', label: 'Kịch bản', icon: <ScriptIcon className="w-4 h-4" /> },
    { id: 'techniques', label: 'Kỹ thuật', icon: <TechniqueIcon className="w-4 h-4" /> },
    { id: 'plan', label: 'Kế hoạch', icon: <PlanIcon className="w-4 h-4" /> },
    { id: 'storyboard', label: 'Storyboard', icon: <AIIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full">
      {/* Tab Navigation */}
      <div className="flex flex-wrap border-b border-neutral-800 mb-8 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-3 px-6 py-4 text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 border-b-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-amber-500 text-amber-500 bg-amber-500/5'
                : 'border-transparent text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/30'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'script' && (
          <div className="bg-black/20 p-8 border border-neutral-800/50 rounded-sm">
            <h3 className="text-amber-500 font-serif text-xl mb-6 flex items-center gap-3 italic">
              <ScriptIcon className="w-5 h-5 opacity-50" />
              Bản thảo kịch bản chi tiết
            </h3>
            <div className="text-neutral-400 leading-[2] text-sm whitespace-pre-wrap font-sans tracking-wide">
              {result.script}
            </div>
          </div>
        )}

        {activeTab === 'techniques' && (
          <div className="bg-black/20 p-8 border border-neutral-800/50 rounded-sm">
            <h3 className="text-amber-500 font-serif text-xl mb-6 flex items-center gap-3 italic">
              <TechniqueIcon className="w-5 h-5 opacity-50" />
              Phân tích kỹ thuật & Thị giác
            </h3>
            <div className="text-neutral-400 leading-[2] text-sm whitespace-pre-wrap font-sans tracking-wide">
              {result.techniques}
            </div>
          </div>
        )}

        {activeTab === 'plan' && (
          <div className="bg-black/20 p-8 border border-neutral-800/50 rounded-sm">
            <h3 className="text-amber-500 font-serif text-xl mb-6 flex items-center gap-3 italic">
              <PlanIcon className="w-5 h-5 opacity-50" />
              Kế hoạch sản xuất đề xuất
            </h3>
            <div className="text-neutral-400 leading-[2] text-sm whitespace-pre-wrap font-sans tracking-wide">
              {result.plan}
            </div>
          </div>
        )}

        {activeTab === 'storyboard' && (
          <div className="space-y-6">
            <h3 className="text-amber-500 font-serif text-xl mb-2 px-2 flex items-center gap-3 italic">
              <AIIcon className="w-5 h-5 opacity-50" />
              Phân cảnh Storyboard AI
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.storyboard.map((item, idx) => (
                <StoryboardItem key={idx} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisDisplay;

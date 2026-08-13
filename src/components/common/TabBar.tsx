import React from 'react';
import { X, RotateCw, MoreHorizontal } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useQueryClient } from '@tanstack/react-query';

export interface TabItem {
  id: string;
  title: string;
  icon?: React.ReactNode;
  closable?: boolean;
}

interface TabBarProps {
  tabs: TabItem[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onCloseOthers: (tabId: string) => void;
  onCloseAll: () => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onCloseOthers,
  onCloseAll,
}) => {
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries();
  };

  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-1.5 dark:border-slate-800 dark:bg-slate-950/80 overflow-x-auto select-none shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
        {tabs.map((tab) => {
          const isActive = activeTabId === tab.id;
          return (
            <div
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={cn(
                'group flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all shrink-0',
                isActive
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200 dark:bg-slate-900 dark:text-indigo-400 dark:border-slate-800'
                  : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-900/60'
              )}
            >
              {tab.icon && <span className="opacity-80">{tab.icon}</span>}
              <span>{tab.title}</span>

              {tab.closable !== false && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  className="rounded-md p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title="关闭页签"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1 pl-2 shrink-0 border-l border-slate-200 dark:border-slate-800">
        <button
          onClick={handleRefresh}
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          title="刷新页面数据 (TanStack Query 重新抓取)"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => onCloseOthers(activeTabId)}
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          title="关闭其他页签"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

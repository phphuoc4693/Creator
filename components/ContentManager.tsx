
import React, { useState, useMemo } from 'react';
import { List, Kanban, Calendar as CalendarIcon, Clock, Plus, X, AlignLeft, GripVertical, Video, Facebook, Youtube, Instagram, FileText, PenLine, Trash2, Medal, Trophy, Crown, Award, ChevronDown, Check, Target, Filter, BarChart3, PieChart, Users, ArrowUpRight, Globe, Layers, CalendarDays, ListTodo, Settings2, Flag, Hash, AlignLeft as AlignLeftIcon } from 'lucide-react';
import { ContentItem, Status, Priority, PlatformViews, Source, ContentStage } from '../types';

interface ContentManagerProps {
  items: ContentItem[];
  onUpdateStatus: (id: string, status: Status) => void;
  onAddItem: (title: string, date?: string) => void;
  onUpdateItem: (item: ContentItem) => void;
  onDeleteItem: (id: string) => void;
  onEditScript: (item: ContentItem) => void;
  onTogglePlatform: (id: string, platform: keyof ContentItem['platforms']) => void;
}

const statusColumns = [
  { key: Status.IDEA, label: 'Ý Tưởng', bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
  { key: Status.IN_PROGRESS, label: 'Đang Thực Hiện', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  { key: Status.COMPLETED, label: 'Đã Hoàn Thành', bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500' },
  { key: Status.POSTED, label: 'Đã Đăng', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
];

const priorityConfig = {
    [Priority.HIGH]: { color: 'text-red-700 bg-red-50 border-red-200', label: 'Cao' },
    [Priority.MEDIUM]: { color: 'text-orange-700 bg-orange-50 border-orange-200', label: 'Trung bình' },
    [Priority.LOW]: { color: 'text-slate-600 bg-slate-100 border-slate-200', label: 'Thấp' },
};

const stageConfig = {
    [ContentStage.UNAWARE]: { color: 'text-red-700 bg-red-50 border-red-200', label: 'Chưa biết' },
    [ContentStage.AWARENESS]: { color: 'text-blue-700 bg-blue-50 border-blue-200', label: 'Tìm hiểu' },
    [ContentStage.CONSIDERATION]: { color: 'text-orange-700 bg-orange-50 border-orange-200', label: 'So sánh' },
    [ContentStage.RETENTION]: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200', label: 'Đã mua' },
};

// --- MILESTONE CONFIGURATION ---
const MILESTONES = [
    { value: 50000, label: '50k', color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
    { value: 100000, label: '100k', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-300' },
    { value: 200000, label: '200k', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-300' },
    { value: 500000, label: '500k', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-300' },
    { value: 1000000, label: '1M', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-300' },
    { value: 2000000, label: '2M', color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-300' },
    { value: 5000000, label: '5M', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-300' },
    { value: 10000000, label: '10M', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-300' },
];

const PLATFORM_CONFIG = {
    tiktok: { icon: Video, label: 'TikTok', color: 'text-white', bg: 'bg-black', hover: 'hover:bg-slate-800' },
    facebook: { icon: Facebook, label: 'Facebook', color: 'text-white', bg: 'bg-blue-600', hover: 'hover:bg-blue-700' },
    youtube: { icon: Youtube, label: 'YouTube', color: 'text-white', bg: 'bg-red-600', hover: 'hover:bg-red-700' },
    instagram: { icon: Instagram, label: 'Instagram', color: 'text-white', bg: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500', hover: 'hover:opacity-90' },
};

const getMilestone = (views: number) => {
    for (let i = MILESTONES.length - 1; i >= 0; i--) {
        if (views >= MILESTONES[i].value) return MILESTONES[i];
    }
    return null;
};

export const ContentManager: React.FC<ContentManagerProps> = ({ items, onUpdateStatus, onAddItem, onUpdateItem, onDeleteItem, onEditScript, onTogglePlatform }) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'timeline' | 'calendar'>('list');
  const [newItemTitle, setNewItemTitle] = useState('');
  
  // Filters State
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterStage, setFilterStage] = useState<string>('all');
  const [filterDateStart, setFilterDateStart] = useState('');
  const [filterDateEnd, setFilterDateEnd] = useState('');
  
  const [showFilters, setShowFilters] = useState(false);

  // View Settings State
  const [showViewSettings, setShowViewSettings] = useState(false);
  const [visibleFields, setVisibleFields] = useState({
      priority: true,
      stage: true,
      date: true,
      channel: true,
      platforms: true,
      milestones: true,
  });
  
  // Modal States
  const [detailItem, setDetailItem] = useState<ContentItem | null>(null);
  const [awardItem, setAwardItem] = useState<ContentItem | null>(null);
  
  // Drag & Drop States
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
  
  const [isCreating, setIsCreating] = useState(false);
  const [createDate, setCreateDate] = useState('');

  // --- Filter Logic ---
  const filteredItems = useMemo(() => {
      return items.filter(item => {
          // Filter by Status
          if (filterStatus !== 'all' && item.status !== filterStatus) return false;
          
          // Filter by Priority
          if (filterPriority !== 'all' && item.priority !== filterPriority) return false;
          
          // Filter by Platform (check if the specific platform toggle is ON)
          if (filterPlatform !== 'all' && !item.platforms[filterPlatform as keyof typeof item.platforms]) return false;
          
          // Filter by Stage
          if (filterStage !== 'all' && item.stage !== filterStage) return false;

          // Filter by Date Range
          if (filterDateStart && item.dueDate < filterDateStart) return false;
          if (filterDateEnd && item.dueDate > filterDateEnd) return false;

          return true;
      });
  }, [items, filterStatus, filterPriority, filterPlatform, filterStage, filterDateStart, filterDateEnd]);

  // Pre-calculate grouped items for calendar view
  const calendarGroupedItems = useMemo(() => {
    const groups = filteredItems.reduce((acc, item) => {
        const date = item.dueDate || 'No Date';
        if(!acc[date]) acc[date] = [];
        acc[date].push(item);
        return acc;
    }, {} as Record<string, ContentItem[]>);
    return Object.entries(groups).sort((a,b) => b[0].localeCompare(a[0]));
  }, [filteredItems]);

  const hasActiveFilters = filterStatus !== 'all' || filterPriority !== 'all' || filterPlatform !== 'all' || filterStage !== 'all' || filterDateStart !== '' || filterDateEnd !== '';

  const clearFilters = () => {
      setFilterStatus('all');
      setFilterPriority('all');
      setFilterPlatform('all');
      setFilterStage('all');
      setFilterDateStart('');
      setFilterDateEnd('');
      setShowFilters(false);
  };

  const toggleVisibleField = (field: keyof typeof visibleFields) => {
      setVisibleFields(prev => ({ ...prev, [field]: !prev[field] }));
  };

  // --- Drag & Drop Handlers ---
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => { setDraggedItemId(id); }, 0);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverColumn(null);
  };

  const handleDragOverColumn = (e: React.DragEvent, status: Status) => {
    e.preventDefault(); 
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== status) {
        setDragOverColumn(status);
    }
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    e.stopPropagation();
    const id = e.dataTransfer.getData('text/plain');
    if (id && id !== 'undefined') {
      onUpdateStatus(id, status);
    }
    setDragOverColumn(null);
    setDraggedItemId(null);
  };

  // --- Common Sub-components ---

  const PlatformToggle = ({ item }: { item: ContentItem }) => (
      <div className="flex items-center space-x-1 bg-slate-50 p-1 rounded-lg border border-slate-200" onClick={(e) => e.stopPropagation()}>
          {Object.entries(PLATFORM_CONFIG).map(([key, config]) => {
              const isActive = item.platforms[key as keyof PlatformViews];
              const Icon = config.icon;
              return (
                  <button 
                    key={key}
                    onClick={() => onTogglePlatform(item.id, key as any)}
                    className={`p-1 rounded-md transition-all duration-200 ${isActive ? `${config.bg} text-white shadow-sm transform scale-105` : 'text-slate-300 hover:bg-slate-200 hover:text-slate-500'}`}
                    title={config.label}
                  >
                      <Icon size={12} />
                  </button>
              )
          })}
      </div>
  );

  const MedalDisplay = ({ item, onClick }: { item: ContentItem, onClick?: (e: React.MouseEvent) => void }) => {
      const achievedBadges = Object.entries(item.views || {}).map(([plat, views]) => {
          const milestone = getMilestone(views);
          if (!milestone) return null;
          return { platform: plat, milestone };
      }).filter(Boolean) as { platform: string, milestone: typeof MILESTONES[0] }[];

      if (achievedBadges.length === 0) {
          return (
              <button onClick={onClick} className="text-xs font-medium text-slate-400 hover:text-brand-600 hover:bg-brand-50 px-2 py-1 rounded-md border border-dashed border-slate-300 hover:border-brand-300 transition-all flex items-center group/add opacity-60 hover:opacity-100">
                  <Plus size={12} className="mr-1 group-hover/add:scale-110 transition-transform"/> Trao giải
              </button>
          );
      }

      return (
          <div className="flex flex-wrap gap-1.5" onClick={onClick}>
              {achievedBadges.map((badge, idx) => {
                  const config = PLATFORM_CONFIG[badge.platform as keyof typeof PLATFORM_CONFIG];
                  const Icon = config.icon;
                  return (
                      <div key={`${badge.platform}-${idx}`} 
                           className={`flex items-center space-x-1 pl-1.5 pr-2 py-0.5 rounded-full border text-[10px] font-bold shadow-sm cursor-pointer hover:scale-105 transition-transform bg-white text-slate-700 border-slate-200 hover:border-brand-300`}
                           title={`${config.label}: ${badge.milestone.label}`}
                      >
                          <div className={`p-0.5 rounded-full ${config.bg} text-white mr-0.5`}><Icon size={8} /></div>
                          <span>{badge.milestone.label}</span>
                      </div>
                  );
              })}
          </div>
      );
  };

  // --- ITEM DETAIL MODAL (QUICK EDIT) ---
  const ItemDetailModal = () => {
      if (!detailItem) return null;
      
      const handleSave = () => {
          onUpdateItem(detailItem);
          setDetailItem(null);
      };

      return (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in font-vietnam">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-0 overflow-hidden">
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-800 flex items-center">
                          <Settings2 size={18} className="mr-2 text-brand-600"/> Tùy Chỉnh Nhanh
                      </h3>
                      <button onClick={() => setDetailItem(null)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-200 rounded-full"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 space-y-5">
                      {/* Title */}
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tiêu đề Video</label>
                          <input 
                            value={detailItem.title}
                            onChange={(e) => setDetailItem({...detailItem, title: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-brand-500 outline-none"
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                          {/* Priority */}
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center"><Flag size={14} className="mr-1"/> Độ ưu tiên</label>
                              <select 
                                value={detailItem.priority}
                                onChange={(e) => setDetailItem({...detailItem, priority: e.target.value as Priority})}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                              >
                                  {Object.entries(priorityConfig).map(([k, v]) => (
                                      <option key={k} value={k}>{v.label}</option>
                                  ))}
                              </select>
                          </div>
                          {/* Stage */}
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center"><Layers size={14} className="mr-1"/> Giai đoạn</label>
                              <select 
                                value={detailItem.stage}
                                onChange={(e) => setDetailItem({...detailItem, stage: e.target.value as ContentStage})}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                              >
                                  {Object.entries(stageConfig).map(([k, v]) => (
                                      <option key={k} value={k}>{v.label}</option>
                                  ))}
                              </select>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                           {/* Date */}
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center"><CalendarIcon size={14} className="mr-1"/> Ngày đăng</label>
                              <input 
                                type="date"
                                value={detailItem.dueDate}
                                onChange={(e) => setDetailItem({...detailItem, dueDate: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                              />
                          </div>
                          {/* Channel */}
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center"><Hash size={14} className="mr-1"/> Kênh / Nguồn</label>
                              <select 
                                value={detailItem.channel}
                                onChange={(e) => setDetailItem({...detailItem, channel: e.target.value as Source})}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                              >
                                  {Object.values(Source).map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                          </div>
                      </div>

                      {/* Description */}
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center"><AlignLeftIcon size={14} className="mr-1"/> Mô tả / Ghi chú</label>
                          <textarea 
                            value={detailItem.description || ''}
                            onChange={(e) => setDetailItem({...detailItem, description: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none h-20 resize-none"
                            placeholder="Ghi chú thêm về video này..."
                          />
                      </div>
                      
                      {/* Platforms Toggle (Mini) */}
                      <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Đăng tải trên</label>
                         <div className="flex gap-2">
                             {Object.keys(detailItem.platforms).map((plat) => {
                                 const key = plat as keyof PlatformViews;
                                 const isActive = detailItem.platforms[key];
                                 const config = PLATFORM_CONFIG[key as keyof typeof PLATFORM_CONFIG];
                                 const Icon = config.icon;
                                 return (
                                     <button 
                                        key={key}
                                        onClick={() => setDetailItem({...detailItem, platforms: {...detailItem.platforms, [key]: !isActive}})}
                                        className={`flex items-center px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${isActive ? `${config.bg} text-white border-transparent` : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                                     >
                                         <Icon size={14} className="mr-1.5"/> {config.label}
                                     </button>
                                 )
                             })}
                         </div>
                      </div>
                  </div>

                  <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end space-x-3">
                      <button onClick={() => setDetailItem(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-bold text-sm transition">Hủy</button>
                      <button onClick={handleSave} className="px-5 py-2 bg-brand-600 text-white rounded-lg font-bold text-sm hover:bg-brand-700 shadow-sm transition">Lưu Thay Đổi</button>
                  </div>
              </div>
          </div>
      )
  };

  // --- Award Matrix Modal ---
  const AwardMatrixModal = () => {
      if (!awardItem) return null;
      
      const currentViews = awardItem.views || {};

      const handleSetMilestone = (platform: keyof PlatformViews, value: number) => {
          const newViews = { ...currentViews, [platform]: value };
          onUpdateItem({ ...awardItem, views: newViews });
      };

      return (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <div>
                          <h3 className="text-xl font-bold text-slate-800 flex items-center"><Trophy className="mr-2 text-yellow-500"/> Trao Giải Thưởng Video</h3>
                          <p className="text-slate-500 text-sm mt-1">{awardItem.title}</p>
                      </div>
                      <button onClick={() => setAwardItem(null)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
                  </div>

                  <div className="space-y-6">
                      {Object.entries(PLATFORM_CONFIG).map(([key, config]) => {
                          const Icon = config.icon;
                          const currentVal = (currentViews as any)[key] || 0;
                          const currentMilestone = getMilestone(currentVal);

                          return (
                              <div key={key} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                  <div className="flex items-center space-x-3 mb-3">
                                      <div className={`p-2 rounded-lg ${config.bg} text-white shadow-sm`}>
                                          <Icon size={18} />
                                      </div>
                                      <span className="font-bold text-slate-700">{config.label}</span>
                                      {currentMilestone && (
                                          <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full border ${currentMilestone.bg} ${currentMilestone.color} ${currentMilestone.border}`}>
                                              Đạt {currentMilestone.label}
                                          </span>
                                      )}
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-2">
                                      {MILESTONES.map(m => (
                                          <button 
                                            key={m.value}
                                            onClick={() => handleSetMilestone(key as any, m.value)}
                                            className={`px-2 py-1 rounded text-[10px] font-bold border transition-all ${currentVal >= m.value ? `${m.bg} ${m.color} ${m.border} ring-1 ring-offset-1 ring-slate-200` : 'bg-white border-slate-200 text-slate-400 hover:border-brand-300 hover:text-brand-600'}`}
                                          >
                                              {m.label}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                          )
                      })}
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="p-6 h-full flex flex-col font-vietnam animate-fade-in">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                    <ListTodo className="mr-2 text-brand-600" /> Quản Lý Nội Dung
                </h2>
                <div className="flex items-center text-sm text-slate-500 mt-1">
                    <span className="font-bold text-slate-700 mr-1">{filteredItems.length}</span> công việc
                    {hasActiveFilters && <span className="ml-2 text-brand-600 font-medium">(Đang lọc)</span>}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <div className="bg-slate-100 p-1 rounded-lg flex shadow-inner">
                    <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Dạng Danh sách"><AlignLeft size={18}/></button>
                    <button onClick={() => setViewMode('kanban')} className={`p-2 rounded-md transition-all ${viewMode === 'kanban' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Dạng Kanban"><Kanban size={18}/></button>
                    <button onClick={() => setViewMode('calendar')} className={`p-2 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Dạng Lịch"><CalendarIcon size={18}/></button>
                </div>

                <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block"></div>

                <button 
                    onClick={() => { setShowViewSettings(!showViewSettings); setShowFilters(false); }}
                    className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center transition-all ${showViewSettings ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                >
                    <Settings2 size={16} className="mr-2"/> Tùy chỉnh
                </button>

                <button 
                    onClick={() => { setShowFilters(!showFilters); setShowViewSettings(false); }}
                    className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center transition-all ${showFilters || hasActiveFilters ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                >
                    <Filter size={16} className="mr-2"/> Bộ Lọc
                </button>

                <button 
                    onClick={() => { setIsCreating(true); setNewItemTitle(''); }}
                    className="bg-brand-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center hover:bg-brand-700 transition shadow-sm"
                >
                    <Plus size={18} className="mr-1"/> Thêm Video
                </button>
            </div>
        </div>

        {/* CREATE NEW ITEM ROW */}
        {isCreating && (
            <div className="mb-6 bg-white border-2 border-brand-200 rounded-xl p-4 shadow-lg animate-fade-in flex flex-col md:flex-row gap-4 items-center">
                <input 
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    placeholder="Nhập tiêu đề video mới..."
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none font-medium"
                    autoFocus
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && newItemTitle.trim()) {
                            onAddItem(newItemTitle, createDate);
                            setIsCreating(false);
                            setNewItemTitle('');
                        }
                    }}
                />
                <input 
                    type="date" 
                    value={createDate}
                    onChange={(e) => setCreateDate(e.target.value)}
                    className="border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 outline-none text-slate-600 font-medium"
                />
                <div className="flex gap-2">
                    <button 
                        onClick={() => {
                            if (newItemTitle.trim()) {
                                onAddItem(newItemTitle, createDate);
                                setIsCreating(false);
                                setNewItemTitle('');
                            }
                        }}
                        className="bg-brand-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-700"
                    >
                        Tạo
                    </button>
                    <button onClick={() => setIsCreating(false)} className="text-slate-500 px-3 py-2 hover:bg-slate-100 rounded-lg"><X size={20}/></button>
                </div>
            </div>
        )}

        {/* VIEW SETTINGS PANEL */}
        {showViewSettings && (
            <div className="mb-6 bg-white border border-slate-200 rounded-xl p-5 shadow-lg animate-fade-in relative z-20">
                <div className="flex justify-between items-center mb-4">
                     <div>
                        <h3 className="text-sm font-bold text-slate-800">Tùy chỉnh cột hiển thị</h3>
                        <p className="text-xs text-slate-500">Chọn các thông tin bạn muốn xem trên bảng.</p>
                     </div>
                     <button onClick={() => setShowViewSettings(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full"><X size={18}/></button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                     {[
                         { id: 'priority', label: 'Độ ưu tiên (Priority)' },
                         { id: 'stage', label: 'Giai đoạn (Stage)' },
                         { id: 'date', label: 'Ngày (Date)' },
                         { id: 'channel', label: 'Nguồn Kênh' },
                         { id: 'platforms', label: 'Nền tảng' },
                         { id: 'milestones', label: 'Mốc View / Giải' },
                     ].map(field => (
                        <label key={field.id} className={`flex items-center space-x-3 cursor-pointer p-3 rounded-xl border transition-all ${visibleFields[field.id as keyof typeof visibleFields] ? 'bg-brand-50 border-brand-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${visibleFields[field.id as keyof typeof visibleFields] ? 'bg-brand-500 border-brand-500 text-white' : 'border-slate-300 bg-white'}`}>
                                {visibleFields[field.id as keyof typeof visibleFields] && <Check size={14} strokeWidth={3}/>}
                            </div>
                            <input type="checkbox" checked={visibleFields[field.id as keyof typeof visibleFields]} onChange={() => toggleVisibleField(field.id as any)} className="hidden"/>
                            <span className={`text-xs font-bold ${visibleFields[field.id as keyof typeof visibleFields] ? 'text-brand-700' : 'text-slate-600'}`}>{field.label}</span>
                        </label>
                     ))}
                </div>
            </div>
        )}

        {/* FILTERS PANEL */}
        {showFilters && (
            <div className="mb-6 bg-white border border-slate-200 rounded-xl p-4 shadow-sm animate-fade-in grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Trạng thái</label>
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500">
                        <option value="all">Tất cả</option>
                        {statusColumns.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Độ ưu tiên</label>
                    <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500">
                        <option value="all">Tất cả</option>
                        {Object.entries(priorityConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Giai đoạn (Stage)</label>
                    <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500">
                        <option value="all">Tất cả</option>
                        {Object.entries(stageConfig).map(([k, v]) => <option key={k} value={v.label}>{v.label}</option>)}
                    </select>
                </div>
                <div className="flex items-end">
                     <button onClick={clearFilters} className="text-red-500 text-sm font-bold hover:bg-red-50 px-3 py-2 rounded-lg transition w-full border border-transparent hover:border-red-200">
                         Xóa bộ lọc
                     </button>
                </div>
            </div>
        )}

        {/* MAIN CONTENT VIEW */}
        <div className="flex-1 overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
            
            {/* VIEW: LIST */}
            {viewMode === 'list' && (
                <div className="overflow-auto h-full">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 sticky top-0 z-10 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <tr>
                                <th className="p-4 border-b border-slate-200 w-10">#</th>
                                <th className="p-4 border-b border-slate-200 min-w-[250px]">Tiêu đề Video</th>
                                <th className="p-4 border-b border-slate-200">Trạng thái</th>
                                {visibleFields.channel && <th className="p-4 border-b border-slate-200">Kênh Nguồn</th>}
                                {visibleFields.platforms && <th className="p-4 border-b border-slate-200 text-center">Nền tảng</th>}
                                {visibleFields.milestones && <th className="p-4 border-b border-slate-200">Giải thưởng/Mốc View</th>}
                                <th className="p-4 border-b border-slate-200 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredItems.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-slate-50 transition group">
                                    <td className="p-4 text-slate-400 font-medium">{idx + 1}</td>
                                    <td 
                                        className="p-4 cursor-pointer hover:bg-slate-100/50 transition-colors"
                                        onClick={() => setDetailItem(item)}
                                        title="Bấm để chỉnh sửa chi tiết"
                                    >
                                        <div className="font-bold text-slate-800 text-sm mb-1 group-hover:text-brand-600 transition-colors">{item.title}</div>
                                        <div className="flex items-center gap-2 text-xs flex-wrap">
                                            {visibleFields.priority && <span className={`px-1.5 py-0.5 rounded border ${priorityConfig[item.priority].color}`}>{priorityConfig[item.priority].label}</span>}
                                            {visibleFields.stage && item.stage && <span className={`px-1.5 py-0.5 rounded border ${stageConfig[item.stage].color}`}>{stageConfig[item.stage].label}</span>}
                                            {visibleFields.date && <span className="text-slate-400 flex items-center"><CalendarIcon size={10} className="mr-1"/> {item.dueDate}</span>}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <select 
                                            value={item.status}
                                            onChange={(e) => onUpdateStatus(item.id, e.target.value as Status)}
                                            className="bg-transparent text-xs font-bold border border-slate-200 rounded-md px-2 py-1 outline-none focus:border-brand-500 cursor-pointer"
                                        >
                                            {statusColumns.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                                        </select>
                                    </td>
                                    {visibleFields.channel && (
                                        <td className="p-4">
                                             <span className={`text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-600`}>{item.channel || 'Đa kênh'}</span>
                                        </td>
                                    )}
                                    {visibleFields.platforms && (
                                        <td className="p-4">
                                            <div className="flex justify-center">
                                                <PlatformToggle item={item} />
                                            </div>
                                        </td>
                                    )}
                                    {visibleFields.milestones && (
                                        <td className="p-4">
                                            <MedalDisplay item={item} onClick={() => setAwardItem(item)} />
                                        </td>
                                    )}
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => onEditScript(item)}
                                                className={`p-2 rounded-lg border transition ${item.script ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-white text-slate-400 border-slate-200 hover:text-brand-600'}`}
                                                title="Soạn thảo kịch bản"
                                            >
                                                <FileText size={16} />
                                            </button>
                                            <button onClick={() => onDeleteItem(item.id)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition"><Trash2 size={16}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* VIEW: KANBAN */}
            {viewMode === 'kanban' && (
                <div className="flex-1 overflow-x-auto p-6 bg-slate-50">
                    <div className="flex gap-6 h-full min-w-[1000px]">
                        {statusColumns.map(col => {
                            const colItems = filteredItems.filter(i => i.status === col.key);
                            return (
                                <div 
                                    key={col.key} 
                                    className="flex-1 flex flex-col min-w-[280px] bg-slate-100/50 rounded-2xl border border-slate-200/60"
                                    onDragOver={(e) => handleDragOverColumn(e, col.key)}
                                    onDrop={(e) => handleDrop(e, col.key)}
                                >
                                    {/* Column Header */}
                                    <div className={`p-4 rounded-t-2xl border-b border-slate-200 bg-white flex justify-between items-center sticky top-0 z-10`}>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${col.dot}`}></div>
                                            <h3 className="font-bold text-slate-700 text-sm">{col.label}</h3>
                                        </div>
                                        <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-0.5 rounded-md">{colItems.length}</span>
                                    </div>

                                    {/* Column Items */}
                                    <div className={`p-3 space-y-3 overflow-y-auto custom-scrollbar flex-1 transition-colors ${dragOverColumn === col.key ? 'bg-brand-50/50' : ''}`}>
                                        {colItems.map(item => (
                                            <div 
                                                key={item.id}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, item.id)}
                                                onDragEnd={handleDragEnd}
                                                onClick={() => setDetailItem(item)}
                                                className={`bg-white p-4 rounded-xl border shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-all group relative ${draggedItemId === item.id ? 'opacity-50 border-dashed border-slate-400' : 'border-slate-200'}`}
                                            >
                                                {/* Priority & Stage Badges */}
                                                <div className="flex gap-2 mb-2">
                                                    {visibleFields.priority && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${priorityConfig[item.priority].color}`}>{priorityConfig[item.priority].label}</span>}
                                                    {visibleFields.stage && item.stage && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${stageConfig[item.stage].color}`}>{stageConfig[item.stage].label}</span>}
                                                </div>

                                                <h4 className="font-bold text-slate-800 text-sm mb-3 leading-snug">{item.title}</h4>
                                                
                                                <div className="flex justify-between items-center mb-3">
                                                    {visibleFields.platforms ? <PlatformToggle item={item} /> : <div></div>}
                                                    {visibleFields.date && <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-1.5 py-0.5 rounded">{item.dueDate}</span>}
                                                </div>

                                                <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
                                                    {visibleFields.milestones ? <MedalDisplay item={item} onClick={(e) => { e?.stopPropagation(); setAwardItem(item); }} /> : <div></div>}
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={(e) => { e.stopPropagation(); onEditScript(item); }} className={`p-1.5 rounded hover:bg-slate-100 ${item.script ? 'text-purple-500' : 'text-slate-400'}`} title="Script"><FileText size={14}/></button>
                                                        <button onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-500"><Trash2 size={14}/></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button 
                                            onClick={() => { setIsCreating(true); setNewItemTitle(''); }}
                                            className="w-full py-2 border-2 border-dashed border-slate-300 rounded-xl text-slate-400 font-bold text-xs hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50 transition"
                                        >
                                            + Thêm thẻ
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* VIEW: CALENDAR */}
            {viewMode === 'calendar' && (
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-4xl mx-auto space-y-6">
                        {/* Group items by date for a simple list view */}
                        {calendarGroupedItems.map(([date, items]) => (
                            <div key={date} className="relative pl-8 border-l-2 border-slate-200">
                                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-brand-500 border-4 border-white shadow-sm"></div>
                                <h3 className="text-sm font-bold text-slate-500 mb-3 bg-slate-50 inline-block px-3 py-1 rounded-lg border border-slate-100">{date === 'No Date' ? 'Chưa lên lịch' : `Ngày ${date}`}</h3>
                                <div className="space-y-3">
                                    {items.map(item => (
                                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-brand-300 transition group">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-2 h-10 rounded-full ${statusColumns.find(s => s.key === item.status)?.bg.replace('bg-', 'bg-') || 'bg-slate-200'}`}></div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-xs text-slate-500">{statusColumns.find(s => s.key === item.status)?.label}</span>
                                                        <span className="text-slate-300">•</span>
                                                        {visibleFields.platforms && <PlatformToggle item={item} />}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <button onClick={() => onEditScript(item)} className="text-sm font-bold text-brand-600 hover:underline">Xem chi tiết</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <AwardMatrixModal />
        <ItemDetailModal />
    </div>
  );
};

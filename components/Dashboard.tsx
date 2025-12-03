
import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend, ComposedChart, Line } from 'recharts';
import { Lightbulb, Video, MessageSquare, BookHeart, Trophy, Target, Medal, AlertTriangle, Layers, Plus, Trash2, Settings, TrendingUp, Activity, CheckCircle2, Zap, ArrowUpRight, BarChart3, Calendar, MousePointerClick, Clock } from 'lucide-react';
import { ContentItem, VideoIdea, CommentIdea, PersonalStory, ContentStage, MedalGoal, Status } from '../types';

interface DashboardProps {
  contentItems: ContentItem[];
  videoIdeas: VideoIdea[];
  commentIdeas: CommentIdea[];
  personalStories: PersonalStory[];
}

// Configuration for Lifecycle Stages
const STAGE_CONFIG = {
    [ContentStage.UNAWARE]: { color: '#ef4444', label: 'Chưa biết', desc: 'Đánh vào nỗi đau' },
    [ContentStage.AWARENESS]: { color: '#3b82f6', label: 'Tìm hiểu', desc: 'Giáo dục giải pháp' },
    [ContentStage.CONSIDERATION]: { color: '#f97316', label: 'So sánh', desc: 'USP & Niềm tin' },
    [ContentStage.RETENTION]: { color: '#10b981', label: 'Đã mua', desc: 'Chăm sóc & Upsell' },
};

const MILESTONES_VALUES = [
    { val: 50000, label: '50k' },
    { val: 100000, label: '100k' },
    { val: 200000, label: '200k' },
    { val: 500000, label: '500k' },
    { val: 1000000, label: '1M' },
    { val: 2000000, label: '2M' },
    { val: 5000000, label: '5M' },
];

export const Dashboard: React.FC<DashboardProps> = ({ contentItems, videoIdeas, commentIdeas, personalStories }) => {
  // State for Goals
  const [customMedalGoals, setCustomMedalGoals] = useState<MedalGoal[]>([
      { id: 'default1', milestoneValue: 50000, targetCount: 10 }
  ]);
  const [stageTargets, setStageTargets] = useState<Record<ContentStage, number>>({
      [ContentStage.UNAWARE]: 5,
      [ContentStage.AWARENESS]: 5,
      [ContentStage.CONSIDERATION]: 3,
      [ContentStage.RETENTION]: 3
  });
  
  // UI State
  const [showGoalSettings, setShowGoalSettings] = useState(false);
  const [newGoalMilestone, setNewGoalMilestone] = useState(50000);
  const [newGoalCount, setNewGoalCount] = useState(5);
  const [backlogSafetyTarget, setBacklogSafetyTarget] = useState(10);
  
  // Performance State
  const [perfTimeRange, setPerfTimeRange] = useState<'week' | 'month' | 'year'>('month');

  // --- LOGIC: IDEA VELOCITY & BACKLOG ---
  const totalVideoIdeas = videoIdeas.length;
  const totalCommentIdeas = commentIdeas.length;
  const totalStories = personalStories.length;
  const totalBacklog = totalVideoIdeas + totalCommentIdeas + totalStories;
  
  // Calculate "New Ideas This Week" (Velocity)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const newVideos = videoIdeas.filter(i => new Date(i.dateSaved) >= oneWeekAgo).length;
  const newStories = personalStories.filter(i => new Date(i.dateSaved) >= oneWeekAgo).length;
  const newComments = Math.floor(commentIdeas.length * 0.3); // Mocking since no date
  const weeklyVelocity = newVideos + newComments + newStories;

  const backlogHealth = Math.min((totalBacklog / backlogSafetyTarget) * 100, 100);
  const isBacklogHealthy = totalBacklog >= backlogSafetyTarget;

  // Mock Data for Idea Trend Chart
  const velocityData = [
      { name: 'T1', ideas: Math.max(0, weeklyVelocity - 5) },
      { name: 'T2', ideas: Math.max(2, weeklyVelocity - 2) },
      { name: 'T3', ideas: Math.max(1, weeklyVelocity - 8) },
      { name: 'Tuần này', ideas: weeklyVelocity },
  ];

  // --- LOGIC: LIFECYCLE MATRIX ---
  const stageCounts = {
      [ContentStage.UNAWARE]: 0,
      [ContentStage.AWARENESS]: 0,
      [ContentStage.CONSIDERATION]: 0,
      [ContentStage.RETENTION]: 0,
  };

  contentItems.forEach(item => {
      if (item.stage) {
          stageCounts[item.stage]++;
      }
  });

  const matrixData = Object.entries(STAGE_CONFIG).map(([key, config]) => ({
      name: config.label,
      key: key as ContentStage,
      value: stageCounts[key as ContentStage],
      target: stageTargets[key as ContentStage],
      color: config.color,
      desc: config.desc
  }));

  // --- LOGIC: PRODUCTION PERFORMANCE CHART ---
  const performanceData = useMemo(() => {
      const now = new Date();
      let dataPoints: { name: string, count: number, views: number }[] = [];
      const finishedItems = contentItems.filter(i => i.status === Status.POSTED || i.status === Status.COMPLETED);

      const getTotalViews = (item: ContentItem) => {
          if (!item.views) return 0;
          return Object.values(item.views).reduce((a, b) => (a || 0) + (b || 0), 0) || 0;
      };

      if (perfTimeRange === 'week') {
          for (let i = 6; i >= 0; i--) {
              const d = new Date(now);
              d.setDate(now.getDate() - i);
              const dayStr = d.toLocaleDateString('vi-VN', { weekday: 'short' });
              const dateStr = d.toISOString().split('T')[0];
              const itemsInDay = finishedItems.filter(item => item.dueDate === dateStr);
              dataPoints.push({
                  name: dayStr,
                  count: itemsInDay.length,
                  views: itemsInDay.reduce((acc, item) => acc + getTotalViews(item), 0)
              });
          }
      } else if (perfTimeRange === 'month') {
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          for (let w = 1; w <= 4; w++) {
              const itemsInWeek = finishedItems.filter(item => {
                  const d = new Date(item.dueDate);
                  return d.getMonth() === currentMonth && d.getFullYear() === currentYear && Math.ceil(d.getDate() / 7) === w;
              });
              dataPoints.push({
                  name: `Tuần ${w}`,
                  count: itemsInWeek.length,
                  views: itemsInWeek.reduce((acc, item) => acc + getTotalViews(item), 0)
              });
          }
      } else {
          const currentYear = now.getFullYear();
          for (let m = 0; m < 12; m++) {
              const itemsInMonth = finishedItems.filter(item => {
                  const d = new Date(item.dueDate);
                  return d.getMonth() === m && d.getFullYear() === currentYear;
              });
              dataPoints.push({
                  name: `T${m + 1}`,
                  count: itemsInMonth.length,
                  views: itemsInMonth.reduce((acc, item) => acc + getTotalViews(item), 0)
              });
          }
      }
      return dataPoints;
  }, [contentItems, perfTimeRange]);

  const totalVideosPeriod = performanceData.reduce((acc, d) => acc + d.count, 0);
  const totalViewsPeriod = performanceData.reduce((acc, d) => acc + d.views, 0);

  // --- LOGIC: MEDAL GOALS ---
  const calculateGoalProgress = (milestoneVal: number) => {
      let count = 0;
      contentItems.forEach(item => {
          if (item.views) {
              const passed = Object.values(item.views).some((views) => (views as number) >= milestoneVal);
              if (passed) count++;
          }
      });
      return count;
  };

  const addCustomGoal = () => {
      const newId = Date.now().toString();
      setCustomMedalGoals([...customMedalGoals, { id: newId, milestoneValue: newGoalMilestone, targetCount: newGoalCount }]);
  };

  const removeCustomGoal = (id: string) => {
      setCustomMedalGoals(customMedalGoals.filter(g => g.id !== id));
  };

  const updateStageTarget = (stage: ContentStage, val: number) => {
      setStageTargets(prev => ({ ...prev, [stage]: val }));
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in font-vietnam bg-slate-50/50 pb-24 h-full overflow-y-auto">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
          <div>
              <h2 className="text-2xl font-extrabold text-slate-800">Dashboard</h2>
              <p className="text-sm text-slate-500 font-medium">Tổng quan hiệu suất và sức khỏe kênh.</p>
          </div>
          <button 
            onClick={() => setShowGoalSettings(!showGoalSettings)}
            className={`flex items-center text-xs font-bold px-3 py-2 rounded-lg transition-all shadow-sm ${showGoalSettings ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
              <Settings size={14} className="mr-2"/> 
              {showGoalSettings ? 'Đóng Cấu Hình' : 'Cấu Hình KPI'}
          </button>
      </div>

      {/* ROW 1: OVERVIEW METRICS (4 COMPACT CARDS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Backlog Health */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Kho Ý Tưởng</div>
                      <div className="text-2xl font-black text-slate-800 mt-1">{totalBacklog}</div>
                  </div>
                  <div className={`p-2 rounded-lg ${isBacklogHealthy ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      {isBacklogHealthy ? <Lightbulb size={20}/> : <AlertTriangle size={20}/>}
                  </div>
              </div>
              <div>
                 <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                     <span>An toàn: {backlogSafetyTarget}</span>
                     <span className={isBacklogHealthy ? 'text-emerald-500' : 'text-red-500'}>{backlogHealth.toFixed(0)}%</span>
                 </div>
                 <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${isBacklogHealthy ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${backlogHealth}%` }}></div>
                 </div>
              </div>
          </div>

          {/* Card 2: Idea Velocity */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tốc Độ Mới</div>
                      <div className="text-2xl font-black text-blue-600 mt-1">+{weeklyVelocity}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <Zap size={20}/>
                  </div>
              </div>
              <div className="text-xs text-slate-500 font-medium flex items-center">
                  <TrendingUp size={12} className="mr-1 text-blue-500"/> Ý tưởng tuần này
              </div>
          </div>

          {/* Card 3: Production Count */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Video Hoàn Thành</div>
                      <div className="text-2xl font-black text-slate-800 mt-1">{totalVideosPeriod}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                      <CheckCircle2 size={20}/>
                  </div>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                  Trong {perfTimeRange === 'week' ? '7 ngày qua' : perfTimeRange === 'month' ? 'tháng này' : 'năm nay'}
              </div>
          </div>

          {/* Card 4: Total Views */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tổng Lượt Xem</div>
                      <div className="text-2xl font-black text-orange-500 mt-1">{(totalViewsPeriod/1000).toFixed(1)}k</div>
                  </div>
                  <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
                      <MousePointerClick size={20}/>
                  </div>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                  Ước tính (Period)
              </div>
          </div>
      </div>

      {/* ROW 2: ANALYSIS CHARTS (2 LARGE COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: Idea Trends & Breakdown */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col h-full">
               <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-slate-800 text-sm flex items-center uppercase tracking-wide">
                       <Activity className="mr-2 text-brand-600" size={16}/> Xu hướng Ý tưởng
                   </h3>
               </div>
               
               <div className="flex flex-col md:flex-row gap-4 h-full">
                   {/* Mini Breakdown List */}
                   <div className="w-full md:w-1/3 space-y-2 flex flex-col justify-center">
                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 flex items-center justify-between">
                            <div className="flex items-center text-xs font-bold text-blue-700"><Video size={14} className="mr-2"/> Video</div>
                            <span className="font-black text-blue-700">{totalVideoIdeas}</span>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-xl border border-purple-100 flex items-center justify-between">
                            <div className="flex items-center text-xs font-bold text-purple-700"><MessageSquare size={14} className="mr-2"/> Insight</div>
                            <span className="font-black text-purple-700">{totalCommentIdeas}</span>
                        </div>
                        <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 flex items-center justify-between">
                            <div className="flex items-center text-xs font-bold text-amber-700"><BookHeart size={14} className="mr-2"/> Story</div>
                            <span className="font-black text-amber-700">{totalStories}</span>
                        </div>
                   </div>

                   {/* Area Chart */}
                   <div className="flex-1 min-h-[160px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={velocityData}>
                                <defs>
                                    <linearGradient id="colorIdeas" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }} itemStyle={{ color: '#0ea5e9' }} />
                                <Area type="monotone" dataKey="ideas" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorIdeas)" />
                            </AreaChart>
                        </ResponsiveContainer>
                   </div>
               </div>
          </div>

          {/* Chart 2: Production Performance */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col h-full">
               <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center uppercase tracking-wide">
                        <BarChart3 className="mr-2 text-brand-600" size={16}/> Hiệu suất sản xuất
                    </h3>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg">
                        {['week', 'month', 'year'].map((r) => (
                            <button 
                                key={r}
                                onClick={() => setPerfTimeRange(r as any)}
                                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all uppercase ${perfTimeRange === r ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {r === 'week' ? 'Tuần' : r === 'month' ? 'Tháng' : 'Năm'}
                            </button>
                        ))}
                    </div>
               </div>

               <div className="flex-1 min-h-[160px]">
                   <ResponsiveContainer width="100%" height="100%">
                       <ComposedChart data={performanceData} margin={{ top: 10, right: 0, bottom: 0, left: -20 }}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#f1f5f9" vertical={false} strokeDasharray="3 3" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} dy={10} />
                            <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                            <YAxis yAxisId="right" orientation="right" hide />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                            <Bar yAxisId="left" dataKey="count" name="Video" fill="url(#colorCount)" radius={[4, 4, 0, 0]} barSize={20} />
                            <Line yAxisId="right" type="monotone" dataKey="views" name="View" stroke="#f59e0b" strokeWidth={2} dot={false} />
                       </ComposedChart>
                   </ResponsiveContainer>
               </div>
          </div>
      </div>

      {/* ROW 3: STRATEGY MATRIX & GOALS (2 COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Panel 1: Lifecycle Matrix */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex justify-between items-center mb-5">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center uppercase tracking-wide">
                        <Layers className="mr-2 text-brand-600" size={16}/> Phễu nội dung
                    </h3>
                    {showGoalSettings && <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded font-bold">Editing Targets</span>}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {matrixData.map((stage) => {
                        const percent = Math.min((stage.value / stage.target) * 100, 100);
                        const isLow = stage.value < stage.target;
                        return (
                            <div key={stage.key} className={`border rounded-xl p-3 flex flex-col justify-between transition-all ${isLow ? 'bg-white border-slate-200' : 'bg-slate-50 border-transparent'}`}>
                                <div>
                                    <div className="text-[10px] font-bold uppercase mb-1" style={{ color: stage.color }}>{stage.name}</div>
                                    <div className="flex items-baseline mb-2">
                                        <span className="text-xl font-black text-slate-800">{stage.value}</span>
                                        <span className="text-[10px] text-slate-400 font-bold ml-1">/{stage.target}</span>
                                    </div>
                                </div>
                                
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-1">
                                    <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: stage.color }}></div>
                                </div>
                                
                                {showGoalSettings && (
                                    <div className="flex justify-between mt-2 pt-2 border-t border-slate-50">
                                        <button onClick={() => updateStageTarget(stage.key, Math.max(1, stage.target - 1))} className="text-slate-400 hover:text-red-500 font-bold text-xs">-</button>
                                        <button onClick={() => updateStageTarget(stage.key, stage.target + 1)} className="text-slate-400 hover:text-emerald-500 font-bold text-xs">+</button>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
          </div>

          {/* Panel 2: Viral Goals */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex justify-between items-center mb-5">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center uppercase tracking-wide">
                        <Trophy className="mr-2 text-yellow-500" size={16}/> Mục tiêu Viral
                    </h3>
                </div>

                <div className="space-y-3 max-h-[180px] overflow-y-auto custom-scrollbar pr-1">
                    {customMedalGoals.map((goal) => {
                        const current = calculateGoalProgress(goal.milestoneValue);
                        const progress = Math.min((current / goal.targetCount) * 100, 100);
                        const milestoneLabel = MILESTONES_VALUES.find(m => m.val === goal.milestoneValue)?.label || `${goal.milestoneValue/1000}k`;
                        const isDone = current >= goal.targetCount;

                        return (
                            <div key={goal.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 relative group">
                                <div className="flex-1">
                                    <div className="flex justify-between text-xs font-bold mb-1.5">
                                        <span className="text-slate-700">Mốc {milestoneLabel} View</span>
                                        <span className={isDone ? 'text-emerald-600' : 'text-slate-500'}>{current}/{goal.targetCount} video</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-1000 ${isDone ? 'bg-yellow-500' : 'bg-brand-500'}`} style={{ width: `${progress}%` }}></div>
                                    </div>
                                </div>
                                {showGoalSettings && (
                                    <button onClick={() => removeCustomGoal(goal.id)} className="ml-3 text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
                                )}
                            </div>
                        )
                    })}

                    {showGoalSettings && (
                        <div className="flex gap-2 items-center p-3 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                             <select 
                                value={newGoalMilestone} 
                                onChange={(e) => setNewGoalMilestone(parseInt(e.target.value))}
                                className="bg-white border border-slate-300 text-xs font-bold rounded px-2 py-1 outline-none"
                            >
                                {MILESTONES_VALUES.map(m => <option key={m.val} value={m.val}>{m.label}</option>)}
                            </select>
                            <input 
                                type="number" min="1" value={newGoalCount}
                                onChange={(e) => setNewGoalCount(parseInt(e.target.value))}
                                className="w-12 bg-white border border-slate-300 text-xs font-bold rounded px-2 py-1 outline-none"
                            />
                            <button onClick={addCustomGoal} className="bg-slate-800 text-white text-xs font-bold px-3 py-1 rounded hover:bg-black transition">Thêm</button>
                        </div>
                    )}
                </div>
          </div>
      </div>
    </div>
  );
};

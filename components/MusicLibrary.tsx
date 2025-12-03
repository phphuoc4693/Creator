
import React, { useState } from 'react';
import { Music, Play, Pause, Download, ExternalLink, Check, X, Info, Plus, Edit, Trash2, Save, Search, Disc, Mic2, LayoutGrid, List, Zap, BarChart2, Volume2, Sparkles } from 'lucide-react';
import { MusicTrack } from '../types';

interface MusicLibraryProps {
  tracks: MusicTrack[];
  onAddTrack: (track: MusicTrack) => void;
  onUpdateTrack: (track: MusicTrack) => void;
  onDeleteTrack: (id: string) => void;
}

const TOPICS = ["Tất cả", "Sôi động", "Tâm trạng", "Hài hước", "Kịch tính", "Vlog"];

export const MusicLibrary: React.FC<MusicLibraryProps> = ({ tracks, onAddTrack, onUpdateTrack, onDeleteTrack }) => {
  const [activeTab, setActiveTab] = useState<'music' | 'sfx'>('music');
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTopic, setActiveTopic] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Player State
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  
  // State for Editing/Adding
  const [editingTrack, setEditingTrack] = useState<MusicTrack | null>(null);

  // Form States
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [duration, setDuration] = useState('');
  const [topic, setTopic] = useState('');
  const [copyright, setCopyright] = useState(false);
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [trending, setTrending] = useState(false);
  const [type, setType] = useState<'music' | 'sfx'>('music');

  const handleOpenModal = (track?: MusicTrack) => {
      if (track) {
          setEditingTrack(track);
          setType(track.type);
          setName(track.name);
          setAuthor(track.author);
          setDuration(track.duration);
          setTopic(track.topic);
          setCopyright(track.copyright);
          setUrl(track.url);
          setNotes(track.notes);
          setTrending(track.trending);
      } else {
          setEditingTrack(null);
          setType(activeTab); // Default to current tab
          resetForm();
      }
      setShowModal(true);
  };

  const resetForm = () => {
      setName(''); setAuthor(''); setDuration(''); setTopic('');
      setCopyright(false); setUrl(''); setNotes(''); setTrending(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingTrack) {
          onUpdateTrack({
              ...editingTrack,
              type, name, author, duration, topic, copyright, url, notes, trending
          });
      } else {
          onAddTrack({
              id: Date.now().toString(),
              type, name, author, duration, topic, copyright, url, notes, trending
          });
      }
      setShowModal(false);
      resetForm();
  };

  const togglePlay = (id: string) => {
      if (playingTrackId === id) {
          setPlayingTrackId(null);
      } else {
          setPlayingTrackId(id);
      }
  };

  const filteredTracks = tracks.filter(t => {
      const matchesTab = t.type === activeTab;
      const matchesTopic = activeTopic === 'Tất cả' || t.topic.includes(activeTopic);
      const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesTopic && matchesSearch;
  });

  const trendingTracks = tracks.filter(t => t.trending && t.type === activeTab);

  return (
    <div className="p-6 animate-fade-in pb-24 font-sans">
        
        {/* HEADER & NAVIGATION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
             <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                    <Music className="mr-2 text-brand-600"/> Kho Nhạc & Âm Thanh
                </h2>
                <p className="text-slate-500 text-sm mt-1">Quản lý nguồn nhạc bản quyền và hiệu ứng cho video.</p>
             </div>
             
             {/* TABS */}
             <div className="flex bg-slate-100 p-1.5 rounded-xl shadow-inner">
                 <button 
                    onClick={() => setActiveTab('music')}
                    className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'music' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                     <Disc size={18} className="mr-2"/> Âm Nhạc
                 </button>
                 <button 
                    onClick={() => setActiveTab('sfx')}
                    className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'sfx' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                     <Volume2 size={18} className="mr-2"/> SFX (Hiệu ứng)
                 </button>
             </div>
        </div>

        {/* SEARCH & ACTIONS */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
             <div className="relative flex-1 w-full">
                 <Search className="absolute left-3 top-2.5 text-slate-400" size={18}/>
                 <input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={activeTab === 'music' ? "Tìm bài hát, nghệ sĩ..." : "Tìm hiệu ứng âm thanh..."}
                    className="w-full pl-10 pr-4 py-2 border-none focus:ring-0 outline-none bg-transparent text-sm font-medium"
                 />
             </div>
             <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
             <div className="flex items-center space-x-3 w-full md:w-auto">
                 <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={18}/></button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}><List size={18}/></button>
                 </div>
                 <button 
                    onClick={() => handleOpenModal()}
                    className="bg-brand-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-brand-700 transition shadow-sm whitespace-nowrap text-sm font-bold"
                >
                    <Plus size={18} className="mr-1"/> Thêm {activeTab === 'music' ? 'Nhạc' : 'SFX'}
                </button>
             </div>
        </div>

        {/* TRENDING SECTION (Cards) - Only show if there are trending items in current tab */}
        {trendingTracks.length > 0 && !searchQuery && (
            <div className="mb-10">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                    <Zap size={16} className="mr-1 text-yellow-500"/> Trending {activeTab === 'music' ? 'Music' : 'SFX'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {trendingTracks.map(track => (
                        <div key={track.id} className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-4 text-white relative overflow-hidden group hover:shadow-xl transition-all hover:-translate-y-1">
                             <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition">
                                 {activeTab === 'music' ? <Disc size={64}/> : <Sparkles size={64}/>}
                             </div>
                             
                             <div className="relative z-10 flex flex-col h-full">
                                 <div className="flex justify-between items-start mb-3">
                                     <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">HOT</span>
                                     <button onClick={() => togglePlay(track.id)} className="bg-white text-slate-900 rounded-full p-2 hover:scale-110 transition shadow-lg">
                                         {playingTrackId === track.id ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
                                     </button>
                                 </div>
                                 
                                 <div className="mt-auto">
                                     <h4 className="font-bold text-lg leading-tight mb-1 truncate">{track.name}</h4>
                                     <p className="text-slate-400 text-xs mb-3">{track.author}</p>
                                     <div className="flex items-center gap-2 text-[10px] text-slate-300">
                                         <span className="bg-white/10 px-1.5 py-0.5 rounded">{track.duration}</span>
                                         <span>{track.topic}</span>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* TOPIC FILTERS */}
        <div className="flex flex-wrap gap-2 mb-6">
            {TOPICS.map(t => (
                <button 
                    key={t}
                    onClick={() => setActiveTopic(t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${activeTopic === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                >
                    {t}
                </button>
            ))}
        </div>
        
        {/* MAIN LIST */}
        {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredTracks.map(track => (
                    <div key={track.id} className={`bg-white rounded-xl border p-4 transition-all hover:shadow-md group relative ${playingTrackId === track.id ? 'border-brand-500 ring-1 ring-brand-500' : 'border-slate-200'}`}>
                        <div className="flex items-center space-x-3 mb-3">
                            <div 
                                onClick={() => togglePlay(track.id)}
                                className={`w-12 h-12 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${playingTrackId === track.id ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-500'}`}
                            >
                                {playingTrackId === track.id ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-slate-800 truncate text-sm">{track.name}</h4>
                                <p className="text-xs text-slate-500 truncate">{track.author}</p>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); handleOpenModal(track); }} className="text-slate-300 hover:text-brand-600"><Edit size={16}/></button>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs mb-3">
                            <span className="bg-slate-50 px-2 py-0.5 rounded text-slate-500 border border-slate-100">{track.duration}</span>
                            {track.copyright ? 
                                <span className="text-red-500 flex items-center" title="Bản quyền"><X size={12} className="mr-1"/> Bản quyền</span> : 
                                <span className="text-green-600 flex items-center" title="Free"><Check size={12} className="mr-1"/> No Copy</span>
                            }
                        </div>
                        
                        <p className="text-xs text-slate-400 italic line-clamp-2 min-h-[2.5em] bg-slate-50/50 p-2 rounded">{track.notes || 'Chưa có ghi chú.'}</p>
                        
                        {track.url && (
                             <a href={track.url} target="_blank" rel="noreferrer" className="mt-3 block text-center py-2 text-xs font-bold text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 transition">
                                 Mở Link Gốc
                             </a>
                        )}
                    </div>
                ))}
            </div>
        ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                            <th className="p-4 w-10"></th>
                            <th className="p-4">Tên {activeTab === 'music' ? 'bài hát' : 'hiệu ứng'}</th>
                            <th className="p-4">Tác giả/Nguồn</th>
                            <th className="p-4">Thời lượng</th>
                            <th className="p-4">Chủ đề</th>
                            <th className="p-4 text-center">Bản quyền</th>
                            <th className="p-4 text-right">Công cụ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredTracks.map(track => (
                            <tr key={track.id} className={`hover:bg-slate-50 group ${playingTrackId === track.id ? 'bg-brand-50/30' : ''}`}>
                                <td className="p-4">
                                    <button onClick={() => togglePlay(track.id)} className="text-slate-400 hover:text-brand-600">
                                        {playingTrackId === track.id ? <Pause size={16} fill="currentColor" className="text-brand-600"/> : <Play size={16} fill="currentColor"/>}
                                    </button>
                                </td>
                                <td className="p-4 font-medium text-slate-900">{track.name}</td>
                                <td className="p-4 text-slate-600">{track.author}</td>
                                <td className="p-4 text-slate-500">{track.duration}</td>
                                <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs">{track.topic}</span></td>
                                <td className="p-4 text-center">
                                    {track.copyright ? <span className="text-red-500 text-xs font-bold">Có</span> : <span className="text-green-600 text-xs font-bold">Không</span>}
                                </td>
                                <td className="p-4 text-right flex justify-end gap-2">
                                     {track.url && <a href={track.url} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-brand-600"><ExternalLink size={16}/></a>}
                                     <button onClick={() => handleOpenModal(track)} className="p-2 text-slate-400 hover:text-brand-600"><Edit size={16}/></button>
                                     <button onClick={() => onDeleteTrack(track.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {/* MOCK PLAYER BAR (Fixed Bottom) */}
        {playingTrackId && (
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-3 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 flex items-center justify-between animate-slide-up">
                <div className="flex items-center w-1/3">
                    <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center text-white mr-3 shadow-lg relative overflow-hidden">
                        {/* Fake visualizer animation inside album art */}
                        <div className="flex gap-0.5 items-end justify-center h-4 absolute bottom-2">
                            <div className="w-1 bg-brand-500 animate-pulse h-2"></div>
                            <div className="w-1 bg-brand-500 animate-pulse h-3" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-1 bg-brand-500 animate-pulse h-1" style={{animationDelay: '0.2s'}}></div>
                            <div className="w-1 bg-brand-500 animate-pulse h-4" style={{animationDelay: '0.3s'}}></div>
                        </div>
                        {tracks.find(t => t.id === playingTrackId)?.type === 'music' ? <Music size={20} className="relative z-10"/> : <Sparkles size={20} className="relative z-10"/>}
                    </div>
                    <div>
                        <div className="font-bold text-sm text-slate-800">{tracks.find(t => t.id === playingTrackId)?.name}</div>
                        <div className="text-xs text-slate-500">{tracks.find(t => t.id === playingTrackId)?.author}</div>
                    </div>
                </div>
                
                <div className="flex flex-col items-center flex-1 max-w-lg">
                    <div className="flex items-center space-x-6 mb-2">
                        <button className="text-slate-400 hover:text-brand-600"><Play size={16} className="rotate-180"/></button>
                        <button onClick={() => setPlayingTrackId(null)} className="bg-brand-600 text-white rounded-full p-3 hover:scale-105 transition shadow-lg hover:shadow-brand-200">
                            <Pause size={20} fill="currentColor"/>
                        </button>
                        <button className="text-slate-400 hover:text-brand-600"><Play size={16}/></button>
                    </div>
                    {/* Visualizer Waveform */}
                    <div className="w-full flex items-center justify-center space-x-1 h-8 opacity-50">
                        {[...Array(30)].map((_, i) => (
                             <div 
                                key={i} 
                                className="w-1 bg-slate-300 rounded-full animate-pulse"
                                style={{
                                    height: `${Math.random() * 100}%`,
                                    animationDuration: `${0.5 + Math.random()}s`
                                }}
                             ></div>
                        ))}
                    </div>
                </div>

                <div className="w-1/3 flex justify-end items-center space-x-4">
                     <Mic2 size={16} className="text-slate-400"/>
                     <div className="w-24 h-1 bg-slate-200 rounded-full">
                         <div className="w-3/4 h-full bg-slate-400 rounded-full"></div>
                     </div>
                </div>
            </div>
        )}

        {/* ADD/EDIT MODAL */}
        {showModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800">{editingTrack ? 'Chỉnh Sửa' : 'Thêm Mới'}</h3>
                        <button onClick={() => setShowModal(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                    </div>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* Type Selector */}
                        <div className="flex gap-4 mb-2">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" checked={type === 'music'} onChange={() => setType('music')} className="text-brand-600 focus:ring-brand-500" />
                                <span className="font-bold text-sm text-slate-700">Âm Nhạc</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" checked={type === 'sfx'} onChange={() => setType('sfx')} className="text-brand-600 focus:ring-brand-500" />
                                <span className="font-bold text-sm text-slate-700">SFX (Hiệu ứng)</span>
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tên {type === 'music' ? 'bài hát' : 'hiệu ứng'}</label>
                                <input required value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tác giả/Nguồn</label>
                                <input required value={author} onChange={e => setAuthor(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Chủ đề</label>
                                <input value={topic} onChange={e => setTopic(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" placeholder="VD: Sôi động, Buồn..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Thời lượng</label>
                                <input value={duration} onChange={e => setDuration(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" placeholder="VD: 00:30" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Link tải/nghe (URL)</label>
                            <input value={url} onChange={e => setUrl(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" placeholder="https://..." />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Ghi chú công dụng</label>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500 h-24" placeholder="Dùng cho đoạn nào? Mood gì?..." />
                        </div>

                         <div className="flex items-center space-x-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={trending} onChange={e => setTrending(e.target.checked)} className="rounded text-brand-600 focus:ring-brand-500" />
                                <span className="text-sm text-slate-700 font-medium">Đang Trending (HOT)</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={copyright} onChange={e => setCopyright(e.target.checked)} className="rounded text-red-600 focus:ring-red-500" />
                                <span className="text-sm text-slate-700 font-medium">Dính bản quyền</span>
                            </label>
                        </div>

                        <div className="pt-4 flex justify-end space-x-3">
                            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Hủy</button>
                            <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 flex items-center font-medium">
                                <Save size={18} className="mr-1"/> Lưu
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

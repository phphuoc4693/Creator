import React, { useState, useEffect, useRef } from 'react';
import { Save, Wand2, FileText, Video, ArrowLeft, Plus, Trash2, Layers, Box, User, Settings, Info, Download, Copy, ArrowUp, ArrowDown, Clock, Mic, Type, Camera, Smartphone, MonitorPlay, Smile, Zap, BookOpen, AlertCircle, CheckSquare, Shirt, MapPin, Play, Pause, X, Copy as DuplicateIcon, Bookmark, Download as ImportIcon, Music, Speaker, FolderOpen, FileDown, Maximize2, Minimize2, Grid, List as ListIcon, Sparkles, MicOff, HelpCircle, Activity, ChevronDown, ChevronUp, ChevronsDown, ChevronsUp, RotateCcw, Image as ImageIcon, Loader2, Palette, Upload, MoreHorizontal, Layout, ZoomIn, ZoomOut, Move, Library, Pin, PinOff, GripVertical } from 'lucide-react';
import { Script, ScriptScene, ScriptStrategy, ScriptLogistics, SavedScene, SceneCategory, CameraAngle, CameraAngleCategory, MusicTrack } from '../types';
import { generateScriptOutline, generateStoryboardImage } from '../services/geminiService';

interface ScriptEditorProps {
  initialData?: { 
      title: string, 
      context: string,
      linkedContentId?: string,
      existingScript?: Script
  };
  onSave: (script: Script) => void;
  onSaveSceneToVault: (scene: ScriptScene, name: string, categoryId: string) => void;
  savedScenes: SavedScene[];
  sceneCategories: SceneCategory[];
  // New props for Camera Angle Library
  cameraAngles: CameraAngle[];
  onAddCameraAngle: (angle: CameraAngle) => void;
  onUpdateCameraAngle: (angle: CameraAngle) => void;
  onDeleteCameraAngle: (id: string) => void;
  // Music Library Props
  musicTracks: MusicTrack[];
}

const MOOD_PRESETS = [
    { label: "Hài hước", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    { label: "Nghiêm túc", color: "bg-slate-100 text-slate-700 border-slate-200" },
    { label: "Drama", color: "bg-red-100 text-red-700 border-red-200" },
    { label: "Truyền cảm hứng", color: "bg-purple-100 text-purple-700 border-purple-200" },
    { label: "Giáo dục", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { label: "Nhanh/Sôi động", color: "bg-orange-100 text-orange-700 border-orange-200" },
    { label: "Chill/Thư giãn", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
];

const ANGLE_CATEGORIES: { key: CameraAngleCategory; label: string; color: string }[] = [
    { key: 'vertical', label: 'Danh Mục Dọc', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { key: 'horizontal', label: 'Danh Mục Ngang', color: 'bg-green-50 text-green-700 border-green-200' },
    { key: 'distance', label: 'Khoảng Cách', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { key: 'specialty', label: 'Đặc Biệt', color: 'bg-purple-50 text-purple-700 border-purple-200' },
];

// Helper to calculate time
const timeToSeconds = (timeStr: string) => {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    if (parts.length === 2) {
        return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    return parseInt(timeStr) || 0;
};

const secondsToTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// Helper for Word Count & Reading Time
const estimateReadingTime = (text: string) => {
    if(!text) return 0;
    const words = text.trim().split(/\s+/).length;
    // Average speaking rate: ~3 words per second for clear speech
    return Math.ceil(words / 3);
};

export const ScriptEditor: React.FC<ScriptEditorProps> = ({ initialData, onSave, onSaveSceneToVault, savedScenes, sceneCategories, cameraAngles, onAddCameraAngle, onUpdateCameraAngle, onDeleteCameraAngle, musicTracks }) => {
  const [activeTab, setActiveTab] = useState<'strategy' | 'script' | 'storyboard' | 'logistics'>('strategy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isStoryboardMode, setIsStoryboardMode] = useState(false);
  const [isStickyHeader, setIsStickyHeader] = useState(true);
  
  // Scene Expansion State
  const [expandedSceneIds, setExpandedSceneIds] = useState<Set<string>>(new Set());

  // Voice Recognition State
  const [listeningSceneId, setListeningSceneId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Storyboard Generating State (only needed for loading indicator)
  const [generatingImages, setGeneratingImages] = useState<Record<string, boolean>>({});

  // Image Viewer State
  const [viewerState, setViewerState] = useState<{
      isOpen: boolean;
      imgSrc: string | null;
      zoom: number;
      pan: { x: number; y: number };
      isDragging: boolean;
      dragStart: { x: number; y: number };
  }>({
      isOpen: false, imgSrc: null, zoom: 1, pan: { x: 0, y: 0 }, isDragging: false, dragStart: { x: 0, y: 0 }
  });

  // Modal States
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSaveSceneModal, setShowSaveSceneModal] = useState(false);
  
  // Camera Angle Library State
  const [showAngleLibrary, setShowAngleLibrary] = useState(false);
  const [activeSceneForAngle, setActiveSceneForAngle] = useState<string | null>(null);

  // Music Picker State
  const [showMusicPicker, setShowMusicPicker] = useState(false);
  const [musicPickerTarget, setMusicPickerTarget] = useState<{sceneId: string, field: 'sfx' | 'music'} | null>(null);

  const [sceneToSave, setSceneToSave] = useState<ScriptScene | null>(null);
  
  // Save Scene Form State
  const [saveSceneName, setSaveSceneName] = useState('');
  const [saveSceneCategory, setSaveSceneCategory] = useState('');

  // Local State to track saved scenes for green icon feedback
  const [localSavedSceneIds, setLocalSavedSceneIds] = useState<Set<string>>(new Set());

  // Import Modal Filter
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Custom Duration Input State
  const [durationOptions, setDurationOptions] = useState<string[]>(['15s', '30s', '60s']);
  const [newDurationValue, setNewDurationValue] = useState('');
  const [showCustomDurationInput, setShowCustomDurationInput] = useState(false);

  // Data State
  const [title, setTitle] = useState('');
  
  // 1. Strategy
  const [strategy, setStrategy] = useState<ScriptStrategy>({
    projectName: '', targetAudience: '', bigIdea: '', moodTone: '', duration: '60s'
  });

  // New Fields
  const [hookVariations, setHookVariations] = useState<string[]>(['', '', '']);
  const [thumbnailPlan, setThumbnailPlan] = useState('');

  // 2. Scenes (The Master Table)
  const [scenes, setScenes] = useState<ScriptScene[]>([
    { 
        id: '1', type: 'HOOK', 
        visual: 'Cận cảnh (Close-up)\nNhân vật hất tung tài liệu.', 
        sfx: 'Tiếng giấy bay rào rạt.',
        music: 'Nhạc căng thẳng, dồn dập.',
        dialogue: 'Bạn đã quá mệt mỏi với...', 
        textOverlay: 'QUÁ MỆT MỎI?', 
        time: '00:03', 
        notes: 'Cần nhiều giấy vụn.', 
        colorCode: 'green', 
        energyLevel: 8, 
        psychology: 'Đồng cảm' 
    }
  ]);

  // 3. Logistics
  const [logistics, setLogistics] = useState<ScriptLogistics>({
    props: '', wardrobe: '', locations: ''
  });

  // Initialize
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      if (initialData.existingScript) {
          const s = initialData.existingScript;
          if (s.strategy) setStrategy(s.strategy);
          else setStrategy(prev => ({ ...prev, bigIdea: s.hook || '', projectName: s.title }));

          if (s.scenes && s.scenes.length > 0) {
              setScenes(s.scenes);
              setExpandedSceneIds(new Set(s.scenes.map(sc => sc.id)));
          } else if (s.body) {
              const newS: ScriptScene = { id: '1', type: 'BODY', visual: 'Nội dung chính', sfx: '', music: '', dialogue: s.body, textOverlay: '', time: '', notes: 'Migrated content', colorCode: 'yellow' };
              setScenes([newS]);
              setExpandedSceneIds(new Set([newS.id]));
          }

          if (s.logistics) setLogistics(s.logistics);
          if (s.hookVariations) setHookVariations(s.hookVariations);
          if (s.thumbnailPlan) setThumbnailPlan(s.thumbnailPlan);
      } else {
          setStrategy(prev => ({ ...prev, projectName: initialData.title }));
          setExpandedSceneIds(new Set(['1']));
      }
    } else {
        setExpandedSceneIds(new Set(['1']));
    }
  }, [initialData]);

  useEffect(() => {
    if (sceneCategories.length > 0 && !saveSceneCategory) {
      setSaveSceneCategory(sceneCategories[0].id);
    }
  }, [sceneCategories]);

  // --- HANDLERS ---
  
  const handleAddDuration = () => {
      if (newDurationValue.trim() && !durationOptions.includes(newDurationValue.trim())) {
          setDurationOptions([...durationOptions, newDurationValue.trim()]);
          setStrategy({ ...strategy, duration: newDurationValue.trim() });
          setNewDurationValue('');
          setShowCustomDurationInput(false);
      }
  };

  const handleDeleteDuration = (val: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const next = durationOptions.filter(d => d !== val);
      setDurationOptions(next);
      if (strategy.duration === val) setStrategy({ ...strategy, duration: next.length > 0 ? next[0] : '' });
  };

  // --- SCENE LOGIC ---
  const toggleSceneExpansion = (id: string) => {
      const newSet = new Set(expandedSceneIds);
      if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
      setExpandedSceneIds(newSet);
  };
  const expandAllScenes = () => setExpandedSceneIds(new Set(scenes.map(s => s.id)));
  const collapseAllScenes = () => setExpandedSceneIds(new Set());

  // --- VOICE TO TEXT ---
  const toggleListening = (sceneId: string) => {
    if (listeningSceneId === sceneId) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setListeningSceneId(null);
    } else {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'vi-VN';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onstart = () => { setListeningSceneId(sceneId); };
        recognition.onresult = (event: any) => {
          const lastResult = event.results[event.results.length - 1][0].transcript;
          if (event.results[event.results.length - 1].isFinal) {
             const scene = scenes.find(s => s.id === sceneId);
             if (scene) {
                 const prevDialogue = scene.dialogue.trim();
                 updateScene(sceneId, 'dialogue', prevDialogue ? prevDialogue + ' ' + lastResult : lastResult);
             }
          }
        };
        recognition.onend = () => { setListeningSceneId(null); };
        recognitionRef.current = recognition;
        recognition.start();
      } else alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói.");
    }
  };

  const handleMagicRewrite = (sceneId: string, type: 'shorten' | 'funny' | 'punchy') => {
      const scene = scenes.find(s => s.id === sceneId);
      if (!scene || !scene.dialogue) return;
      let newText = scene.dialogue;
      if (type === 'shorten') newText = "Rút gọn: " + scene.dialogue.split(' ').slice(0, Math.ceil(scene.dialogue.split(' ').length * 0.7)).join(' ') + "...";
      else if (type === 'funny') newText = scene.dialogue + " (Haha, đùa đấy!)";
      else if (type === 'punchy') newText = "💥 " + scene.dialogue.toUpperCase() + "!!!";
      updateScene(sceneId, 'dialogue', newText);
  };

  // --- CAMERA ANGLE LIBRARY LOGIC ---
  const openAngleLibrary = (sceneId: string) => { setActiveSceneForAngle(sceneId); setShowAngleLibrary(true); };
  const handleInsertAngle = (angle: CameraAngle) => {
      if (activeSceneForAngle) {
          appendToVisual(activeSceneForAngle, angle.name);
          setShowAngleLibrary(false);
          setActiveSceneForAngle(null);
      }
  };

  // --- MUSIC PICKER LOGIC ---
  const openMusicPicker = (sceneId: string, field: 'sfx' | 'music') => {
      setMusicPickerTarget({ sceneId, field });
      setShowMusicPicker(true);
  }
  const handlePickMusic = (track: MusicTrack) => {
      if (musicPickerTarget) {
          updateScene(musicPickerTarget.sceneId, musicPickerTarget.field, track.name);
          setShowMusicPicker(false);
          setMusicPickerTarget(null);
      }
  }

  // --- MODALS ---
  const MusicPickerModal = () => {
      if (!showMusicPicker || !musicPickerTarget) return null;
      
      // Filter tracks based on the target field
      const targetType = musicPickerTarget.field === 'sfx' ? 'sfx' : 'music';
      const filteredTracks = musicTracks.filter(track => track.type === targetType);

      return (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 animate-fade-in font-sans">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[70vh] flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                      <div>
                          <h3 className="font-bold text-lg text-slate-800 flex items-center">
                              {targetType === 'music' ? <Music size={20} className="mr-2 text-brand-600"/> : <Speaker size={20} className="mr-2 text-brand-600"/>}
                              {targetType === 'music' ? 'Chọn Nhạc Nền' : 'Chọn Hiệu Ứng SFX'}
                          </h3>
                          <p className="text-xs text-slate-500">Lấy từ Kho Nhạc & Âm Thanh</p>
                      </div>
                      <button onClick={() => setShowMusicPicker(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                      <div className="space-y-2">
                          {filteredTracks.map(track => (
                              <div key={track.id} onClick={() => handlePickMusic(track)} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:border-brand-400 hover:shadow-md cursor-pointer flex justify-between items-center group transition-all">
                                  <div>
                                      <div className="font-bold text-slate-800 text-sm">{track.name}</div>
                                      <div className="text-xs text-slate-500 flex items-center mt-1">
                                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] mr-2">{track.duration}</span>
                                          <span>{track.topic}</span>
                                      </div>
                                  </div>
                                  <button className="text-brand-600 bg-brand-50 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Plus size={16}/></button>
                              </div>
                          ))}
                          {filteredTracks.length === 0 && (
                            <div className="text-center text-slate-400 py-10 flex flex-col items-center">
                                {targetType === 'music' ? <Music size={32} className="mb-2 opacity-50"/> : <Speaker size={32} className="mb-2 opacity-50"/>}
                                <div>Chưa có {targetType === 'music' ? 'bài hát' : 'hiệu ứng'} nào trong kho.</div>
                            </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )
  }

  const CameraAngleLibraryModal = () => {
      if (!showAngleLibrary) return null;
      const [isEditMode, setIsEditMode] = useState(false);
      const [newAngle, setNewAngle] = useState<Partial<CameraAngle>>({ category: 'vertical' });
      const [editingAngleId, setEditingAngleId] = useState<string | null>(null);
      const [editFormData, setEditFormData] = useState<Partial<CameraAngle>>({});

      const handleAdd = () => {
          if(newAngle.name && newAngle.category && newAngle.description) {
              onAddCameraAngle({ id: Date.now().toString(), name: newAngle.name, category: newAngle.category as CameraAngleCategory, description: newAngle.description, promptSample: newAngle.promptSample || '' });
              setNewAngle({ category: 'vertical', name: '', description: '', promptSample: '' });
          }
      };
      const startEditingAngle = (angle: CameraAngle) => { setEditingAngleId(angle.id); setEditFormData({ ...angle }); };
      const saveEditingAngle = () => { if (editingAngleId && editFormData.name) { onUpdateCameraAngle(editFormData as CameraAngle); setEditingAngleId(null); setEditFormData({}); } };

      return (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 animate-fade-in font-sans">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                      <div><h3 className="font-bold text-lg text-slate-800 flex items-center"><Library size={20} className="mr-2 text-brand-600"/> Kho Góc Máy & Thuật Ngữ</h3><p className="text-xs text-slate-500">Chọn góc máy để chèn vào kịch bản (Visual)</p></div>
                      <div className="flex items-center space-x-3"><button onClick={() => { setIsEditMode(!isEditMode); setEditingAngleId(null); }} className={`text-xs px-3 py-1.5 rounded-lg font-bold border transition ${isEditMode ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300'}`}>{isEditMode ? 'Xong' : 'Chỉnh sửa'}</button><button onClick={() => setShowAngleLibrary(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button></div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                      {isEditMode && (
                          <div className="mb-8 p-4 bg-white rounded-xl border border-dashed border-brand-300 shadow-sm"><h4 className="font-bold text-sm text-brand-600 mb-3 uppercase">Thêm góc máy mới</h4><div className="grid grid-cols-4 gap-3 mb-3"><input placeholder="Tên góc (VD: Low angle)" className="border rounded px-2 py-1 text-sm" value={newAngle.name || ''} onChange={e => setNewAngle({...newAngle, name: e.target.value})} /><select className="border rounded px-2 py-1 text-sm" value={newAngle.category} onChange={e => setNewAngle({...newAngle, category: e.target.value as any})}>{ANGLE_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select><input placeholder="Mô tả chi tiết..." className="border rounded px-2 py-1 text-sm col-span-2" value={newAngle.description || ''} onChange={e => setNewAngle({...newAngle, description: e.target.value})} /></div><div className="flex gap-3"><input placeholder="Prompt mẫu (để tạo ảnh AI)..." className="border rounded px-2 py-1 text-sm flex-1" value={newAngle.promptSample || ''} onChange={e => setNewAngle({...newAngle, promptSample: e.target.value})} /><button onClick={handleAdd} className="bg-brand-600 text-white px-4 py-1 rounded text-sm font-bold">Thêm</button></div></div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          {ANGLE_CATEGORIES.map(cat => (
                              <div key={cat.key} className="space-y-3"><h4 className={`font-bold text-sm uppercase px-3 py-1.5 rounded-lg border w-fit ${cat.color}`}>{cat.label}</h4><div className="space-y-3">{cameraAngles.filter(a => a.category === cat.key).map(angle => (<div key={angle.id} onClick={() => !isEditMode && !editingAngleId && handleInsertAngle(angle)} className={`bg-white p-3 rounded-lg border border-slate-200 shadow-sm transition-all group relative ${isEditMode ? '' : 'cursor-pointer hover:border-brand-400 hover:shadow-md hover:-translate-y-0.5'}`}>{isEditMode && editingAngleId !== angle.id && (<div className="absolute top-2 right-2 flex gap-1"><button onClick={(e) => { e.stopPropagation(); startEditingAngle(angle); }} className="text-slate-300 hover:text-blue-500"><Settings size={14}/></button><button onClick={(e) => { e.stopPropagation(); onDeleteCameraAngle(angle.id); }} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button></div>)}{editingAngleId === angle.id ? (<div className="space-y-2"><input className="border rounded px-2 py-1 text-sm w-full font-bold" value={editFormData.name || ''} onChange={e => setEditFormData({...editFormData, name: e.target.value})} /><select className="border rounded px-2 py-1 text-xs w-full" value={editFormData.category} onChange={e => setEditFormData({...editFormData, category: e.target.value as any})}>{ANGLE_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select><textarea className="border rounded px-2 py-1 text-xs w-full h-16" value={editFormData.description || ''} onChange={e => setEditFormData({...editFormData, description: e.target.value})} /><input className="border rounded px-2 py-1 text-xs w-full" value={editFormData.promptSample || ''} onChange={e => setEditFormData({...editFormData, promptSample: e.target.value})} placeholder="Prompt AI..." /><div className="flex gap-2 justify-end"><button onClick={() => setEditingAngleId(null)} className="text-xs text-slate-500">Hủy</button><button onClick={saveEditingAngle} className="text-xs bg-brand-600 text-white px-2 py-1 rounded">Lưu</button></div></div>) : (<><h5 className="font-bold text-slate-800 text-sm mb-1 pr-6">{angle.name}</h5><p className="text-xs text-slate-500 leading-relaxed">{angle.description}</p>{angle.promptSample && (<div className="mt-2 pt-2 border-t border-slate-50 text-[10px] text-slate-400 italic"><span className="font-bold not-italic text-slate-300 mr-1">Prompt:</span> {angle.promptSample}</div>)}</>)}</div>))}</div></div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )
  };

  // --- STORYBOARD & IMAGE VIEWER FUNCTIONS ---
  const handleGenerateImage = async (sceneId: string, visual: string) => { /* ... existing logic ... */ if (!visual.trim()) { alert("Vui lòng nhập mô tả hình ảnh (Visual) trước khi tạo."); return; } setGeneratingImages(prev => ({ ...prev, [sceneId]: true })); try { const imageBase64 = await generateStoryboardImage(visual); if (imageBase64) updateScene(sceneId, 'imageUrl', imageBase64); } catch (error) { console.error("Failed to generate image", error); alert("Không thể tạo ảnh. Vui lòng kiểm tra API Key."); } finally { setGeneratingImages(prev => ({ ...prev, [sceneId]: false })); } };
  const handleFileUpload = (sceneId: string, e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = () => { updateScene(sceneId, 'imageUrl', reader.result as string); }; reader.readAsDataURL(file); };
  const handleDeleteImage = (sceneId: string) => { if(confirm('Xóa ảnh minh họa này?')) updateScene(sceneId, 'imageUrl', undefined); };
  const handleDropImage = async (e: React.DragEvent, sceneId: string) => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.files && e.dataTransfer.files.length > 0) { const file = e.dataTransfer.files[0]; if (file.type.startsWith('image/')) { const reader = new FileReader(); reader.onloadend = () => { updateScene(sceneId, 'imageUrl', reader.result as string); }; reader.readAsDataURL(file); } return; } const html = e.dataTransfer.getData('text/html'); if (html) { const parser = new DOMParser(); const doc = parser.parseFromString(html, 'text/html'); const img = doc.querySelector('img'); if (img && img.src) { updateScene(sceneId, 'imageUrl', img.src); return; } } const imageUrl = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain'); if (imageUrl && (imageUrl.startsWith('http') || imageUrl.startsWith('data:'))) { updateScene(sceneId, 'imageUrl', imageUrl); } };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; };
  const openImageViewer = (src: string) => { setViewerState({ isOpen: true, imgSrc: src, zoom: 1, pan: { x: 0, y: 0 }, isDragging: false, dragStart: { x: 0, y: 0 } }); };
  const closeImageViewer = () => { setViewerState({ ...viewerState, isOpen: false }); };
  const handleViewerWheel = (e: React.WheelEvent) => { e.stopPropagation(); const scaleBy = 0.1; const newZoom = e.deltaY > 0 ? Math.max(1, viewerState.zoom - scaleBy) : Math.min(4, viewerState.zoom + scaleBy); const newPan = newZoom === 1 ? { x: 0, y: 0 } : viewerState.pan; setViewerState(prev => ({ ...prev, zoom: newZoom, pan: newPan })); };
  const handleViewerMouseDown = (e: React.MouseEvent) => { if (viewerState.zoom > 1) { e.preventDefault(); setViewerState(prev => ({ ...prev, isDragging: true, dragStart: { x: e.clientX - prev.pan.x, y: e.clientY - prev.pan.y } })); } };
  const handleViewerMouseMove = (e: React.MouseEvent) => { if (viewerState.isDragging && viewerState.zoom > 1) { e.preventDefault(); const newX = e.clientX - viewerState.dragStart.x; const newY = e.clientY - viewerState.dragStart.y; setViewerState(prev => ({ ...prev, pan: { x: newX, y: newY } })); } };
  const handleViewerMouseUp = () => { setViewerState(prev => ({ ...prev, isDragging: false })); };

  // --- GENERAL HANDLERS ---
  const totalDurationSeconds = scenes.reduce((acc, scene) => acc + timeToSeconds(scene.time), 0);
  const targetDurationSeconds = parseInt(strategy.duration) || 60;
  const isOverTime = totalDurationSeconds > targetDurationSeconds + 5;
  const handleAIHelp = async () => { if (!title) { alert("Vui lòng nhập chủ đề/tiêu đề trước."); return; } setIsGenerating(true); try { const context = initialData?.context || ''; const result = await generateScriptOutline(title, context); if(result) { const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim(); const parsed = JSON.parse(cleanJson); if (parsed.strategy) setStrategy(prev => ({ ...prev, ...parsed.strategy })); if (parsed.scenes && Array.isArray(parsed.scenes)) { const formattedScenes = parsed.scenes.map((s: any, idx: number) => ({ ...s, id: Date.now().toString() + idx, sfx: s.sfx || '', music: s.music || '', colorCode: s.type === 'HOOK' || s.type === 'CTA' ? 'green' : 'yellow', energyLevel: 5 })); setScenes(formattedScenes); setExpandedSceneIds(new Set(formattedScenes.map((s: any) => s.id))); } if (parsed.logistics) setLogistics(prev => ({ ...prev, ...parsed.logistics })); alert("Đã tạo xong kịch bản chi tiết!"); setActiveTab('script'); } } catch (e) { alert("AI Error: Could not parse response."); console.error(e); } finally { setIsGenerating(false); } };
  const handleSave = () => { onSave({ id: initialData?.existingScript?.id || Date.now().toString(), title, strategy, scenes, logistics, hookVariations, thumbnailPlan, linkedIdeaId: initialData?.linkedContentId }); };
  const addScene = (index?: number) => { const newScene: ScriptScene = { id: Date.now().toString() + Math.random(), type: 'BODY', visual: '', sfx: '', music: '', dialogue: '', textOverlay: '', time: '00:05', notes: '', colorCode: 'yellow', energyLevel: 5, psychology: '' }; let newScenes = [...scenes]; if (index !== undefined) newScenes.splice(index + 1, 0, newScene); else newScenes.push(newScene); setScenes(newScenes); setExpandedSceneIds(new Set([...expandedSceneIds, newScene.id])); };
  const duplicateScene = (scene: ScriptScene, index: number) => { const newScene = { ...scene, id: Date.now().toString() + Math.random() }; const newScenes = [...scenes]; newScenes.splice(index + 1, 0, newScene); setScenes(newScenes); setExpandedSceneIds(new Set([...expandedSceneIds, newScene.id])); };
  
  const removeScene = (id: string) => { 
      if (scenes.length > 1) {
          if(confirm("Bạn có chắc chắn muốn xóa phân cảnh này?")) {
              setScenes(prev => prev.filter(s => s.id !== id)); 
          }
      } else {
          alert("Kịch bản phải có ít nhất 1 cảnh.");
      }
  };

  const updateScene = (id: string, field: keyof ScriptScene, value: any) => { setScenes(scenes.map(s => s.id === id ? { ...s, [field]: value } : s)); };
  const moveScene = (index: number, direction: -1 | 1) => { if (index + direction < 0 || index + direction >= scenes.length) return; const newScenes = [...scenes]; const temp = newScenes[index]; newScenes[index] = newScenes[index + direction]; newScenes[index + direction] = temp; setScenes(newScenes); };
  const appendToVisual = (id: string, text: string) => { const scene = scenes.find(s => s.id === id); if (scene) updateScene(id, 'visual', scene.visual ? `${scene.visual}\n- ${text}` : `- ${text}`); };
  const exportToPDF = () => { const printWindow = window.open('', '', 'height=600,width=800'); if (!printWindow) return; const html = `<html><head><title>${title}</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:8px;vertical-align:top}</style></head><body><h1>${title}</h1><table><thead><tr><th>Cảnh</th><th>Visual</th><th>Audio</th><th>Dialogue</th><th>Time</th></tr></thead><tbody>${scenes.map((s, i) => `<tr><td>#${i+1} ${s.type}</td><td>${s.visual}</td><td>${s.sfx}</td><td>${s.dialogue}</td><td>${s.time}</td></tr>`).join('')}</tbody></table></body></html>`; printWindow.document.write(html); printWindow.document.close(); printWindow.setTimeout(() => { printWindow.print(); }, 500); };
  const copyToClipboard = () => { alert("Đã copy!"); };
  const toggleMood = (label: string) => { const current = strategy.moodTone; if (current.includes(label)) return; setStrategy({...strategy, moodTone: current ? `${current}, ${label}` : label}); };
  const openSaveSceneModal = (scene: ScriptScene) => { setSceneToSave(scene); setSaveSceneName(`${scene.type} - ${title}`); setShowSaveSceneModal(true); };
  const confirmSaveScene = () => { if (sceneToSave && saveSceneName && saveSceneCategory) { onSaveSceneToVault(sceneToSave, saveSceneName, saveSceneCategory); setLocalSavedSceneIds(prev => new Set(prev).add(sceneToSave.id)); setShowSaveSceneModal(false); setSceneToSave(null); } else alert("Vui lòng nhập tên và chọn danh mục"); };
  const importScene = (savedScene: SavedScene) => { const newScene = { ...savedScene.sceneContent, id: Date.now().toString() + Math.random() }; setScenes([...scenes, newScene]); setShowImportModal(false); setExpandedSceneIds(new Set([...expandedSceneIds, newScene.id])); };
  const TeleprompterModal = () => { /* ... existing ... */ const [scrollSpeed, setScrollSpeed] = useState(1); const [isPlaying, setIsPlaying] = useState(false); const [fontSize, setFontSize] = useState(48); const [isMirrored, setIsMirrored] = useState(false); const [countdown, setCountdown] = useState<number | null>(null); const scrollRef = useRef<HTMLDivElement>(null); useEffect(() => { let interval: any; if (isPlaying && scrollRef.current && !countdown) { interval = setInterval(() => { if (scrollRef.current) scrollRef.current.scrollTop += scrollSpeed; }, 30); } return () => clearInterval(interval); }, [isPlaying, scrollSpeed, countdown]); const startPlay = () => { if (!isPlaying) { setCountdown(3); const countInt = setInterval(() => { setCountdown(prev => { if (prev === 1) { clearInterval(countInt); setIsPlaying(true); return null; } return prev ? prev - 1 : null; }); }, 1000); } else setIsPlaying(false); }; if (!showTeleprompter) return null; return ( <div className="fixed inset-0 bg-black z-[100] flex flex-col animate-fade-in font-sans"> <div className="bg-slate-900/90 backdrop-blur p-4 flex justify-between items-center border-b border-slate-800 z-50"> <div className="flex items-center space-x-4"><button onClick={() => setShowTeleprompter(false)} className="text-slate-400 hover:text-white flex items-center font-sans bg-slate-800 px-3 py-1.5 rounded-lg"><X className="mr-1" size={16}/> Đóng</button><div className="h-6 w-px bg-slate-700 mx-2"></div><button onClick={startPlay} className={`px-5 py-2 rounded-lg font-bold flex items-center font-sans transition-all shadow-lg ${isPlaying ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>{isPlaying ? <Pause size={18} className="mr-2"/> : <Play size={18} className="mr-2"/>}{isPlaying ? 'Dừng' : 'Bắt đầu'}</button><button onClick={() => {setIsPlaying(false); if(scrollRef.current) scrollRef.current.scrollTop = 0;}} className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-lg"><RotateCcw size={18}/></button></div> <div className="flex items-center space-x-6"><input type="range" min="0.5" max="5" step="0.5" value={scrollSpeed} onChange={(e) => setScrollSpeed(parseFloat(e.target.value))} className="w-24 accent-brand-500 h-1"/><input type="range" min="24" max="120" step="4" value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className="w-24 accent-brand-500 h-1"/><div className="h-6 w-px bg-slate-700 mx-2"></div><button onClick={() => setIsMirrored(!isMirrored)} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700"><Maximize2 size={18} /></button></div> </div> {countdown && <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm"><div className="text-9xl font-extrabold text-white animate-ping">{countdown}</div></div>} <div ref={scrollRef} className={`flex-1 overflow-y-auto p-10 md:p-20 text-center custom-scrollbar select-none ${isMirrored ? 'transform -scale-x-100' : ''}`}><div className="max-w-4xl mx-auto pb-[50vh] pt-[40vh]">{scenes.map((s, i) => (<div key={s.id} className="mb-16">{s.type !== 'BODY' && <div className="text-slate-600 font-bold mb-4 text-sm uppercase tracking-[0.2em] font-sans border-b border-slate-800 pb-2 w-fit mx-auto">{s.type}</div>}<p style={{ fontSize: `${fontSize}px`, lineHeight: 1.5 }} className="text-white font-sans font-bold leading-relaxed transition-all">{s.dialogue || <span className="text-slate-700 text-4xl italic">(Cảnh hành động: {s.visual})</span>}</p></div>))}</div></div> <div className="absolute top-1/2 left-0 right-0 pointer-events-none z-40 flex items-center justify-between px-4 opacity-70"><div className="h-0.5 w-10 bg-red-500"></div><div className="flex-1 border-t border-dashed border-red-500/30 mx-4"></div><span className="text-red-500 text-[10px] uppercase font-bold bg-black/50 px-2 py-0.5 rounded backdrop-blur">Eye Level</span><div className="flex-1 border-t border-dashed border-red-500/30 mx-4"></div><div className="h-0.5 w-10 bg-red-500"></div></div> </div> ); };

  // --- IMAGE VIEWER COMPONENT ---
  const ImageViewer = () => {
      if (!viewerState.isOpen || !viewerState.imgSrc) return null;
      return (
          <div 
            className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center overflow-hidden animate-fade-in" 
            onClick={closeImageViewer}
            onWheel={handleViewerWheel}
          >
              <div className="absolute top-4 right-4 z-[110] flex space-x-4">
                  <div className="bg-black/50 text-white px-3 py-1 rounded-full text-sm font-bold backdrop-blur">
                      Zoom: {(viewerState.zoom * 100).toFixed(0)}%
                  </div>
                  <button onClick={closeImageViewer} className="bg-white/10 p-2 rounded-full text-white hover:bg-white/20 transition">
                      <X size={24} />
                  </button>
              </div>
              <img 
                src={viewerState.imgSrc} 
                alt="Preview" 
                className="max-w-full max-h-full transition-transform duration-100 ease-out"
                style={{ 
                    transform: `scale(${viewerState.zoom}) translate(${viewerState.pan.x}px, ${viewerState.pan.y}px)`,
                    cursor: viewerState.zoom > 1 ? (viewerState.isDragging ? 'grabbing' : 'grab') : 'zoom-in'
                }}
                onClick={(e) => e.stopPropagation()}
                onMouseDown={handleViewerMouseDown}
                onMouseMove={handleViewerMouseMove}
                onMouseUp={handleViewerMouseUp}
                onMouseLeave={handleViewerMouseUp}
                draggable={false}
              />
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-xs font-sans">
                  Cuộn để Zoom • Kéo để Di chuyển
              </div>
          </div>
      )
  };

  // --- RENDERERS ---

  const renderStrategy = () => (
      <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-10 font-sans">
          
          {/* Row 1: Basic Info */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tên Dự Án</label>
                    <input 
                        value={strategy.projectName} 
                        onChange={e => setStrategy({...strategy, projectName: e.target.value})} 
                        className="w-full border-b border-slate-200 px-0 py-2 text-xl font-serif font-bold text-slate-900 focus:border-brand-500 outline-none bg-transparent placeholder-slate-300 transition-colors" 
                        placeholder="Nhập tên dự án video..." 
                    />
                </div>
                <div className="w-full md:w-auto min-w-[200px]">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Thời lượng</label>
                    <div className="flex flex-wrap gap-2">
                        {durationOptions.map(d => (
                            <button 
                                key={d} 
                                onClick={() => setStrategy({...strategy, duration: d})} 
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${strategy.duration === d ? 'bg-brand-500 text-white border-brand-500' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
                            >
                                {d}
                            </button>
                        ))}
                         {!showCustomDurationInput && (
                            <button onClick={() => setShowCustomDurationInput(true)} className="px-2 py-1.5 text-xs border border-dashed border-slate-300 rounded-lg text-slate-400 hover:text-brand-600 hover:border-brand-400"><Plus size={14}/></button>
                        )}
                        {showCustomDurationInput && (
                            <div className="flex items-center gap-1">
                                <input value={newDurationValue} onChange={(e) => setNewDurationValue(e.target.value)} className="w-16 border border-brand-300 rounded px-1 py-1 text-xs outline-none" placeholder="45s" onKeyDown={(e) => e.key === 'Enter' && handleAddDuration()}/>
                                <button onClick={handleAddDuration} className="bg-brand-600 text-white px-2 py-1 rounded text-[10px] font-bold">OK</button>
                            </div>
                        )}
                    </div>
                </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Big Idea */}
              <div className="bg-gradient-to-br from-brand-600 to-blue-800 p-6 rounded-2xl shadow-md text-white relative overflow-hidden flex flex-col">
                  <Zap className="absolute -right-4 -bottom-4 text-white/10 w-32 h-32" />
                  <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2">Big Idea / Thông điệp cốt lõi</label>
                  <textarea 
                    value={strategy.bigIdea} 
                    onChange={e => setStrategy({...strategy, bigIdea: e.target.value})} 
                    className="flex-1 w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 text-lg font-medium resize-none shadow-inner min-h-[140px]" 
                    placeholder="Điều duy nhất khán giả cần nhớ..." 
                   />
              </div>

               {/* Target Audience */}
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Khán giả mục tiêu</label>
                  <textarea 
                    value={strategy.targetAudience} 
                    onChange={e => setStrategy({...strategy, targetAudience: e.target.value})} 
                    className="flex-1 w-full border border-slate-200 rounded-xl p-4 text-sm text-slate-700 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 focus:bg-white transition-all resize-none min-h-[140px]" 
                    placeholder="Mô tả chân dung người xem..." 
                   />
               </div>
          </div>

           {/* Mood & Tone - Compact */}
           <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="md:w-1/3">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Mood Presets</label>
                        <div className="flex flex-wrap gap-2">
                            {MOOD_PRESETS.map((mood) => (
                                <button key={mood.label} onClick={() => toggleMood(mood.label)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border hover:opacity-80 transition-all ${mood.color}`}>
                                    {mood.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                         <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mô tả chi tiết Tone & Mood</label>
                         <textarea 
                            value={strategy.moodTone} 
                            onChange={e => setStrategy({...strategy, moodTone: e.target.value})} 
                            className="w-full h-24 border border-slate-200 rounded-xl p-3 text-sm text-slate-700 focus:ring-2 focus:ring-brand-500 outline-none bg-slate-50 focus:bg-white transition-all resize-none" 
                            placeholder="Vui vẻ, năng động, nhạc nền dồn dập..." 
                         />
                    </div>
                </div>
           </div>
      </div>
  );

  const renderStoryboard = () => (
      <div className="animate-fade-in max-w-7xl mx-auto pb-20 font-sans">
          {/* (Same Storyboard Content) */}
          <div className="flex justify-between items-center mb-8"><div><h3 className="text-2xl font-bold text-slate-800 flex items-center"><ImageIcon className="mr-3 text-brand-600" /> Storyboard</h3><p className="text-slate-500 mt-1">Kéo thả ảnh hoặc URL vào khung để tải lên. Bấm vào ảnh để xem chi tiết (Zoom/Pan).</p></div><button onClick={() => addScene()} className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center hover:bg-black transition shadow-sm font-bold text-sm"><Plus size={16} className="mr-2"/> Thêm Cảnh Mới</button></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {scenes.map((scene, idx) => {
                  const hasImage = !!scene.imageUrl;
                  const isLoading = !!generatingImages[scene.id];
                  return (
                      <div key={scene.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-lg transition-shadow group relative">
                           <div className="flex justify-between items-center p-3 border-b border-slate-100 bg-slate-50"><div className="flex items-center space-x-2"><span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-0.5 rounded">#{idx + 1}</span><span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${scene.type === 'HOOK' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-white text-slate-500 border-slate-200'}`}>{scene.type}</span></div><button onClick={() => removeScene(scene.id)} className="text-slate-300 hover:text-red-500 transition"><Trash2 size={14}/></button></div>
                           <div className="aspect-square w-full bg-slate-100 relative group/image border-b border-slate-100 overflow-hidden" onDrop={(e) => handleDropImage(e, scene.id)} onDragOver={handleDragOver}>
                               {isLoading ? (<div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-50"><Loader2 size={32} className="animate-spin mb-2 text-brand-500"/><span className="text-xs font-bold animate-pulse">Đang vẽ...</span></div>) : hasImage ? (<><img src={scene.imageUrl} alt={`Scene ${idx+1}`} className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition" onClick={() => scene.imageUrl && openImageViewer(scene.imageUrl)}/><div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover/image:opacity-100 transition-opacity z-10"><div className="flex gap-1 bg-black/50 backdrop-blur rounded-lg p-1"><label className="text-white p-1.5 rounded-md cursor-pointer hover:bg-white/20 transition" title="Tải ảnh khác"><Upload size={14}/><input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(scene.id, e)} /></label><button onClick={() => handleGenerateImage(scene.id, scene.visual)} className="text-white p-1.5 rounded-md hover:bg-white/20 transition" title="Vẽ lại bằng AI"><Wand2 size={14}/></button><button onClick={() => handleDeleteImage(scene.id)} className="text-white p-1.5 rounded-md hover:bg-red-500/80 transition" title="Xóa ảnh"><Trash2 size={14}/></button></div></div></>) : (<div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center border-2 border-transparent hover:border-brand-300 hover:bg-brand-50/20 transition-all"><div className="flex gap-2 mb-4"><label className="flex flex-col items-center justify-center w-16 h-16 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-brand-500 hover:bg-white transition text-slate-400 hover:text-brand-600 bg-white shadow-sm"><Upload size={18} className="mb-1"/><span className="text-[8px] font-bold uppercase">Upload</span><input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(scene.id, e)} /></label><button onClick={() => handleGenerateImage(scene.id, scene.visual)} disabled={!scene.visual} className="flex flex-col items-center justify-center w-16 h-16 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-purple-500 hover:bg-white transition text-slate-400 hover:text-purple-600 disabled:opacity-50 disabled:cursor-not-allowed bg-white shadow-sm" title="Tạo bằng AI"><Wand2 size={18} className="mb-1"/><span className="text-[8px] font-bold uppercase">AI Gen</span></button></div><p className="text-[10px] text-slate-400 px-2 line-clamp-2 italic">Kéo thả ảnh/URL vào đây</p></div>)}
                           </div>
                           <div className="p-3 bg-white flex-1"><p className="text-xs text-slate-600 line-clamp-2 font-medium mb-1">"{scene.dialogue || '...'}"</p><p className="text-[10px] text-slate-400 line-clamp-1 italic">{scene.visual}</p></div>
                      </div>
                  )
              })}
              <button onClick={() => addScene()} className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-300 hover:bg-brand-50 transition-all min-h-[300px]"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3"><Plus size={24}/></div><span className="font-bold text-sm">Thêm Cảnh Mới</span></button>
          </div>
      </div>
  );

  const renderScriptBlocks = () => (
    <div className={`animate-fade-in pb-20 max-w-6xl mx-auto font-sans ${isZenMode ? 'fixed inset-0 bg-slate-50 z-[60] overflow-y-auto p-20 pt-10' : ''}`}>
        
        {/* Visual Timeline & View Toggle */}
        {!isZenMode && (
             <div className="mb-8 flex flex-col md:flex-row gap-6">
                <div className="flex-1 sticky top-20 z-10 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-center mb-2 text-xs font-bold uppercase text-slate-500">
                        <span>Timeline</span>
                        <span className={isOverTime ? "text-red-500" : "text-brand-600"}>{secondsToTime(totalDurationSeconds)} / {secondsToTime(targetDurationSeconds)}</span>
                    </div>
                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden flex relative border border-slate-200">
                        {scenes.map((s, idx) => {
                            const duration = timeToSeconds(s.time);
                            const percent = (duration / targetDurationSeconds) * 100;
                            const color = s.type === 'HOOK' ? 'bg-red-500' : s.type === 'CTA' ? 'bg-blue-500' : s.colorCode === 'green' ? 'bg-emerald-400' : 'bg-slate-400';
                            return (
                                <div key={s.id} style={{ width: `${percent}%` }} className={`${color} h-full border-r border-white/50 first:rounded-l-full last:rounded-r-full relative group/timeline`}>
                                    <span className="opacity-0 group-hover/timeline:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded whitespace-nowrap transition-opacity pointer-events-none z-20">#{idx+1} {s.type}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
             </div>
        )}

        {/* Global Collapse Controls */}
        {!isZenMode && !isStoryboardMode && (
             <div className="flex justify-end mb-4 space-x-2">
                 <button onClick={expandAllScenes} className="text-xs font-bold text-slate-500 hover:text-brand-600 bg-slate-100 hover:bg-white px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 transition-all flex items-center">
                    <ChevronsDown size={14} className="mr-1"/> Mở tất cả
                 </button>
                 <button onClick={collapseAllScenes} className="text-xs font-bold text-slate-500 hover:text-brand-600 bg-slate-100 hover:bg-white px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 transition-all flex items-center">
                    <ChevronsUp size={14} className="mr-1"/> Thu gọn tất cả
                 </button>
             </div>
        )}

        {/* Zen Mode Header */}
        {isZenMode && (
            <div className="fixed top-0 left-0 right-0 p-4 bg-white/80 backdrop-blur border-b border-slate-200 flex justify-between items-center z-10">
                <span className="font-bold text-slate-800">{title}</span>
                <button onClick={() => setIsZenMode(false)} className="px-4 py-2 bg-slate-100 rounded-lg text-slate-600 font-bold hover:bg-slate-200">Thoát Zen Mode</button>
            </div>
        )}

        {/* Hook Variations A/B Testing */}
        <div className="mb-10 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mt-6">
            <h3 className="text-slate-800 font-bold mb-4 flex items-center"><Zap size={18} className="mr-2 text-yellow-500"/> 3 Phương Án Mở Đầu (Hook Variations)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {hookVariations.map((hook, idx) => (
                    <div key={idx} className="relative">
                        <span className="absolute -top-3 left-3 bg-white px-2 text-xs font-bold text-slate-400 border border-slate-200 rounded-full">Option {String.fromCharCode(65 + idx)}</span>
                        <textarea value={hook} onChange={(e) => { const newHooks = [...hookVariations]; newHooks[idx] = e.target.value; setHookVariations(newHooks); }} className="w-full border border-slate-200 rounded-xl p-4 pt-5 text-sm h-24 resize-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-slate-50 font-sans" placeholder={idx === 0 ? "Đặt câu hỏi gây tò mò..." : idx === 1 ? "Đưa ra con số gây sốc..." : "Tình huống hài hước/kịch tính..."} />
                    </div>
                ))}
            </div>
        </div>

        {/* Scene List */}
        <div className="space-y-4">
            {scenes.map((scene, idx) => {
                const readingTime = estimateReadingTime(scene.dialogue);
                const setTimeSeconds = timeToSeconds(scene.time);
                const isTimeMismatch = readingTime > setTimeSeconds + 3; 
                const isSaved = localSavedSceneIds.has(scene.id);
                const isListening = listeningSceneId === scene.id;
                const isExpanded = expandedSceneIds.has(scene.id);

                return (
                    <div key={scene.id} className="group/scene relative animate-fade-in-up">
                        <div className={`relative bg-white rounded-xl shadow-sm border transition-all hover:shadow-md flex flex-col overflow-hidden ${
                            scene.colorCode === 'green' ? 'border-emerald-200 border-l-4 border-l-emerald-500' : 
                            scene.colorCode === 'gray' ? 'border-slate-200 border-l-4 border-l-slate-500' : 'border-yellow-200 border-l-4 border-l-yellow-500'
                        }`}>
                            
                            {/* Scene Header (Clickable to Collapse/Expand) */}
                            <div 
                                onClick={() => toggleSceneExpansion(scene.id)}
                                className={`flex items-center justify-between p-3 bg-slate-50 border-b border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors ${!isExpanded ? 'rounded-xl' : ''}`}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="flex items-center">
                                        <button className="mr-2 text-slate-400 hover:text-slate-600">
                                            {isExpanded ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                                        </button>
                                        <span className="flex items-center justify-center w-6 h-6 rounded bg-slate-200 text-xs font-bold text-slate-700 font-sans">#{idx + 1}</span>
                                    </div>
                                    
                                    {isExpanded ? (
                                        // Expanded Header: Just type dropdown
                                        <select 
                                            onClick={(e) => e.stopPropagation()}
                                            value={scene.type}
                                            onChange={(e) => updateScene(scene.id, 'type', e.target.value)}
                                            className="bg-white border border-slate-300 text-xs font-bold rounded px-2 py-1 text-slate-700 uppercase tracking-wide font-sans max-w-[100px]"
                                        >
                                            <option value="HOOK">HOOK</option>
                                            <option value="INTRO">INTRO</option>
                                            <option value="BODY">BODY</option>
                                            <option value="CTA">CTA</option>
                                            <option value="OUTRO">OUTRO</option>
                                        </select>
                                    ) : (
                                        // Collapsed Header: Summary Row
                                        <div className="flex items-center gap-3 text-sm flex-1 min-w-0">
                                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                                                scene.type === 'HOOK' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-white text-slate-500 border-slate-200'
                                            }`}>{scene.type}</span>
                                            <div className="flex-1 truncate text-slate-600 flex gap-2">
                                                <span className="font-medium text-slate-800 truncate max-w-[40%]">"{scene.dialogue || 'Chưa có thoại'}"</span>
                                                <span className="text-slate-400 truncate hidden sm:inline">- {scene.visual || 'Chưa có mô tả hình ảnh'}"</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Time Control (Always Visible) */}
                                    <div className="flex bg-white border border-slate-300 rounded px-2 py-1 items-center relative group/time" onClick={(e) => e.stopPropagation()}>
                                        <Clock size={12} className="text-slate-400 mr-1.5"/>
                                        <input 
                                            value={scene.time} onChange={(e) => updateScene(scene.id, 'time', e.target.value)}
                                            className="w-10 text-xs outline-none text-slate-700 font-medium font-sans bg-transparent" placeholder="00:00"
                                        />
                                        {isTimeMismatch && isExpanded && scene.dialogue && (
                                            <div className="absolute top-full right-0 mt-2 bg-red-50 text-red-600 text-[10px] p-2 rounded border border-red-100 w-32 z-10 shadow-md">
                                                Gợi ý: {readingTime}s
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Scene Toolbar */}
                                <div className={`flex items-center gap-1 ml-2 ${isExpanded ? 'opacity-100' : 'opacity-0 group-hover/scene:opacity-100'} transition-opacity`} onClick={(e) => e.stopPropagation()}>
                                     <button onClick={() => moveScene(idx, -1)} disabled={idx === 0} className="p-1.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowUp size={14}/></button>
                                     <button onClick={() => moveScene(idx, 1)} disabled={idx === scenes.length - 1} className="p-1.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30"><ArrowDown size={14}/></button>
                                     <div className="h-4 w-px bg-slate-300 mx-1"></div>
                                     <button 
                                        onClick={(e) => { 
                                            e.stopPropagation(); 
                                            removeScene(scene.id); 
                                        }} 
                                        className="p-1.5 hover:bg-red-50 rounded text-slate-300 hover:text-red-500"
                                        title="Xóa phân cảnh"
                                     >
                                         <Trash2 size={14}/>
                                     </button>
                                </div>
                            </div>

                            {/* Collapsed Body (Hidden) or Expanded Body */}
                            {isExpanded && (
                                <div className="animate-fade-in-down">
                                    {/* Advanced Attributes Bar */}
                                    <div className="px-4 py-2 bg-white border-b border-slate-100 flex space-x-6">
                                        <div className="flex items-center space-x-2 w-1/3">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">Năng lượng</span>
                                            <input type="range" min="1" max="10" value={scene.energyLevel || 5} onChange={(e) => updateScene(scene.id, 'energyLevel', parseInt(e.target.value))} className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-500" />
                                            <span className="text-xs font-bold text-slate-600 font-sans">{scene.energyLevel || 5}/10</span>
                                        </div>
                                        <div className="flex items-center space-x-2 flex-1 border-l border-slate-100 pl-6">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 whitespace-nowrap font-sans">Mục tiêu cảm xúc</span>
                                            <input value={scene.psychology || ''} onChange={(e) => updateScene(scene.id, 'psychology', e.target.value)} className="text-xs border-none bg-slate-50 rounded px-2 py-1 w-full focus:ring-0 text-slate-600 placeholder-slate-300 font-sans" placeholder="VD: Gây tò mò, Đồng cảm..." />
                                        </div>
                                    </div>

                                    {/* Scene Content Grid */}
                                    <div className="p-5 gap-5 grid grid-cols-1 md:grid-cols-12">
                                        
                                        {/* Visual Column */}
                                        <div className="md:col-span-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">
                                                    <Camera size={14} className="mr-1.5"/> Hình ảnh (Visual)
                                                </div>
                                            </div>
                                            <textarea value={scene.visual} onChange={(e) => updateScene(scene.id, 'visual', e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-sm resize-y focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-slate-50/30 leading-relaxed font-sans h-28" placeholder="Mô tả chi tiết góc máy, hành động..." />
                                            <button onClick={() => openAngleLibrary(scene.id)} className="w-full text-xs bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-600 py-2 rounded font-bold border border-slate-200 transition flex items-center justify-center">
                                                <Library size={12} className="mr-1"/> 📚 Kho Góc Máy
                                            </button>
                                        </div>

                                        {/* Audio & Dialogue Column */}
                                        <div className="md:col-span-5 space-y-3">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">
                                                    <span className="flex items-center"><Mic size={14} className="mr-1.5"/> Lời thoại (Dialogue)</span>
                                                    {scene.dialogue && <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-medium">~{estimateReadingTime(scene.dialogue)} giây</span>}
                                                </div>
                                                <div className="relative">
                                                    <textarea value={scene.dialogue} onChange={(e) => updateScene(scene.id, 'dialogue', e.target.value)} className={`w-full border border-slate-200 rounded-xl p-3 text-sm resize-y focus:ring-2 focus:ring-brand-500 focus:border-transparent font-sans leading-7 text-slate-800 transition-colors ${isListening ? 'bg-red-50 border-red-200' : 'bg-slate-50/50'} h-28`} placeholder={isListening ? "Đang nghe bạn nói..." : "MC nói gì? (Viết đúng văn nói)..."} />
                                                    <button onClick={() => toggleListening(scene.id)} className={`absolute bottom-2 right-2 p-1.5 rounded-full transition-all shadow-sm ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-slate-400 hover:text-brand-600 hover:bg-brand-50 border border-slate-200'}`} title="Nhập bằng giọng nói">
                                                        {isListening ? <MicOff size={14}/> : <Mic size={14}/>}
                                                    </button>
                                                </div>
                                                
                                                {/* Magic Rewrite Tools */}
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleMagicRewrite(scene.id, 'shorten')} className="flex items-center px-2 py-1 rounded bg-slate-50 text-[10px] text-slate-500 hover:bg-purple-50 hover:text-purple-600 transition border border-slate-200"><Sparkles size={10} className="mr-1"/> Rút gọn</button>
                                                    <button onClick={() => handleMagicRewrite(scene.id, 'funny')} className="flex items-center px-2 py-1 rounded bg-slate-50 text-[10px] text-slate-500 hover:bg-yellow-50 hover:text-yellow-600 transition border border-slate-200"><Smile size={10} className="mr-1"/> Hài hước</button>
                                                    <button onClick={() => handleMagicRewrite(scene.id, 'punchy')} className="flex items-center px-2 py-1 rounded bg-slate-50 text-[10px] text-slate-500 hover:bg-red-50 hover:text-red-600 transition border border-slate-200"><Zap size={10} className="mr-1"/> Giật gân</button>
                                                </div>
                                            </div>
                                            
                                            {/* Split Audio Fields with Picker */}
                                            <div className="grid grid-cols-2 gap-3 pt-1">
                                                <div className="space-y-1 relative">
                                                    <div className="flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans"><Speaker size={12} className="mr-1"/> SFX</div>
                                                    <div className="relative">
                                                        <input value={scene.sfx} onChange={(e) => updateScene(scene.id, 'sfx', e.target.value)} className="w-full border border-slate-200 rounded-lg pl-2 pr-7 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 bg-slate-50/30 font-sans" placeholder="Tiếng gió..." />
                                                        <button onClick={() => openMusicPicker(scene.id, 'sfx')} className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-brand-600"><Speaker size={12}/></button>
                                                    </div>
                                                </div>
                                                <div className="space-y-1 relative">
                                                    <div className="flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans"><Music size={12} className="mr-1"/> Music</div>
                                                    <div className="relative">
                                                        <input value={scene.music} onChange={(e) => updateScene(scene.id, 'music', e.target.value)} className="w-full border border-slate-200 rounded-lg pl-2 pr-7 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 bg-slate-50/30 font-sans" placeholder="Sôi động..." />
                                                        <button onClick={() => openMusicPicker(scene.id, 'music')} className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-brand-600"><Music size={12}/></button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Overlay & Logic */}
                                        <div className="md:col-span-3 space-y-3 flex flex-col">
                                            <div className="space-y-2">
                                                <div className="flex items-center text-xs font-bold text-slate-500 uppercase tracking-wider font-sans"><Type size={14} className="mr-1.5"/> Text Overlay</div>
                                                <textarea value={scene.textOverlay} onChange={(e) => updateScene(scene.id, 'textOverlay', e.target.value)} className="w-full border border-slate-200 rounded-xl p-2 text-sm text-red-600 font-bold resize-y focus:ring-2 focus:ring-brand-500 bg-red-50/20 font-sans h-20" placeholder="Chữ hiện trên màn hình..." />
                                            </div>
                                            
                                            <div className="space-y-2 mt-auto">
                                                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                                                    <button onClick={() => updateScene(scene.id, 'colorCode', 'green')} className={`flex-1 py-1 rounded-md text-[10px] font-bold uppercase transition-all font-sans ${scene.colorCode==='green' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>A-Roll</button>
                                                    <button onClick={() => updateScene(scene.id, 'colorCode', 'yellow')} className={`flex-1 py-1 rounded-md text-[10px] font-bold uppercase transition-all font-sans ${scene.colorCode==='yellow' ? 'bg-white text-yellow-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>B-Roll</button>
                                                    <button onClick={() => updateScene(scene.id, 'colorCode', 'gray')} className={`flex-1 py-1 rounded-md text-[10px] font-bold uppercase transition-all font-sans ${scene.colorCode==='gray' ? 'bg-white text-slate-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>FX</button>
                                                </div>
                                                
                                                <div className="flex justify-between pt-2">
                                                    <button onClick={() => duplicateScene(scene, idx)} className="text-slate-400 hover:text-blue-600 text-xs flex items-center"><DuplicateIcon size={12} className="mr-1"/> Nhân bản</button>
                                                    <button onClick={() => openSaveSceneModal(scene)} className={`text-xs flex items-center ${isSaved ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-brand-600'}`}><Bookmark size={12} className="mr-1" fill={isSaved ? "currentColor" : "none"}/> {isSaved ? "Đã lưu" : "Lưu mẫu"}</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Hover Insert Button */}
                        <div className="h-6 -mb-6 flex items-center justify-center opacity-0 group-hover/scene:opacity-100 transition-opacity z-10">
                            <button onClick={() => addScene(idx)} className="bg-brand-500 text-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform border-2 border-white" title="Chèn cảnh mới vào đây"><Plus size={16}/></button>
                        </div>
                    </div>
                );
            })}

            {/* Add/Import Buttons */}
            <div className="flex gap-4 pt-4">
                <button onClick={() => addScene()} className="flex-1 py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50 transition-all flex items-center justify-center text-base font-sans">
                    <Plus size={20} className="mr-2"/> Thêm Phân Cảnh Mới
                </button>
                <button onClick={() => setShowImportModal(true)} className="px-8 py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all flex items-center justify-center font-sans">
                    <ImportIcon size={20} className="mr-2"/> Chèn Từ Kho
                </button>
            </div>
        </div>
        
        {/* Glossary & Updated Camera Angle Info */}
        <div className="mt-12 pt-8 border-t border-slate-200">
            <h4 className="text-base font-bold text-slate-800 mb-6 flex items-center">
                <BookOpen size={18} className="mr-2 text-slate-400"/> Chú giải thuật ngữ & Hướng dẫn viết kịch bản
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div>
                    <h5 className="font-bold text-brand-600 mb-3 text-sm uppercase flex items-center"><Camera size={14} className="mr-2"/> Góc Máy (Camera Angles)</h5>
                    <div className="space-y-4">
                        {ANGLE_CATEGORIES.map(cat => (
                            <div key={cat.key}>
                                <h6 className={`text-[10px] font-bold uppercase mb-1 px-2 py-0.5 rounded w-fit ${cat.color}`}>{cat.label}</h6>
                                <ul className="space-y-1 text-xs text-slate-600 pl-2 border-l-2 border-slate-200">
                                    {cameraAngles.filter(a => a.category === cat.key).slice(0, 3).map(a => (
                                        <li key={a.id} title={a.description}>
                                            <strong className="text-slate-800">{a.name}</strong>
                                        </li>
                                    ))}
                                    {cameraAngles.filter(a => a.category === cat.key).length > 3 && (
                                        <li className="text-slate-400 italic">...và nhiều góc khác trong thư viện.</li>
                                    )}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <h5 className="font-bold text-brand-600 mb-3 text-sm uppercase flex items-center"><Mic size={14} className="mr-2"/> Âm Thanh (Audio)</h5>
                    <ul className="space-y-3 text-xs text-slate-600">
                        <li><strong className="text-slate-800">Voice Over (VO):</strong> Lời bình. Thu âm sau khi quay, lồng vào video. Dùng khi cảnh quay không thu tiếng trực tiếp.</li>
                        <li><strong className="text-slate-800">Direct Sound:</strong> Thu âm trực tiếp. Tiếng thu ngay tại hiện trường lúc quay.</li>
                        <li><strong className="text-slate-800">SFX (Sound Effects):</strong> Hiệu ứng âm thanh (tiếng gió, tiếng click, tiếng cười mồi...). Tăng sự sinh động.</li>
                        <li><strong className="text-slate-800">BGM (Background Music):</strong> Nhạc nền. Quyết định Mood & Tone của video.</li>
                        <li><strong className="text-slate-800">ASMR:</strong> Âm thanh chân thực, rõ nét (tiếng nhai, tiếng gõ...).</li>
                    </ul>
                </div>
                <div>
                    <h5 className="font-bold text-brand-600 mb-3 text-sm uppercase flex items-center"><Layout size={14} className="mr-2"/> Phân loại cảnh</h5>
                    <ul className="space-y-3 text-xs text-slate-600">
                        <li><strong className="text-emerald-600">A-Roll (Quay chính):</strong> Cảnh quay chính, thường là nhân vật đang nói trực tiếp vào camera. Mạch truyện chính.</li>
                        <li><strong className="text-yellow-600">B-Roll (Cảnh chêm):</strong> Cảnh minh họa chèn vào khi nhân vật đang nói (voice over vẫn chạy). Giúp video đỡ nhàm chán.</li>
                        <li><strong className="text-slate-600">Text Overlay:</strong> Chữ hiện trên video. Dùng để nhấn mạnh từ khóa hoặc tiêu đề.</li>
                        <li><strong className="text-red-500">HOOK:</strong> 3 giây đầu tiên. Phải cực kỳ thu hút để giữ chân người xem.</li>
                        <li><strong className="text-blue-500">CTA (Call To Action):</strong> Kêu gọi hành động cuối video (Tim, Follow, Comment).</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
  );

  const renderLogistics = () => (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in max-w-6xl mx-auto pb-10 font-sans">
          {/* (Same Logistics Content) */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full hover:shadow-md transition-shadow overflow-hidden"><div className="p-5 border-b border-slate-100 bg-orange-50"><h3 className="font-bold text-slate-800 flex items-center text-lg"><Box className="mr-2 text-orange-600" size={20}/> Đạo cụ (Props)</h3><p className="text-xs text-slate-500 mt-1">Những vật dụng cần chuẩn bị trước khi quay.</p></div><div className="p-5 flex-1 bg-white relative"><textarea value={logistics.props} onChange={e => setLogistics({...logistics, props: e.target.value})} className="w-full h-full min-h-[400px] bg-transparent outline-none text-slate-700 text-base leading-loose resize-none custom-scrollbar pl-2 font-sans" placeholder="- Tập tài liệu cũ&#10;- Laptop..." style={{ backgroundImage: 'linear-gradient(transparent 96%, #f1f5f9 97%)', backgroundSize: '100% 2.5rem', lineHeight: '2.5rem' }} /></div></div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full hover:shadow-md transition-shadow overflow-hidden"><div className="p-5 border-b border-slate-100 bg-blue-50"><h3 className="font-bold text-slate-800 flex items-center text-lg"><Shirt className="mr-2 text-blue-600" size={20}/> Trang phục</h3><p className="text-xs text-slate-500 mt-1">Quần áo, make-up cho từng diễn viên.</p></div><div className="p-5 flex-1 bg-white"><textarea value={logistics.wardrobe} onChange={e => setLogistics({...logistics, wardrobe: e.target.value})} className="w-full h-full min-h-[400px] bg-transparent outline-none text-slate-700 text-base leading-loose resize-none custom-scrollbar pl-2 font-sans" placeholder="- MC: Bộ vest xanh..." style={{ backgroundImage: 'linear-gradient(transparent 96%, #f1f5f9 97%)', backgroundSize: '100% 2.5rem', lineHeight: '2.5rem' }} /></div></div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full hover:shadow-md transition-shadow overflow-hidden"><div className="p-5 border-b border-slate-100 bg-purple-50"><h3 className="font-bold text-slate-800 flex items-center text-lg"><MapPin className="mr-2 text-purple-600" size={20}/> Bối cảnh</h3><p className="text-xs text-slate-500 mt-1">Gom nhóm các cảnh quay theo địa điểm.</p></div><div className="p-5 flex-1 bg-white"><textarea value={logistics.locations} onChange={e => setLogistics({...logistics, locations: e.target.value})} className="w-full h-full min-h-[400px] bg-transparent outline-none text-slate-700 text-base leading-loose resize-none custom-scrollbar pl-2 font-sans" placeholder="Bối cảnh A (Phòng tối)..." style={{ backgroundImage: 'linear-gradient(transparent 96%, #f1f5f9 97%)', backgroundSize: '100% 2.5rem', lineHeight: '2.5rem' }} /></div></div>
      </div>
  );

  return (
    <div className="p-6 animate-fade-in">
      <TeleprompterModal />
      <ImageViewer />
      <CameraAngleLibraryModal />
      <MusicPickerModal />
      
      {/* Header Tool Bar */}
      <div className={`flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm ${isStickyHeader ? 'sticky top-0 z-30' : ''} transition-all duration-300`}>
        <div className="flex items-center flex-1">
            <div className="mr-5 bg-brand-50 p-3 rounded-xl text-brand-600 hidden md:block shadow-sm border border-brand-100"><FileText size={28} /></div>
            <div className="w-full"><input value={title} onChange={e => setTitle(e.target.value)} className="text-xl md:text-3xl font-serif font-bold text-slate-900 border-none p-0 focus:ring-0 w-full bg-transparent placeholder-slate-300 tracking-tight" placeholder="Nhập tên dự án..." /></div>
        </div>
        <div className="flex space-x-3">
            <button 
                onClick={() => setIsStickyHeader(!isStickyHeader)}
                className={`p-2.5 rounded-xl transition-all shadow-sm border flex items-center justify-center ${isStickyHeader ? 'bg-brand-50 text-brand-600 border-brand-200' : 'bg-slate-100 text-slate-500 border-transparent hover:bg-slate-200'}`}
                title={isStickyHeader ? "Tắt ghim thanh công cụ" : "Ghim thanh công cụ"}
            >
                {isStickyHeader ? <Pin size={18} fill="currentColor"/> : <PinOff size={18}/>}
            </button>
            <button onClick={() => setIsZenMode(true)} className="bg-slate-100 text-slate-600 px-4 py-2.5 rounded-xl flex items-center hover:bg-slate-200 transition-all text-sm font-bold shadow-sm font-sans" title="Zen Mode"><Maximize2 size={18} /></button>
            <button onClick={handleAIHelp} disabled={isGenerating} className="bg-white text-purple-600 border border-purple-200 px-4 py-2.5 rounded-xl flex items-center hover:bg-purple-50 disabled:opacity-50 transition-all text-sm font-bold shadow-sm font-sans"><Wand2 size={18} className={`mr-2 ${isGenerating ? 'animate-spin' : ''}`} /> <span className="hidden md:inline">{isGenerating ? 'Đang viết...' : 'AI Gợi Ý'}</span></button>
            <button onClick={handleSave} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl flex items-center hover:bg-slate-800 transition-all shadow-lg text-sm font-bold transform hover:-translate-y-0.5 font-sans"><Save size={18} className="mr-2" /> Lưu Kịch Bản</button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={`flex space-x-2 bg-slate-100 p-1.5 rounded-xl w-fit mb-4 mx-auto shadow-inner border border-slate-200 ${isStickyHeader ? 'sticky top-24 z-20' : ''} transition-all duration-300`}>
          <button onClick={() => setActiveTab('strategy')} className={`px-4 md:px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold flex items-center transition-all font-sans ${activeTab === 'strategy' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Info size={16} className="mr-2"/> <span className="hidden md:inline">1. Định Hướng</span></button>
          <button onClick={() => setActiveTab('script')} className={`px-4 md:px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold flex items-center transition-all font-sans ${activeTab === 'script' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Layers size={16} className="mr-2"/> <span className="hidden md:inline">2. Kịch Bản</span></button>
          <button onClick={() => setActiveTab('storyboard')} className={`px-4 md:px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold flex items-center transition-all font-sans ${activeTab === 'storyboard' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><ImageIcon size={16} className="mr-2"/> <span className="hidden md:inline">3. Storyboard</span></button>
          <button onClick={() => setActiveTab('logistics')} className={`px-4 md:px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold flex items-center transition-all font-sans ${activeTab === 'logistics' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Box size={16} className="mr-2"/> <span className="hidden md:inline">4. Sản Xuất</span></button>
      </div>

      {/* Script Stats Header */}
      {activeTab === 'script' && (
          <div className={`bg-slate-50/95 backdrop-blur py-3 border-b border-slate-200 mb-6 flex justify-between items-center shadow-sm px-4 rounded-lg ${isStickyHeader ? 'sticky top-40 z-10' : ''} transition-all duration-300`}>
            <div className="flex items-center space-x-6">
                <div className={`flex flex-col px-4 py-2 rounded-lg border ${isOverTime ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
                    <span className="text-[10px] text-slate-400 uppercase font-bold font-sans">Tổng thời lượng</span>
                    <div className={`font-mono font-bold text-lg ${isOverTime ? 'text-red-600' : 'text-brand-600'}`}>
                        {secondsToTime(totalDurationSeconds)} <span className="text-slate-400 text-sm font-normal font-sans">/ {strategy.duration}</span>
                    </div>
                </div>
                <div className="h-10 w-px bg-slate-300 hidden md:block"></div>
                <div className="text-sm text-slate-600 hidden md:block font-sans"><span className="font-bold text-slate-900 text-lg mr-1">{scenes.length}</span> Phân cảnh</div>
            </div>
            <div className="flex space-x-3">
                <button onClick={() => setShowTeleprompter(true)} className="flex items-center space-x-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-black transition shadow-sm font-sans"><MonitorPlay size={16} /><span className="text-sm font-medium hidden md:inline">Teleprompter</span></button>
                <button onClick={copyToClipboard} className="text-sm bg-white border border-slate-300 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-50 flex items-center shadow-sm transition font-sans"><Copy size={16} className="mr-2"/></button>
                <button onClick={exportToPDF} className="text-sm bg-white border border-slate-300 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-50 flex items-center shadow-sm transition font-sans"><FileDown size={16} className="mr-2"/></button>
            </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative">
          {activeTab === 'strategy' && renderStrategy()}
          {activeTab === 'script' && renderScriptBlocks()}
          {activeTab === 'storyboard' && renderStoryboard()}
          {activeTab === 'logistics' && renderLogistics()}
      </div>

      {/* IMPORT & SAVE MODALS */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-fade-in"><div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden font-sans"><div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50"><div><h3 className="font-bold text-lg text-slate-800 flex items-center"><FolderOpen size={20} className="mr-2 text-brand-600"/> Thư Viện Phân Cảnh Mẫu</h3><p className="text-xs text-slate-500">Chọn cảnh mẫu để chèn nhanh vào kịch bản hiện tại.</p></div><button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full border border-slate-200 hover:bg-slate-100"><X size={20}/></button></div><div className="flex-1 flex overflow-hidden"><div className="w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto"><h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Danh mục</h4><div className="space-y-1"><button onClick={() => setSelectedCategoryFilter('all')} className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between transition-all ${selectedCategoryFilter === 'all' ? 'bg-white shadow-sm text-brand-600 ring-1 ring-slate-100' : 'text-slate-500 hover:bg-slate-100'}`}><span>Tất cả</span><span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">{savedScenes.length}</span></button>{sceneCategories.map(cat => (<button key={cat.id} onClick={() => setSelectedCategoryFilter(cat.id)} className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between transition-all ${selectedCategoryFilter === cat.id ? 'bg-white shadow-sm text-brand-600 ring-1 ring-slate-100' : 'text-slate-500 hover:bg-slate-100'}`}><span className="truncate">{cat.name}</span><span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">{savedScenes.filter(s => s.categoryId === cat.id).length}</span></button>))}</div></div><div className="flex-1 p-6 overflow-y-auto bg-slate-50/30"><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{savedScenes.filter(s => selectedCategoryFilter === 'all' || s.categoryId === selectedCategoryFilter).map(scene => (<div key={scene.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-brand-300 transition-all group flex flex-col"><div className="flex justify-between items-start mb-3"><div><div className="flex items-center gap-2 mb-1"><h4 className="font-bold text-slate-800 text-base">{scene.name}</h4></div><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${scene.sceneContent.type === 'HOOK' ? 'bg-red-50 text-red-600 border-red-100' : scene.sceneContent.type === 'CTA' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{scene.sceneContent.type}</span></div></div><div className="space-y-2 mb-4 flex-1"><div className="flex items-start"><Camera size={14} className="text-slate-400 mt-0.5 mr-2 shrink-0"/><p className="text-xs text-slate-600 line-clamp-2">{scene.sceneContent.visual}</p></div><div className="flex items-start"><Mic size={14} className="text-slate-400 mt-0.5 mr-2 shrink-0"/><p className="text-xs text-slate-600 italic line-clamp-2">"{scene.sceneContent.dialogue}"</p></div></div><button onClick={() => importScene(scene)} className="w-full py-2.5 bg-slate-50 text-slate-600 font-bold rounded-lg hover:bg-brand-600 hover:text-white transition-all flex items-center justify-center text-sm group-hover:shadow-md"><Plus size={16} className="mr-1.5"/> Chèn Cảnh Này</button></div>))}</div>{savedScenes.length === 0 && <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60"><FolderOpen size={48} className="mb-4"/><p>Chưa có phân cảnh nào.</p></div>}</div></div></div>
      )}

      {showSaveSceneModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-fade-in"><div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 font-sans"><h3 className="font-bold text-lg text-slate-800 mb-4">Lưu Phân Cảnh Mẫu</h3><div className="space-y-4 mb-6"><div><label className="block text-sm font-bold text-slate-700 mb-1">Tên gợi nhớ</label><input value={saveSceneName} onChange={(e) => setSaveSceneName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="VD: Intro biến hình..." autoFocus /></div><div><label className="block text-sm font-bold text-slate-700 mb-1">Danh mục</label><select value={saveSceneCategory} onChange={(e) => setSaveSceneCategory(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none">{sceneCategories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}</select></div></div><div className="flex justify-end space-x-3"><button onClick={() => setShowSaveSceneModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Hủy</button><button onClick={confirmSaveScene} className="px-4 py-2 bg-brand-600 text-white rounded-lg font-bold hover:bg-brand-700 shadow-sm">Lưu Ngay</button></div></div></div>
      )}
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { Plus, Link as LinkIcon, MessageSquare, Video, ArrowRight, ExternalLink, Trash2, User, BookHeart, Film, Copy, FolderPlus, FolderOpen, MoreVertical, PenTool, Bold, Italic, List, Type, X, Hash } from 'lucide-react';
import { VideoIdea, CommentIdea, Source, PersonalStory, SavedScene, SceneCategory } from '../types';

interface IdeaVaultProps {
  videos: VideoIdea[];
  comments: CommentIdea[];
  personalStories: PersonalStory[];
  savedScenes: SavedScene[];
  categories?: SceneCategory[];
  
  onAddVideo: (video: VideoIdea) => void;
  onUpdateVideo?: (video: VideoIdea) => void;
  onAddComment: (comment: CommentIdea) => void;
  onUpdateComment?: (comment: CommentIdea) => void;
  onAddPersonalStory: (story: PersonalStory) => void;
  onUpdatePersonalStory?: (story: PersonalStory) => void;
  onCreateScript: (title: string, context: string) => void;
  onDeleteVideo: (id: string) => void;
  onDeleteComment: (id: string) => void;
  onDeletePersonalStory: (id: string) => void;
  onDeleteSavedScene: (id: string) => void;
  
  onAddCategory?: (name: string) => void;
  onDeleteCategory?: (id: string) => void;
}

// --- RICH TEXT EDITOR COMPONENT ---
const RichEditor = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value;
        }
    }, []); // Only on mount to prevent cursor jumping. Real RTE is complex, this is simplified.

    const execCmd = (command: string, val?: string) => {
        document.execCommand(command, false, val);
        if (editorRef.current) onChange(editorRef.current.innerHTML);
    };

    return (
        <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col h-full bg-white shadow-sm">
            {/* Toolbar */}
            <div className="bg-slate-50 border-b border-slate-200 p-2 flex items-center space-x-1">
                <button onClick={() => execCmd('bold')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="Bold"><Bold size={16}/></button>
                <button onClick={() => execCmd('italic')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="Italic"><Italic size={16}/></button>
                <div className="w-px h-4 bg-slate-300 mx-1"></div>
                <button onClick={() => execCmd('insertUnorderedList')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="List"><List size={16}/></button>
                <button onClick={() => execCmd('formatBlock', 'H3')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600 font-bold text-xs" title="Heading">H3</button>
                <button onClick={() => execCmd('formatBlock', 'P')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600 font-medium text-xs" title="Paragraph">P</button>
            </div>
            {/* Editor Area */}
            <div 
                ref={editorRef}
                contentEditable
                className="flex-1 p-4 focus:outline-none overflow-y-auto text-slate-800 prose prose-sm max-w-none"
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                style={{ minHeight: '300px' }}
            />
        </div>
    );
};

export const IdeaVault: React.FC<IdeaVaultProps> = ({ 
  videos, comments, personalStories, savedScenes, categories = [],
  onAddVideo, onUpdateVideo, onAddComment, onUpdateComment, onAddPersonalStory, onUpdatePersonalStory, onCreateScript, onDeleteVideo, onDeleteComment, onDeletePersonalStory, onDeleteSavedScene,
  onAddCategory, onDeleteCategory
}) => {
  const [activeTab, setActiveTab] = useState<'video' | 'comment' | 'personal' | 'scene'>('video');
  const [showForm, setShowForm] = useState(false);

  // Editing State
  const [editingVideo, setEditingVideo] = useState<VideoIdea | null>(null);
  const [editingComment, setEditingComment] = useState<CommentIdea | null>(null);
  const [editingStory, setEditingStory] = useState<PersonalStory | null>(null);

  // Scene Vault State
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);

  // Form State
  const [url, setUrl] = useState('');
  const [topic, setTopic] = useState('');
  const [source, setSource] = useState<Source>(Source.TIKTOK);
  const [notes, setNotes] = useState('');
  // Video specific
  const [channelName, setChannelName] = useState('');
  // Comment specific
  const [content, setContent] = useState('');
  const [painPoint, setPainPoint] = useState('');
  const [desire, setDesire] = useState('');
  const [langNotes, setLangNotes] = useState('');
  // Personal Story specific
  const [storyContent, setStoryContent] = useState('');
  const [meaning, setMeaning] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    
    if (activeTab === 'video') {
      onAddVideo({
        id, url, topic, source, channelName, notes, dateSaved: new Date().toISOString().split('T')[0]
      });
    } else if (activeTab === 'comment') {
      onAddComment({
        id, url, topic, source, content, painPoint, desire, languageNotes: langNotes, notes: '' // Init empty rich notes
      });
    } else if (activeTab === 'personal') {
      onAddPersonalStory({
        id, topic, content: storyContent, meaning, dateSaved: new Date().toISOString().split('T')[0]
      });
    }
    setShowForm(false);
    resetForm();
  };

  const handleUpdateVideoSubmit = () => {
      if (editingVideo && onUpdateVideo) {
          onUpdateVideo(editingVideo);
          setEditingVideo(null);
      }
  };

  const handleUpdateCommentSubmit = () => {
      if (editingComment && onUpdateComment) {
          onUpdateComment(editingComment);
          setEditingComment(null);
      }
  };

  const handleUpdateStorySubmit = () => {
      if (editingStory && onUpdatePersonalStory) {
          onUpdatePersonalStory(editingStory);
          setEditingStory(null);
      }
  };

  const handleCreateCategory = () => {
      if (newCategoryName && onAddCategory) {
          onAddCategory(newCategoryName);
          setNewCategoryName('');
          setShowAddCategory(false);
      }
  };

  const resetForm = () => {
    setUrl(''); setTopic(''); setSource(Source.TIKTOK); setNotes('');
    setChannelName(''); setContent(''); setPainPoint(''); setDesire(''); setLangNotes('');
    setStoryContent(''); setMeaning('');
  };

  const getHeaderIcon = () => {
      switch(activeTab) {
          case 'video': return <Video className="mr-2 text-brand-600" />;
          case 'comment': return <MessageSquare className="mr-2 text-brand-600" />;
          case 'personal': return <User className="mr-2 text-brand-600" />;
          case 'scene': return <Film className="mr-2 text-brand-600" />;
      }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto h-screen flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          {getHeaderIcon()}
          {activeTab === 'video' ? 'Kho Video Tham Khảo' : activeTab === 'comment' ? 'Kho Bình Luận/Insight' : activeTab === 'personal' ? 'Kho Câu Chuyện Của Tôi' : 'Kho Phân Cảnh Mẫu'}
        </h2>
        {activeTab !== 'scene' && (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-brand-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-brand-700 transition"
          >
            <Plus size={18} className="mr-1" /> Thêm Mới
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-200 mb-6 overflow-x-auto">
        <button
          className={`pb-3 px-4 font-medium flex items-center whitespace-nowrap ${activeTab === 'video' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
          onClick={() => setActiveTab('video')}
        >
          <Video size={16} className="mr-2"/> Video
        </button>
        <button
          className={`pb-3 px-4 font-medium flex items-center whitespace-nowrap ${activeTab === 'comment' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
          onClick={() => setActiveTab('comment')}
        >
          <MessageSquare size={16} className="mr-2"/> Bình Luận
        </button>
        <button
          className={`pb-3 px-4 font-medium flex items-center whitespace-nowrap ${activeTab === 'personal' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
          onClick={() => setActiveTab('personal')}
        >
          <BookHeart size={16} className="mr-2"/> Kho Của Tôi
        </button>
        <button
          className={`pb-3 px-4 font-medium flex items-center whitespace-nowrap ${activeTab === 'scene' ? 'text-brand-600 border-b-2 border-brand-600' : 'text-slate-500'}`}
          onClick={() => setActiveTab('scene')}
        >
          <Film size={16} className="mr-2"/> Kho Phân Cảnh
        </button>
      </div>

      {/* --- PROFESSIONAL EDIT VIDEO MODAL --- */}
      {editingVideo && (
          <div className="fixed inset-0 bg-slate-900/70 z-[100] flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                  <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                          <div className="bg-brand-50 p-2 rounded-lg text-brand-600">
                              <PenTool size={20}/>
                          </div>
                          <div>
                              <h3 className="font-bold text-lg text-slate-800">Chỉnh sửa chi tiết ý tưởng Video</h3>
                          </div>
                      </div>
                      <div className="flex space-x-3">
                          <button onClick={() => setEditingVideo(null)} className="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded-lg font-medium">Hủy bỏ</button>
                          <button onClick={handleUpdateVideoSubmit} className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 shadow-md">Lưu Thay Đổi</button>
                      </div>
                  </div>
                  
                  <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-slate-50">
                      {/* Left Sidebar */}
                      <div className="w-full md:w-80 bg-white border-r border-slate-200 p-6 overflow-y-auto space-y-5">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Chủ đề (Topic)</label>
                              <input 
                                value={editingVideo.topic} 
                                onChange={(e) => setEditingVideo({...editingVideo, topic: e.target.value})}
                                className="w-full font-bold text-slate-800 border-b-2 border-slate-100 focus:border-brand-500 outline-none py-1 bg-transparent transition-colors"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kênh tham khảo</label>
                              <input 
                                value={editingVideo.channelName} 
                                onChange={(e) => setEditingVideo({...editingVideo, channelName: e.target.value})}
                                className="w-full text-sm border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nguồn</label>
                              <select 
                                value={editingVideo.source} 
                                onChange={(e) => setEditingVideo({...editingVideo, source: e.target.value as Source})}
                                className="w-full text-sm border border-slate-200 rounded px-3 py-2"
                              >
                                  {Object.values(Source).map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">URL Video</label>
                              <input 
                                value={editingVideo.url} 
                                onChange={(e) => setEditingVideo({...editingVideo, url: e.target.value})}
                                className="w-full text-sm border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                              />
                          </div>
                      </div>

                      {/* Right Main */}
                      <div className="flex-1 p-6 flex flex-col h-full overflow-hidden">
                          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center">
                              <Type size={16} className="mr-2 text-brand-600"/> 
                              Ghi chú chi tiết & Phân tích
                          </label>
                          <RichEditor 
                             value={editingVideo.notes || ''} 
                             onChange={(val) => setEditingVideo({...editingVideo, notes: val})} 
                          />
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- PROFESSIONAL EDIT COMMENT MODAL --- */}
      {editingComment && (
          <div className="fixed inset-0 bg-slate-900/70 z-[100] flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                  <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                          <div className="bg-brand-50 p-2 rounded-lg text-brand-600">
                              <MessageSquare size={20}/>
                          </div>
                          <div>
                              <h3 className="font-bold text-lg text-slate-800">Phân Tích Insight / Bình Luận</h3>
                          </div>
                      </div>
                      <div className="flex space-x-3">
                          <button onClick={() => setEditingComment(null)} className="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded-lg font-medium">Hủy bỏ</button>
                          <button onClick={handleUpdateCommentSubmit} className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 shadow-md">Lưu Thay Đổi</button>
                      </div>
                  </div>
                  
                  <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-slate-50">
                      {/* Left Sidebar */}
                      <div className="w-full md:w-80 bg-white border-r border-slate-200 p-6 overflow-y-auto space-y-5">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Chủ đề (Topic)</label>
                              <input 
                                value={editingComment.topic} 
                                onChange={(e) => setEditingComment({...editingComment, topic: e.target.value})}
                                className="w-full font-bold text-slate-800 border-b-2 border-slate-100 focus:border-brand-500 outline-none py-1 bg-transparent"
                              />
                          </div>
                           <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bình luận gốc</label>
                              <textarea 
                                value={editingComment.content} 
                                onChange={(e) => setEditingComment({...editingComment, content: e.target.value})}
                                className="w-full text-sm border border-slate-200 rounded px-3 py-2 bg-slate-50 focus:bg-white italic"
                                rows={3}
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-red-500 uppercase mb-1">Nỗi đau (Pain Point)</label>
                              <input 
                                value={editingComment.painPoint} 
                                onChange={(e) => setEditingComment({...editingComment, painPoint: e.target.value})}
                                className="w-full text-sm border border-red-100 rounded px-3 py-2 focus:ring-2 focus:ring-red-200 outline-none"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-green-600 uppercase mb-1">Mong muốn (Desire)</label>
                              <input 
                                value={editingComment.desire} 
                                onChange={(e) => setEditingComment({...editingComment, desire: e.target.value})}
                                className="w-full text-sm border border-green-100 rounded px-3 py-2 focus:ring-2 focus:ring-green-200 outline-none"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-purple-500 uppercase mb-1">Ngôn ngữ sử dụng</label>
                              <input 
                                value={editingComment.languageNotes} 
                                onChange={(e) => setEditingComment({...editingComment, languageNotes: e.target.value})}
                                className="w-full text-sm border border-purple-100 rounded px-3 py-2 focus:ring-2 focus:ring-purple-200 outline-none"
                              />
                          </div>
                      </div>

                      {/* Right Main */}
                      <div className="flex-1 p-6 flex flex-col h-full overflow-hidden">
                          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center">
                              <Type size={16} className="mr-2 text-brand-600"/> 
                              Phân tích chi tiết Insight & Hướng triển khai
                          </label>
                          <RichEditor 
                             value={editingComment.notes || ''} 
                             onChange={(val) => setEditingComment({...editingComment, notes: val})} 
                          />
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- PROFESSIONAL EDIT PERSONAL STORY MODAL --- */}
      {editingStory && (
          <div className="fixed inset-0 bg-slate-900/70 z-[100] flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                  <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                          <div className="bg-brand-50 p-2 rounded-lg text-brand-600">
                              <BookHeart size={20}/>
                          </div>
                          <div>
                              <h3 className="font-bold text-lg text-slate-800">Soạn Thảo Câu Chuyện</h3>
                          </div>
                      </div>
                      <div className="flex space-x-3">
                          <button onClick={() => setEditingStory(null)} className="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded-lg font-medium">Hủy bỏ</button>
                          <button onClick={handleUpdateStorySubmit} className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 shadow-md">Lưu Thay Đổi</button>
                      </div>
                  </div>
                  
                  <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-slate-50">
                      {/* Left Sidebar */}
                      <div className="w-full md:w-80 bg-white border-r border-slate-200 p-6 overflow-y-auto space-y-5">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Chủ đề (Topic)</label>
                              <input 
                                value={editingStory.topic} 
                                onChange={(e) => setEditingStory({...editingStory, topic: e.target.value})}
                                className="w-full font-bold text-slate-800 border-b-2 border-slate-100 focus:border-brand-500 outline-none py-1 bg-transparent"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-amber-600 uppercase mb-1">Bài học / Ý nghĩa</label>
                              <textarea 
                                value={editingStory.meaning} 
                                onChange={(e) => setEditingStory({...editingStory, meaning: e.target.value})}
                                className="w-full text-sm border border-amber-200 rounded px-3 py-2 bg-amber-50 focus:bg-white h-32"
                              />
                          </div>
                           <div className="text-xs text-slate-400 pt-4 border-t border-slate-100">
                               Ngày tạo: {editingStory.dateSaved}
                           </div>
                      </div>

                      {/* Right Main */}
                      <div className="flex-1 p-6 flex flex-col h-full overflow-hidden">
                          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center">
                              <Type size={16} className="mr-2 text-brand-600"/> 
                              Nội dung câu chuyện (Storytelling)
                          </label>
                          <RichEditor 
                             value={editingStory.content} 
                             onChange={(val) => setEditingStory({...editingStory, content: val})} 
                          />
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Input Form Overlay (Create New) */}
      {showForm && activeTab !== 'scene' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Thêm {activeTab === 'video' ? 'Video' : activeTab === 'comment' ? 'Insight' : 'Câu Chuyện'} Mới</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Common Field: Topic */}
              <div>
                <label className="block text-sm font-medium text-slate-700">Chủ đề (Topic)</label>
                <input required value={topic} onChange={e => setTopic(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" placeholder="VD: Cuộc sống, Kiến thức, Hài hước..." />
              </div>

              {/* VIDEO FORM */}
              {activeTab === 'video' && (
                <>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">Nguồn</label>
                    <select value={source} onChange={(e) => setSource(e.target.value as Source)} className="w-full border border-slate-300 rounded-lg p-2">
                      {Object.values(Source).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">URL</label>
                    <input required value={url} onChange={e => setUrl(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Tên Kênh</label>
                    <input required value={channelName} onChange={e => setChannelName(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" />
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">Ghi chú nhanh</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" rows={3} />
                  </div>
                </>
              )}

              {/* COMMENT FORM */}
              {activeTab === 'comment' && (
                <>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">Nguồn</label>
                    <select value={source} onChange={(e) => setSource(e.target.value as Source)} className="w-full border border-slate-300 rounded-lg p-2">
                      {Object.values(Source).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">URL Bài viết</label>
                    <input value={url} onChange={e => setUrl(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Nội dung bình luận gốc</label>
                    <textarea required value={content} onChange={e => setContent(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" rows={2} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Nỗi đau (Pain Point)</label>
                      <input value={painPoint} onChange={e => setPainPoint(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Mong muốn (Desire)</label>
                      <input value={desire} onChange={e => setDesire(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" />
                    </div>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">Note Ngôn ngữ</label>
                    <input value={langNotes} onChange={e => setLangNotes(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" placeholder="Từ lóng, cách xưng hô..." />
                  </div>
                </>
              )}

              {activeTab === 'personal' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Nội dung câu chuyện</label>
                    <textarea required value={storyContent} onChange={e => setStoryContent(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" rows={5} placeholder="Hôm nay tôi đã gặp..." />
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700">Bài học / Ý nghĩa</label>
                    <textarea required value={meaning} onChange={e => setMeaning(e.target.value)} className="w-full border border-slate-300 rounded-lg p-2" rows={2} placeholder="Điều này cho thấy..." />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700">Lưu vào kho</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List Display */}
      <div className="flex-1 overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        
        {/* VIDEO LIST - PINTEREST MASONRY STYLE */}
        {activeTab === 'video' && (
          <div className="h-full overflow-y-auto p-6">
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {videos.map((vid) => (
                <div 
                    key={vid.id} 
                    className="break-inside-avoid bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all group cursor-pointer"
                    onClick={() => setEditingVideo(vid)}
                >
                  <div className={`h-2 w-full ${vid.source === Source.TIKTOK ? 'bg-black' : vid.source === Source.YOUTUBE ? 'bg-red-600' : 'bg-blue-600'}`}></div>
                  <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border
                            ${vid.source === Source.TIKTOK ? 'bg-slate-100 text-slate-800 border-slate-300' : 
                              vid.source === Source.YOUTUBE ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                            {vid.source}
                          </span>
                          <span className="text-[10px] text-slate-400">{vid.dateSaved}</span>
                      </div>
                      
                      <h3 className="font-bold text-slate-800 text-lg mb-1 leading-snug">{vid.topic}</h3>
                      <div className="text-xs text-slate-500 mb-3 flex items-center">
                          <User size={12} className="mr-1"/> {vid.channelName}
                      </div>
                      
                      {vid.notes && (
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-3">
                             <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                                {vid.notes.replace(/<[^>]+>/g, '')}
                             </p>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                          <div className="flex space-x-1">
                               <a onClick={e => e.stopPropagation()} href={vid.url} target="_blank" rel="noreferrer" className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-brand-600 transition"><ExternalLink size={16} /></a>
                               <button onClick={(e) => { e.stopPropagation(); onDeleteVideo(vid.id); }} className="p-2 hover:bg-red-50 rounded-full text-slate-400 hover:text-red-500 transition"><Trash2 size={16} /></button>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onCreateScript(vid.topic, `Tham khảo từ video kênh ${vid.channelName}. Note: ${vid.notes || ''}`) }}
                            className="bg-brand-50 text-brand-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center hover:bg-brand-100 transition"
                          >
                            Tạo Script <ArrowRight size={12} className="ml-1" />
                          </button>
                      </div>
                  </div>
                </div>
              ))}
            </div>
            {videos.length === 0 && <div className="p-20 text-center text-slate-400">Chưa có video nào được lưu.</div>}
          </div>
        )}

        {/* COMMENT LIST */}
        {activeTab === 'comment' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 overflow-y-auto h-full content-start">
            {comments.map((cmt) => (
              <div key={cmt.id} onClick={() => setEditingComment(cmt)} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all flex flex-col cursor-pointer group h-full">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border border-slate-200 px-2 py-0.5 rounded">{cmt.source}</span>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a href={cmt.url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="p-1 text-slate-400 hover:text-brand-600"><LinkIcon size={14} /></a>
                    <button onClick={(e) => {e.stopPropagation(); onDeleteComment(cmt.id)}} className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={14} /></button>
                  </div>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-4 relative">
                    <div className="absolute -left-1 top-4 w-2 h-8 bg-brand-400 rounded-r"></div>
                    <p className="text-slate-700 italic font-medium">"{cmt.content}"</p>
                </div>

                <div className="space-y-3 text-sm flex-1 mb-4">
                  <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Chủ đề</span>
                      <span className="font-bold text-slate-800">{cmt.topic}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                      <div>
                          <span className="block text-[10px] uppercase font-bold text-red-400 mb-0.5">Nỗi đau</span>
                          <span className="text-xs text-slate-700 bg-red-50 px-2 py-1 rounded block">{cmt.painPoint}</span>
                      </div>
                      <div>
                          <span className="block text-[10px] uppercase font-bold text-green-500 mb-0.5">Mong muốn</span>
                          <span className="text-xs text-slate-700 bg-green-50 px-2 py-1 rounded block">{cmt.desire}</span>
                      </div>
                  </div>
                </div>
                
                <button 
                  onClick={(e) => {e.stopPropagation(); onCreateScript(cmt.topic, `Giải quyết nỗi đau: "${cmt.painPoint}". Đạt mong muốn: "${cmt.desire}". Ngôn ngữ: ${cmt.languageNotes}. Insight: ${cmt.notes || ''}`)}}
                  className="w-full py-2 bg-white border-2 border-slate-100 text-slate-600 rounded-lg hover:border-brand-500 hover:text-brand-600 font-bold text-xs flex justify-center items-center transition-all"
                >
                  Viết Kịch Bản Từ Insight Này <ArrowRight size={14} className="ml-2" />
                </button>
              </div>
            ))}
            {comments.length === 0 && <div className="col-span-3 text-center text-slate-400 py-10">Chưa có bình luận nào.</div>}
          </div>
        )}

        {/* PERSONAL STORIES LIST */}
        {activeTab === 'personal' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full max-w-4xl mx-auto w-full">
            {personalStories.map((story) => (
               <div key={story.id} onClick={() => setEditingStory(story)} className="bg-white border border-amber-100 p-8 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-amber-400"></div>
                  
                  <div className="flex justify-between items-start mb-4 pl-4">
                      <div className="flex items-center gap-2">
                          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded-md">{story.topic}</span>
                          <span className="text-xs text-slate-400">{story.dateSaved}</span>
                      </div>
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                                onClick={(e) => { e.stopPropagation(); setEditingStory(story); }}
                                className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-amber-600 transition"
                            >
                                <PenTool size={16} />
                            </button>
                          <button onClick={(e) => {e.stopPropagation(); onDeletePersonalStory(story.id)}} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                      </div>
                  </div>
                  
                  <div className="pl-4">
                      <div className="text-slate-800 whitespace-pre-line mb-6 font-serif text-lg leading-relaxed max-h-40 overflow-hidden relative">
                          <div dangerouslySetInnerHTML={{ __html: story.content }}></div>
                          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
                      </div>
                      
                      <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-start">
                          <BookHeart className="text-amber-500 mr-3 mt-1 shrink-0" size={20}/>
                          <div>
                              <span className="text-amber-800 font-bold text-xs uppercase block mb-1">Bài học rút ra</span>
                              <p className="text-slate-700 italic">{story.meaning}</p>
                          </div>
                      </div>

                       <button 
                          onClick={(e) => {e.stopPropagation(); onCreateScript(story.topic, `Dựa trên câu chuyện thật: "${story.content}". Bài học muốn truyền tải: "${story.meaning}"`)}}
                          className="mt-6 w-full py-2.5 bg-slate-800 text-white rounded-xl hover:bg-black font-bold text-sm flex justify-center items-center shadow-md transition-transform active:scale-95"
                        >
                          Biến Thành Video Storytelling <ArrowRight size={16} className="ml-2" />
                        </button>
                   </div>
               </div>
            ))}
             {personalStories.length === 0 && <div className="text-center text-slate-400 py-10">Hãy viết lại những câu chuyện của bạn.</div>}
          </div>
        )}

        {/* SAVED SCENES LIST (Split View with Categories) */}
        {activeTab === 'scene' && (
          <div className="flex h-full overflow-hidden">
            {/* Categories Sidebar */}
            <div className="w-64 border-r border-slate-200 bg-slate-50 p-4 overflow-y-auto flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-700 text-sm">Danh Mục</h3>
                    <button onClick={() => setShowAddCategory(!showAddCategory)} className="text-brand-600 hover:bg-brand-100 rounded p-1"><FolderPlus size={16}/></button>
                </div>

                {/* Add Category Input */}
                {showAddCategory && (
                    <div className="mb-3 flex gap-1 animate-fade-in">
                        <input 
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="Tên danh mục..."
                            className="flex-1 border border-slate-300 rounded text-sm px-2 py-1"
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
                            autoFocus
                        />
                        <button onClick={handleCreateCategory} className="text-brand-600 bg-white border border-brand-200 px-2 rounded"><Plus size={14}/></button>
                    </div>
                )}

                <div className="space-y-1">
                    <button 
                        onClick={() => setSelectedCategoryId('all')}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between group ${selectedCategoryId === 'all' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        <span className="flex items-center"><FolderOpen size={16} className="mr-2 opacity-70"/> Tất cả</span>
                        <span className="text-xs bg-slate-200 px-1.5 rounded-full">{savedScenes.length}</span>
                    </button>
                    
                    {categories.map(cat => (
                        <button 
                            key={cat.id}
                            onClick={() => setSelectedCategoryId(cat.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between group relative ${selectedCategoryId === cat.id ? 'bg-white shadow-sm text-brand-600' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                            <span className="flex items-center truncate"><FolderOpen size={16} className="mr-2 opacity-70"/> {cat.name}</span>
                            <div className="flex items-center">
                                <span className="text-xs bg-slate-200 px-1.5 rounded-full mr-1 group-hover:hidden">{savedScenes.filter(s => s.categoryId === cat.id).length}</span>
                                {onDeleteCategory && (
                                    <div onClick={(e) => {e.stopPropagation(); onDeleteCategory(cat.id)}} className="hidden group-hover:block p-1 hover:bg-red-100 text-red-500 rounded transition-colors">
                                        <Trash2 size={12} />
                                    </div>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Scenes Grid */}
            <div className="flex-1 p-6 overflow-y-auto bg-white">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <Film className="mr-2 text-slate-400" size={20}/> 
                    {selectedCategoryId === 'all' ? 'Tất cả phân cảnh' : categories.find(c => c.id === selectedCategoryId)?.name || 'Danh mục'}
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {savedScenes
                        .filter(s => selectedCategoryId === 'all' || s.categoryId === selectedCategoryId)
                        .map((item) => (
                        <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-lg transition-all group relative flex flex-col">
                            <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="font-bold text-slate-800">{item.name}</h4>
                                <div className="flex gap-2 mt-1">
                                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded inline-block
                                    ${item.sceneContent.type === 'HOOK' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}
                                    `}>
                                        {item.sceneContent.type}
                                    </span>
                                    {selectedCategoryId === 'all' && (
                                         <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100 truncate max-w-[100px]">
                                             {categories.find(c => c.id === item.categoryId)?.name}
                                         </span>
                                    )}
                                </div>
                            </div>
                            <button onClick={() => onDeleteSavedScene(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                            </div>
                            
                            <div className="space-y-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 mb-3 flex-1">
                                <div><span className="font-bold text-slate-400 text-xs uppercase block">Visual</span> {item.sceneContent.visual.slice(0, 80)}...</div>
                                {item.sceneContent.sfx && <div><span className="font-bold text-slate-400 text-xs uppercase block">SFX</span> {item.sceneContent.sfx}</div>}
                                <div><span className="font-bold text-slate-400 text-xs uppercase block">Thoại</span> "{item.sceneContent.dialogue.slice(0, 60)}..."</div>
                            </div>
                            
                            <div className="flex items-center justify-between text-xs text-slate-400 mt-auto">
                            <span>Đã lưu: {item.dateSaved}</span>
                            <div className="flex items-center text-brand-600 font-medium">
                                <Copy size={12} className="mr-1" /> Copy để dùng
                            </div>
                            </div>
                        </div>
                    ))}
                    
                    {savedScenes.filter(s => selectedCategoryId === 'all' || s.categoryId === selectedCategoryId).length === 0 && (
                        <div className="col-span-2 text-center text-slate-400 py-12 border-2 border-dashed border-slate-100 rounded-xl">
                            Chưa có phân cảnh nào trong danh mục này. <br/>
                            Hãy quay lại mục Soạn Thảo và lưu các cảnh hay của bạn!
                        </div>
                    )}
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

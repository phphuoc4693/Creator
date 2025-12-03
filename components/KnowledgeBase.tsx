
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Brain, Lightbulb, Activity, Plus, Trash2, ArrowLeft, Search, Edit, Save, X, Bold, Italic, List, Type, Calendar, Clock, ChevronRight, Layout, Pin, Tag, Hash, AlignRight, Image, MoreHorizontal, Eye } from 'lucide-react';
import { KnowledgeCategory, KnowledgeArticle } from '../types';

interface KnowledgeBaseProps {
    categories: KnowledgeCategory[];
    articles: KnowledgeArticle[];
    onAddCategory: (category: KnowledgeCategory) => void;
    onDeleteCategory: (id: string) => void;
    onAddArticle: (article: KnowledgeArticle) => void;
    onUpdateArticle: (article: KnowledgeArticle) => void;
    onDeleteArticle: (id: string) => void;
}

// Map IDs to Icons
const iconMap: any = {
    mindset: Brain,
    tips: Lightbulb,
    algo: Activity,
    books: BookOpen,
    default: BookOpen
};

// Color Palette for Categories
const KB_COLORS = [
    { class: 'text-purple-600 bg-purple-50 border-purple-200', label: 'Tím', gradient: 'from-purple-500 to-indigo-500' },
    { class: 'text-yellow-600 bg-yellow-50 border-yellow-200', label: 'Vàng', gradient: 'from-yellow-400 to-orange-500' },
    { class: 'text-tiktok-red bg-red-50 border-red-200', label: 'Đỏ', gradient: 'from-red-500 to-pink-500' },
    { class: 'text-blue-600 bg-blue-50 border-blue-200', label: 'Xanh dương', gradient: 'from-blue-400 to-cyan-500' },
    { class: 'text-green-600 bg-green-50 border-green-200', label: 'Xanh lá', gradient: 'from-emerald-400 to-teal-500' },
    { class: 'text-slate-600 bg-slate-100 border-slate-200', label: 'Xám', gradient: 'from-slate-500 to-gray-600' },
];

// Helper to strip HTML for excerpts
const stripHtml = (html: string) => {
   const tmp = document.createElement("DIV");
   tmp.innerHTML = html;
   return tmp.textContent || tmp.innerText || "";
};

const estimateReadingTime = (text: string) => {
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / 200); // ~200 words per minute reading speed
};

// --- RICH TEXT EDITOR ---
const RichEditor = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value;
        }
    }, []);

    const execCmd = (command: string, val?: string) => {
        document.execCommand(command, false, val);
        if (editorRef.current) onChange(editorRef.current.innerHTML);
    };

    return (
        <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col h-full bg-white shadow-sm font-vietnam relative">
            <div className="bg-slate-50 border-b border-slate-200 p-2 flex items-center space-x-1 sticky top-0 z-10">
                <button onClick={() => execCmd('bold')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="Bold"><Bold size={16}/></button>
                <button onClick={() => execCmd('italic')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="Italic"><Italic size={16}/></button>
                <div className="w-px h-4 bg-slate-300 mx-1"></div>
                <button onClick={() => execCmd('insertUnorderedList')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600" title="List"><List size={16}/></button>
                <button onClick={() => execCmd('formatBlock', 'H3')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600 font-bold text-xs" title="Heading (H3)">H3</button>
                <button onClick={() => execCmd('formatBlock', 'P')} className="p-1.5 hover:bg-slate-200 rounded text-slate-600 font-medium text-xs" title="Paragraph">P</button>
            </div>
            <div 
                ref={editorRef}
                contentEditable
                className="flex-1 p-6 focus:outline-none overflow-y-auto text-slate-800 prose prose-sm max-w-none min-h-[400px] leading-relaxed font-vietnam"
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                data-placeholder="Nội dung bài viết..."
            />
        </div>
    );
};

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ 
    categories, articles, onAddCategory, onDeleteCategory, onAddArticle, onUpdateArticle, onDeleteArticle 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'read' | 'edit'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  
  // Editor States
  const [viewingArticle, setViewingArticle] = useState<KnowledgeArticle | null>(null);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [articleTags, setArticleTags] = useState('');
  const [articlePinned, setArticlePinned] = useState(false);
  const [articleSummary, setArticleSummary] = useState('');
  const [articleCover, setArticleCover] = useState('');

  // Reader States
  const [readingProgress, setReadingProgress] = useState(0);
  const articleContentRef = useRef<HTMLDivElement>(null);

  // New Category Form
  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatColor, setNewCatColor] = useState(KB_COLORS[0].class);

  // Table of Contents State
  const [toc, setToc] = useState<{id: string, text: string, level: number}[]>([]);
  const [processedContent, setProcessedContent] = useState('');

  // Generate TOC and reading progress listener
  useEffect(() => {
    if (viewingArticle && viewMode === 'read') {
        // Simple parser to find H tags and add IDs
        const div = document.createElement('div');
        div.innerHTML = viewingArticle.content;
        
        const headers = div.querySelectorAll('h1, h2, h3');
        const newToc: any[] = [];
        headers.forEach((h, i) => {
            const id = `toc-${i}`;
            h.id = id;
            newToc.push({ id, text: h.textContent || '', level: parseInt(h.tagName[1]) });
        });
        
        setToc(newToc);
        setProcessedContent(div.innerHTML);
        setReadingProgress(0); // Reset progress

        // Scroll listener logic is handled in the scroll container's onScroll event
    }
  }, [viewingArticle, viewMode]);

  // ESC Listener
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            setShowAddCatModal(false);
            if (viewMode === 'edit') {
                if (confirm("Đóng trình soạn thảo? Thay đổi chưa lưu sẽ mất.")) {
                    setViewMode(viewingArticle?.id ? 'read' : 'list');
                }
            } else if (viewMode === 'read') {
                setViewMode('list');
                setViewingArticle(null);
            } else if (viewMode === 'list') {
                setViewMode('grid');
                setSelectedCategory(null);
            }
        }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [viewMode, viewingArticle]);

  // --- Handlers ---

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setReadingProgress(progress);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCatTitle.trim()) return;
      
      onAddCategory({
          id: Date.now().toString(),
          title: newCatTitle,
          color: newCatColor,
          iconId: 'default'
      });
      setNewCatTitle('');
      setShowAddCatModal(false);
  };

  const handleCreateNewArticle = () => {
      if (!selectedCategory) return;
      const newArticle: KnowledgeArticle = {
          id: Date.now().toString(),
          categoryId: selectedCategory.id,
          title: '',
          content: '',
          lastUpdated: new Date().toISOString().split('T')[0],
          pinned: false,
          tags: [],
          summary: '',
          coverImage: ''
      };
      setViewingArticle(newArticle);
      setArticleTitle('');
      setArticleContent('');
      setArticleTags('');
      setArticlePinned(false);
      setArticleSummary('');
      setArticleCover('');
      setViewMode('edit');
  };

  const handleViewArticle = (article: KnowledgeArticle) => {
      setViewingArticle(article);
      setViewMode('read');
  };

  const handleEditCurrentArticle = () => {
      if (viewingArticle) {
          setArticleTitle(viewingArticle.title);
          setArticleContent(viewingArticle.content);
          setArticleTags(viewingArticle.tags?.join(', ') || '');
          setArticlePinned(viewingArticle.pinned || false);
          setArticleSummary(viewingArticle.summary || '');
          setArticleCover(viewingArticle.coverImage || '');
          setViewMode('edit');
      }
  };

  const handleSaveArticle = () => {
      if (!viewingArticle || !articleTitle.trim()) {
          alert("Vui lòng nhập tiêu đề bài viết");
          return;
      }

      const updatedArticle: KnowledgeArticle = {
          ...viewingArticle,
          title: articleTitle,
          content: articleContent,
          lastUpdated: new Date().toISOString().split('T')[0],
          pinned: articlePinned,
          tags: articleTags.split(',').map(t => t.trim()).filter(t => t),
          summary: articleSummary,
          coverImage: articleCover
      };

      if (articles.find(a => a.id === updatedArticle.id)) {
          onUpdateArticle(updatedArticle);
      } else {
          onAddArticle(updatedArticle);
      }

      setViewingArticle(updatedArticle);
      setViewMode('read');
  };

  const togglePin = (e: React.MouseEvent, article: KnowledgeArticle) => {
      e.stopPropagation();
      onUpdateArticle({ ...article, pinned: !article.pinned });
  };

  const getPinnedArticles = () => {
      return articles.filter(a => a.pinned);
  }

  // --- Helpers for UI ---
  const getCategoryGradient = (categoryId: string) => {
      const cat = categories.find(c => c.id === categoryId);
      if(!cat) return 'from-slate-400 to-slate-500';
      const colorObj = KB_COLORS.find(c => c.class === cat.color);
      return colorObj ? colorObj.gradient : 'from-slate-400 to-slate-500';
  }

  // --- Renderers ---

  const renderCategoryGrid = () => {
      const pinnedArticles = getPinnedArticles();

      return (
        <div className="animate-fade-in max-w-7xl mx-auto font-vietnam pb-10">
            {/* Header */}
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 flex items-center">
                        <BookOpen className="mr-3 text-brand-600" size={32}/> Thư Viện Kiến Thức
                    </h2>
                    <p className="text-slate-500 mt-2 ml-11 max-w-xl">Nơi lưu trữ tập trung mọi quy trình, kinh nghiệm và bài học để xây dựng kênh TikTok thành công.</p>
                </div>
                <button onClick={() => setShowAddCatModal(true)} className="bg-brand-600 text-white px-6 py-3 rounded-xl flex items-center hover:bg-brand-700 transition shadow-lg shadow-brand-200 font-bold">
                    <Plus size={20} className="mr-2"/> Tạo Danh Mục Mới
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Content (Full Width) */}
                <div className="lg:col-span-12 space-y-10">
                    
                    {/* Featured/Pinned Carousel */}
                    {pinnedArticles.length > 0 && (
                        <div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                                <Pin size={14} className="mr-2 text-brand-600"/> Đáng chú ý
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {pinnedArticles.map(article => {
                                     const cat = categories.find(c => c.id === article.categoryId);
                                     const gradient = getCategoryGradient(article.categoryId);
                                     
                                     return (
                                        <div 
                                            key={article.id} 
                                            onClick={() => { setSelectedCategory(cat!); setViewingArticle(article); setViewMode('read'); }}
                                            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden flex flex-col h-full"
                                        >
                                            {/* Cover Image or Gradient */}
                                            <div className={`h-40 w-full object-cover relative bg-gradient-to-r ${gradient}`}>
                                                {article.coverImage && <img src={article.coverImage} className="w-full h-full object-cover absolute inset-0 mix-blend-overlay opacity-90" alt="cover"/>}
                                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-0.5 rounded text-[10px] font-bold uppercase text-slate-700 shadow-sm">
                                                    {cat?.title}
                                                </div>
                                            </div>
                                            
                                            <div className="p-5 flex-1 flex flex-col">
                                                <h4 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-brand-600 transition-colors line-clamp-2">{article.title}</h4>
                                                <p className="text-xs text-slate-500 line-clamp-3 mb-4 flex-1">{article.summary || stripHtml(article.content)}</p>
                                                
                                                <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                                                    <span>{article.lastUpdated}</span>
                                                    <span className="flex items-center"><Clock size={10} className="mr-1"/> {estimateReadingTime(stripHtml(article.content))} phút</span>
                                                </div>
                                            </div>
                                        </div>
                                     )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Categories Grid */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                            <Layout size={14} className="mr-2"/> Danh mục kiến thức
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {categories.map(cat => {
                                const Icon = iconMap[cat.iconId || 'default'] || iconMap['default'];
                                const articleCount = articles.filter(a => a.categoryId === cat.id).length;
                                const colorClass = cat.color; 
                                
                                return (
                                    <div key={cat.id} 
                                        onClick={() => { setSelectedCategory(cat); setViewMode('list'); setSearchTerm(''); }}
                                        className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden`}
                                    >
                                        <div className={`absolute top-0 left-0 w-1.5 h-full ${colorClass.split(' ')[1].replace('bg-', 'bg-')}`}></div>
                                        
                                        <div className="flex items-center justify-between mb-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass.split(' ')[1]} ${colorClass.split(' ')[0]}`}>
                                                <Icon size={24} strokeWidth={2} />
                                            </div>
                                            <span className="bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600 text-xs font-bold">{articleCount} bài</span>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-brand-600 transition-colors">{cat.title}</h3>
                                        <div className="text-xs text-slate-400 line-clamp-1 pr-8">
                                            {articles.filter(a => a.categoryId === cat.id).slice(0, 3).map(a => a.title).join(', ') || 'Chưa có bài viết'}
                                        </div>

                                        <button 
                                            onClick={(e) => { e.stopPropagation(); onDeleteCategory(cat.id); }}
                                            className="absolute bottom-4 right-4 p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-full transition-all opacity-0 group-hover:opacity-100 z-10 hover:shadow-sm bg-white/80 backdrop-blur"
                                            title="Xóa danh mục"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                );
                            })}
                            
                            <button onClick={() => setShowAddCatModal(true)} className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-300 hover:bg-brand-50 transition-all group min-h-[160px]">
                                <div className="bg-slate-50 p-3 rounded-full mb-3 group-hover:bg-brand-100 transition-colors">
                                    <Plus size={24}/>
                                </div>
                                <span className="font-bold text-sm">Thêm Danh Mục</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      );
  };

  const renderArticleList = () => {
      if (!selectedCategory) return null;
      const categoryArticles = articles
        .filter(a => a.categoryId === selectedCategory.id)
        .filter(a => a.title.toLowerCase().includes(searchTerm.toLowerCase()) || a.content.toLowerCase().includes(searchTerm.toLowerCase()) || a.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())));

      // Sort: Pinned first, then date
      categoryArticles.sort((a, b) => {
          if (a.pinned && !b.pinned) return -1;
          if (!a.pinned && b.pinned) return 1;
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
      });

      return (
          <div className="animate-fade-in h-full flex flex-col max-w-6xl mx-auto w-full font-vietnam pb-10">
              {/* Header Navigation */}
              <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center">
                      <button onClick={() => { setSelectedCategory(null); setViewMode('grid'); }} className="mr-4 p-2 hover:bg-slate-200 bg-slate-100 rounded-full transition text-slate-600">
                          <ArrowLeft size={20} />
                      </button>
                      <div>
                          <div className="flex items-center text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">
                              Thư viện <ChevronRight size={12} className="mx-1"/> {selectedCategory.title}
                          </div>
                          <h2 className="text-3xl font-bold text-slate-800">{selectedCategory.title}</h2>
                      </div>
                  </div>
                  <button onClick={handleCreateNewArticle} className="bg-brand-600 text-white px-5 py-2.5 rounded-xl flex items-center hover:bg-brand-700 transition shadow-lg shadow-brand-200 font-medium">
                      <Plus size={18} className="mr-2"/> Viết Bài Mới
                  </button>
              </div>

              {/* Search Bar */}
              <div className="relative mb-8">
                  <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
                  <input 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={`Tìm kiếm trong ${selectedCategory.title}...`}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 outline-none shadow-sm text-slate-700 transition-all font-vietnam bg-white"
                  />
              </div>

              {/* MASONRY/GRID LAYOUT FOR ARTICLES */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryArticles.map(article => {
                      const cleanText = stripHtml(article.content);
                      const readTime = estimateReadingTime(cleanText);
                      const gradient = getCategoryGradient(article.categoryId);
                      
                      return (
                        <div key={article.id} onClick={() => handleViewArticle(article)} className={`bg-white rounded-2xl border overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all cursor-pointer group relative flex flex-col h-full animate-fade-in-up ${article.pinned ? 'border-brand-200 shadow-md ring-1 ring-brand-100' : 'border-slate-200 shadow-sm'}`}>
                            {/* Visual Header */}
                            <div className={`h-40 w-full relative bg-gradient-to-r ${gradient} overflow-hidden`}>
                                {article.coverImage ? (
                                    <img src={article.coverImage} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="cover" />
                                ) : (
                                    <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                )}
                                {article.pinned && (
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-brand-600 text-[10px] font-bold px-2 py-1 rounded shadow-sm flex items-center">
                                        <Pin size={12} className="mr-1" fill="currentColor"/> Ghim
                                    </div>
                                )}
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className={`text-lg font-bold transition-colors mb-2 leading-snug font-vietnam ${article.pinned ? 'text-brand-900' : 'text-slate-800 group-hover:text-brand-600'}`}>
                                    {article.title || '(Bản nháp)'}
                                </h3>
                                
                                <p className="text-slate-500 mb-4 line-clamp-3 text-sm leading-relaxed font-vietnam flex-1">
                                    {article.summary || cleanText || 'Chưa có nội dung...'}
                                </p>
                                
                                <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                                    <div className="flex items-center text-[10px] font-bold text-slate-400 space-x-3">
                                        <span className="flex items-center"><Calendar size={12} className="mr-1"/> {article.lastUpdated}</span>
                                        <span className="flex items-center"><Clock size={12} className="mr-1"/> {readTime}p</span>
                                    </div>
                                    
                                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={(e) => togglePin(e, article)}
                                            className={`p-1.5 rounded hover:bg-brand-50 hover:text-brand-600 text-slate-300 transition`}
                                        >
                                            <Pin size={14} />
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); onDeleteArticle(article.id); }} 
                                            className="p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500 rounded transition"
                                        >
                                            <Trash2 size={14}/>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                      );
                  })}
              </div>
              
              {categoryArticles.length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 flex flex-col items-center justify-center bg-white">
                      <div className="bg-slate-50 p-4 rounded-full mb-4"><Search size={32} className="opacity-20"/></div>
                      <p>Không tìm thấy bài viết nào.</p>
                      {searchTerm && <button onClick={() => setSearchTerm('')} className="text-brand-600 font-bold mt-2 hover:underline">Xóa bộ lọc</button>}
                  </div>
              )}
          </div>
      );
  };

  const renderReadMode = () => {
      if (!viewingArticle) return null;
      const readTime = estimateReadingTime(stripHtml(viewingArticle.content));
      const gradient = getCategoryGradient(viewingArticle.categoryId);

      return (
          <div className="animate-fade-in h-full flex flex-col w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden font-vietnam relative">
              {/* Progress Bar */}
              <div className="absolute top-0 left-0 h-1 bg-brand-600 z-50 transition-all duration-150" style={{ width: `${readingProgress}%` }}></div>

              {/* Read Header with Sticky Nav */}
              <div className="border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur z-40 px-6 py-3 flex justify-between items-center shadow-sm">
                   <button onClick={() => setViewMode('list')} className="flex items-center text-sm text-slate-500 hover:text-brand-600 transition font-bold">
                          <ArrowLeft size={18} className="mr-2"/> <span className="hidden md:inline">Quay lại</span>
                  </button>
                  <div className="flex-1 text-center font-bold text-slate-800 text-sm truncate px-4 opacity-0 transition-opacity duration-300" style={{ opacity: readingProgress > 10 ? 1 : 0 }}>
                      {viewingArticle.title}
                  </div>
                  <button onClick={handleEditCurrentArticle} className="text-slate-500 hover:text-brand-600 flex items-center text-sm font-bold">
                      <Edit size={16} className="mr-2"/> <span className="hidden md:inline">Sửa bài</span>
                  </button>
              </div>

              {/* Main Scroll Container */}
              <div className="flex flex-1 overflow-hidden relative">
                   <div 
                        className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth"
                        onScroll={handleScroll}
                        ref={articleContentRef}
                   >
                        {/* Immersive Cover Header */}
                        <div className={`w-full h-64 md:h-80 relative bg-gradient-to-r ${gradient}`}>
                            {viewingArticle.coverImage && (
                                <img src={viewingArticle.coverImage} className="w-full h-full object-cover absolute inset-0 mix-blend-overlay opacity-90" alt="Cover" />
                            )}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white/80 to-transparent h-40"></div>
                            
                            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 max-w-4xl mx-auto">
                                <div className="flex flex-wrap items-center gap-3 mb-4">
                                     <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-brand-600 text-white shadow-sm`}>
                                         {selectedCategory?.title}
                                     </span>
                                     <span className="bg-white/80 backdrop-blur text-slate-600 text-xs font-bold px-3 py-1 rounded-full flex items-center">
                                         <Clock size={12} className="mr-1"/> {readTime} min read
                                     </span>
                                </div>
                                <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-4 drop-shadow-sm">{viewingArticle.title}</h1>
                            </div>
                        </div>

                        {/* Article Content */}
                        <div className="p-8 md:p-12 md:pt-4 max-w-4xl mx-auto">
                            {viewingArticle.summary && (
                                <div className="text-xl text-slate-500 font-medium italic mb-8 border-l-4 border-brand-500 pl-6 py-2">
                                    {viewingArticle.summary}
                                </div>
                            )}

                            <div 
                                className="prose prose-lg prose-slate max-w-none text-slate-800 leading-loose font-vietnam
                                prose-headings:font-bold prose-headings:text-slate-900 
                                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
                                prose-p:mb-6 prose-p:text-slate-600
                                prose-li:text-slate-600
                                prose-strong:text-brand-700
                                prose-img:rounded-xl prose-img:shadow-lg" 
                                dangerouslySetInnerHTML={{ __html: processedContent }}
                            ></div>
                            
                            {/* Tags Footer */}
                            {viewingArticle.tags && viewingArticle.tags.length > 0 && (
                                <div className="mt-12 pt-8 border-t border-slate-100">
                                    <div className="flex flex-wrap gap-2">
                                        {viewingArticle.tags.map((tag, i) => (
                                            <span key={i} className="flex items-center bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-600 transition cursor-pointer text-sm px-3 py-1.5 rounded-lg font-bold">
                                                <Hash size={14} className="mr-1"/> {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="h-20"></div> {/* Spacer */}
                        </div>
                   </div>

                   {/* Table of Contents Sidebar (Desktop) */}
                   {toc.length > 0 && (
                       <div className="w-80 border-l border-slate-100 bg-slate-50/50 p-8 hidden xl:block overflow-y-auto">
                           <div className="sticky top-0">
                                <h4 className="font-bold text-slate-900 text-sm mb-6 flex items-center uppercase tracking-wider">
                                    <AlignRight size={16} className="mr-2 text-brand-600"/> Mục lục
                                </h4>
                                <nav className="space-y-1 relative border-l-2 border-slate-200 ml-2">
                                    {toc.map((item, index) => (
                                        <a 
                                            key={index} 
                                            href={`#${item.id}`}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                const el = document.getElementById(item.id);
                                                if(el) el.scrollIntoView({behavior: 'smooth'});
                                            }}
                                            className={`block py-1.5 transition-all duration-200 hover:text-brand-600 -ml-[2px] border-l-2 border-transparent hover:border-brand-500 pl-4 text-sm
                                            ${item.level === 3 ? 'ml-3 text-slate-400' : 'text-slate-600 font-medium'}`}
                                        >
                                            {item.text}
                                        </a>
                                    ))}
                                </nav>
                           </div>
                       </div>
                   )}
              </div>
          </div>
      )
  };

  const renderEditor = () => (
      <div className="animate-fade-in h-full flex flex-col max-w-5xl mx-auto w-full font-vietnam pb-10">
           <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm sticky top-4 z-20">
               <div className="flex items-center flex-1 mr-4">
                   <button onClick={() => setViewMode(viewingArticle && viewingArticle.id ? 'read' : 'list')} className="mr-4 p-2 hover:bg-slate-100 rounded-full transition text-slate-500">
                       <ArrowLeft size={20} />
                   </button>
                   <input 
                        value={articleTitle}
                        onChange={(e) => setArticleTitle(e.target.value)}
                        placeholder="Tiêu đề bài viết..."
                        className="flex-1 text-2xl font-bold text-slate-900 outline-none placeholder-slate-300 bg-transparent font-vietnam"
                        autoFocus
                   />
               </div>
               
               <div className="flex items-center space-x-3">
                    <button 
                        onClick={() => setArticlePinned(!articlePinned)}
                        className={`p-2 rounded-lg border transition flex items-center ${articlePinned ? 'bg-brand-50 border-brand-200 text-brand-600' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}
                        title="Ghim bài viết này"
                    >
                        <Pin size={18} fill={articlePinned ? 'currentColor' : 'none'}/>
                    </button>
                    <button onClick={handleSaveArticle} className="bg-brand-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-brand-700 transition shadow-sm flex items-center">
                        <Save size={18} className="mr-2"/> Lưu Bài
                    </button>
               </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Ảnh bìa (URL)</label>
                    <div className="flex items-center">
                        <Image size={18} className="text-slate-400 mr-3"/>
                        <input 
                            value={articleCover}
                            onChange={(e) => setArticleCover(e.target.value)}
                            placeholder="https://..."
                            className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-300 font-vietnam"
                        />
                    </div>
                </div>
                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Thẻ (Tags)</label>
                    <div className="flex items-center">
                        <Tag size={18} className="text-slate-400 mr-3"/>
                        <input 
                            value={articleTags}
                            onChange={(e) => setArticleTags(e.target.value)}
                            placeholder="VD: policy, livestream..."
                            className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-300 font-vietnam"
                        />
                    </div>
                </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-4">
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tóm tắt ngắn (Summary)</label>
                 <textarea 
                    value={articleSummary}
                    onChange={(e) => setArticleSummary(e.target.value)}
                    placeholder="Mô tả ngắn gọn về nội dung bài viết..."
                    className="w-full text-sm outline-none text-slate-700 placeholder-slate-300 font-vietnam resize-none h-16"
                />
           </div>

           <div className="flex-1 overflow-hidden shadow-sm rounded-xl border border-slate-200">
                <RichEditor value={articleContent} onChange={setArticleContent} />
           </div>
      </div>
  );

  return (
    <div className="p-6 h-full flex flex-col bg-slate-50/50 font-vietnam">
        {viewMode === 'grid' && renderCategoryGrid()}
        {viewMode === 'list' && renderArticleList()}
        {viewMode === 'read' && renderReadMode()}
        {viewMode === 'edit' && renderEditor()}

        {/* Add Category Modal */}
        {showAddCatModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="font-bold text-lg text-slate-800 font-vietnam">Tạo Danh Mục Mới</h3>
                        <button onClick={() => setShowAddCatModal(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                    </div>
                    <form onSubmit={handleSaveCategory} className="p-6 space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1.5 font-vietnam">Tên danh mục</label>
                            <input 
                                required 
                                value={newCatTitle}
                                onChange={(e) => setNewCatTitle(e.target.value)}
                                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none text-slate-800 font-medium font-vietnam"
                                placeholder="VD: Marketing, Sales..."
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3 font-vietnam">Màu sắc chủ đạo</label>
                            <div className="flex flex-wrap gap-3">
                                {KB_COLORS.map((c) => (
                                    <button
                                        key={c.label}
                                        type="button"
                                        onClick={() => setNewCatColor(c.class)}
                                        className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${c.class.split(' ')[1]} ${newCatColor === c.class ? 'ring-2 ring-offset-2 ring-slate-400 scale-110 shadow-md border-slate-400' : 'border-transparent hover:scale-105'}`}
                                        title={c.label}
                                    ></button>
                                ))}
                            </div>
                        </div>
                        <div className="pt-4 flex justify-end space-x-3">
                            <button type="button" onClick={() => setShowAddCatModal(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition font-vietnam">Hủy</button>
                            <button type="submit" className="px-5 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-200 transition font-vietnam">Tạo Mới</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

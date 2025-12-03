
import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ContentManager } from './components/ContentManager';
import { IdeaVault } from './components/IdeaVault';
import { ScriptEditor } from './components/ScriptEditor';
import { MusicLibrary } from './components/MusicLibrary';
import { KnowledgeBase } from './components/KnowledgeBase';
import { ViewState, ContentItem, Status, VideoIdea, CommentIdea, Source, Script, PersonalStory, Priority, SavedScene, ScriptScene, SceneCategory, MusicTrack, KnowledgeCategory, KnowledgeArticle, ContentStage, CameraAngle } from './types';

// --- 30 Mẫu Dữ Liệu Đa Dạng ---
const initialContent: ContentItem[] = [
  // --- ĐÃ ĐĂNG (POSTED) ---
  { 
    id: '1', title: '5 Mẹo Edit CapCut giật giật', status: Status.POSTED, dueDate: '2023-10-01', assignee: 'Nam', priority: Priority.HIGH, channel: Source.TIKTOK, 
    platforms: { tiktok: true, youtube: true, facebook: true, instagram: true }, 
    views: { tiktok: 1200000, youtube: 50000, facebook: 10000, instagram: 5000 }, 
    description: 'Hướng dẫn chi tiết hiệu ứng rung lắc theo nhạc.',
    stage: ContentStage.AWARENESS
  },
  { 
    id: '2', title: 'Review Sách: Tâm lý học tội phạm', status: Status.POSTED, dueDate: '2023-10-03', assignee: 'Linh', priority: Priority.MEDIUM, channel: Source.TIKTOK, 
    platforms: { tiktok: true, youtube: false, facebook: false, instagram: true }, 
    views: { tiktok: 250000, instagram: 60000 },
    description: 'Tập trung vào vụ án chương 3.',
    stage: ContentStage.CONSIDERATION 
  },
  { 
    id: '3', title: 'Vlog: Một ngày làm Content Creator', status: Status.POSTED, dueDate: '2023-10-05', assignee: 'Nam', priority: Priority.LOW, channel: Source.YOUTUBE, 
    platforms: { tiktok: false, youtube: true, facebook: true, instagram: false }, 
    views: { youtube: 5500000, facebook: 100000 },
    description: 'Quay cảnh setup studio, họp team.',
    stage: ContentStage.RETENTION 
  },
  { 
    id: '4', title: 'Tại sao bạn nghèo? (5 tư duy sai lầm)', status: Status.IDEA, dueDate: '2023-12-05', assignee: 'Nam', priority: Priority.HIGH, channel: Source.TIKTOK, 
    platforms: { tiktok: false, youtube: false, facebook: false, instagram: false }, 
    description: 'Đánh vào nỗi đau tài chính.',
    stage: ContentStage.UNAWARE 
  },
  { 
    id: '30', title: 'Tổng kết tháng 11 & Kế hoạch tháng 12', status: Status.IDEA, dueDate: '2023-12-01', assignee: 'Nam', priority: Priority.HIGH, channel: Source.TIKTOK, 
    platforms: { tiktok: false, youtube: false, facebook: false, instagram: false }, description: 'Số liệu tăng trưởng.',
    stage: ContentStage.RETENTION
  }
];

const initialVideos: VideoIdea[] = [
    { id: '1', topic: 'Biến hình thời trang', url: 'https://tiktok.com', source: Source.TIKTOK, channelName: 'FashionWeek', dateSaved: '2023-10-22', notes: '<b>Ý tưởng chính:</b><br/>Chuyển cảnh theo nhịp nhạc <i>bùm bùm</i>.<br/><br/><b>Phân tích:</b><br/>- Góc quay thấp<br/>- Ánh sáng neon' },
    { id: '2', topic: 'Kỹ năng mềm', url: 'https://youtube.com', source: Source.YOUTUBE, channelName: 'TedTalk', dateSaved: '2023-10-23', notes: 'Cách nói chuyện trước đám đông' }
];

const initialComments: CommentIdea[] = [
    { id: '1', content: 'Sao mình làm y hệt mà không được nhỉ?', url: 'https://fb.com', source: Source.FACEBOOK, topic: 'Hướng dẫn', painPoint: 'Làm theo không ra kết quả', desire: 'Cần hướng dẫn chi tiết hơn', languageNotes: 'Dùng từ bình dân', notes: 'Đây là insight rất quan trọng. Cần làm video cầm tay chỉ việc.' }
];

const initialStories: PersonalStory[] = [
    { id: '1', topic: 'Khởi nghiệp', content: 'Hôm nay gặp một người anh đã phá sản 3 lần nhưng vẫn cười tươi. Anh bảo: "Thất bại chỉ là phí ngu thôi em, giờ anh khôn hơn rồi".', meaning: 'Sự kiên trì quan trọng hơn thành công nhất thời', dateSaved: '2023-10-24' }
];

// Initial Categories
const initialCategories: SceneCategory[] = [
    { id: 'cat_1', name: 'Hook Triệu View', color: 'bg-red-100 text-red-700' },
    { id: 'cat_2', name: 'Intro Biến Hình', color: 'bg-purple-100 text-purple-700' },
    { id: 'cat_3', name: 'CTA Kêu Gọi', color: 'bg-blue-100 text-blue-700' },
    { id: 'cat_4', name: 'Hài Hước / Comedy', color: 'bg-yellow-100 text-yellow-700' }
];

// Initial Saved Scenes (Mock Data)
const initialSavedScenes: SavedScene[] = [
    {
        id: 'scene_1',
        name: 'Búng tay biến hình',
        dateSaved: '2023-11-01',
        categoryId: 'cat_2',
        sceneContent: {
            id: 'temp_1',
            type: 'HOOK',
            visual: 'Nhân vật búng tay, quần áo thay đổi ngay lập tức.',
            sfx: 'Tiếng búng tay',
            music: 'Nhạc bass drop',
            dialogue: 'Bạn có tin chỉ 1 giây là đẹp ngay?',
            textOverlay: '1 GIÂY?',
            time: '00:03',
            notes: 'Góc máy cố định',
            colorCode: 'green',
            energyLevel: 9,
            psychology: 'Gây tò mò'
        }
    },
    {
        id: 'scene_2',
        name: 'Câu hỏi gây sốc (Hook)',
        dateSaved: '2023-11-02',
        categoryId: 'cat_1',
        sceneContent: {
            id: 'temp_2',
            type: 'HOOK',
            visual: 'Gương mặt nhân vật dí sát camera, biểu cảm nghiêm trọng.',
            sfx: 'Tiếng Boom',
            music: 'Nhạc kịch tính',
            dialogue: 'Dừng lại ngay! Nếu bạn không muốn mất tiền oan!',
            textOverlay: 'CẢNH BÁO!',
            time: '00:04',
            notes: 'Nói to, rõ ràng',
            colorCode: 'green',
            energyLevel: 10,
            psychology: 'Đánh vào nỗi sợ'
        }
    },
    {
        id: 'scene_3',
        name: 'Kêu gọi Follow (Nhẹ nhàng)',
        dateSaved: '2023-11-03',
        categoryId: 'cat_3',
        sceneContent: {
            id: 'temp_3',
            type: 'CTA',
            visual: 'Nhân vật mỉm cười, chỉ tay lên nút follow.',
            sfx: 'Tiếng Ding',
            music: 'Nhạc vui vẻ',
            dialogue: 'Đừng quên follow mình để biết thêm nhiều mẹo hay nhé!',
            textOverlay: 'FOLLOW ME',
            time: '00:05',
            notes: 'Thân thiện',
            colorCode: 'yellow',
            energyLevel: 6,
            psychology: 'Kêu gọi hành động'
        }
    }
];

const initialTracks: MusicTrack[] = [
    { 
        id: '1', type: 'music', name: 'Dance Monkey Remix', author: 'Tones And I', duration: '0:30', 
        topic: 'Sôi động', topicColor: 'bg-orange-100 text-orange-700', copyright: false, url: 'https://tiktok.com/music/1', 
        notes: 'Dùng cho video biến hình hoặc travel, đoạn drop ở giây thứ 10.',
        trending: true 
    },
    { 
        id: '2', type: 'music', name: 'Nhạc Buồn Chill', author: 'LoFi Team', duration: '1:00', 
        topic: 'Tâm trạng', topicColor: 'bg-slate-100 text-slate-700', copyright: true, url: 'https://tiktok.com/music/2', 
        notes: 'Phù hợp cho video kể chuyện, podcast hoặc tâm sự đêm khuya.',
        trending: false 
    },
    { 
        id: '3', type: 'sfx', name: 'Tiếng Cười (Laugh Track)', author: 'SFX Library', duration: '0:05', 
        topic: 'Hài hước', topicColor: 'bg-yellow-100 text-yellow-700', copyright: false, url: 'https://sfx.com/laugh', 
        notes: 'Tiếng cười mồi sitcom.',
        trending: false 
    },
    { 
        id: '4', type: 'sfx', name: 'Tiếng "Ding" (Thông báo)', author: 'UI Sounds', duration: '0:02', 
        topic: 'Hiệu ứng', topicColor: 'bg-blue-100 text-blue-700', copyright: false, url: 'https://sfx.com/ding', 
        notes: 'Dùng khi hiện text overlay hoặc nảy ra ý tưởng.',
        trending: false 
    },
    { 
        id: '5', type: 'sfx', name: 'Whoosh (Chuyển cảnh)', author: 'Cinema SFX', duration: '0:01', 
        topic: 'Transition', topicColor: 'bg-purple-100 text-purple-700', copyright: false, url: 'https://sfx.com/whoosh', 
        notes: 'Dùng khi chuyển giữa các phân cảnh nhanh.',
        trending: true 
    }
];

// --- Initial Knowledge Base Data ---
const initialKBCategories: KnowledgeCategory[] = [
    { id: 'mindset', title: 'Mindset Xây Kênh', color: 'text-purple-600 bg-purple-50', iconId: 'mindset' },
    { id: 'tips', title: 'Tip & Trick', color: 'text-yellow-600 bg-yellow-50', iconId: 'tips' },
    { id: 'algo', title: 'Thuật Toán TikTok', color: 'text-tiktok-red bg-red-50', iconId: 'algo' },
    { id: 'books', title: 'Sách Hay Nên Đọc', color: 'text-blue-600 bg-blue-50', iconId: 'books' }
];

const initialKBArticles: KnowledgeArticle[] = [
    { 
        id: 'a1', categoryId: 'mindset', title: "Tư duy 'Trao giá trị' thay vì 'Bán hàng'", 
        content: "<h3>1. Khách hàng không quan tâm bạn bán gì</h3><p>Họ quan tâm bạn giải quyết được gì cho họ. Luôn bắt đầu bằng vấn đề của khách hàng.</p><h3>2. Quy luật cho nhận</h3><p>Hãy cho đi kiến thức trước khi mong nhận lại đơn hàng.</p>", 
        summary: "Tại sao kênh bán hàng thuần túy thường thất bại? Hãy thay đổi tư duy để tiếp cận khách hàng tự nhiên hơn.",
        coverImage: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=2070",
        lastUpdated: '2023-10-20',
        tags: ['mindset', 'sales']
    },
    { 
        id: 'a2', categoryId: 'tips', title: "Cách giật tít giữ chân người xem trong 3s đầu", 
        content: "<p>Sử dụng con số, câu hỏi hoặc sự đối lập.</p><p>Ví dụ: <i>3 sai lầm chết người...</i> thay vì <i>Những sai lầm...</i></p>", 
        summary: "Tổng hợp các mẫu câu Hook thần thánh giúp tăng tỷ lệ giữ chân (Retention Rate) lên 30%.",
        coverImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=2073",
        lastUpdated: '2023-10-21',
        pinned: true,
        tags: ['hook', 'script']
    },
    { 
        id: 'a3', categoryId: 'algo', title: "Cơ chế phân phối: Sàng lọc đa tầng", 
        content: "<p>TikTok phân phối video tới 200 người đầu tiên để đo lường tương tác. Nếu tốt, nó sẽ đẩy tiếp lên 1000 người...</p>", 
        lastUpdated: '2023-10-22',
        summary: "Hiểu rõ cách thuật toán TikTok hoạt động để tối ưu nội dung ngay từ khâu sản xuất.",
        tags: ['algorithm']
    }
];

const initialCameraAngles: CameraAngle[] = [
    { id: '1', name: 'Eye Level (Ngang tầm mắt)', category: 'vertical', description: 'Góc nhìn trung lập, chân thực, tạo sự bình đẳng với người xem.', promptSample: 'Cinematic shot at eye level, neutral perspective, realistic' },
    { id: '2', name: 'Low Angle (Góc thấp)', category: 'vertical', description: 'Góc máy đặt thấp hướng lên. Tạo cảm giác nhân vật quyền lực, to lớn hoặc đáng sợ.', promptSample: 'Low angle shot looking up at character, heroic, powerful stature, dynamic' },
    { id: '3', name: 'High Angle (Góc cao)', category: 'vertical', description: 'Góc máy đặt cao hướng xuống. Nhân vật trông nhỏ bé, yếu đuối hoặc cô đơn.', promptSample: 'High angle shot looking down, vulnerable character, isolation' },
    { id: '4', name: 'Close-up (Cận cảnh)', category: 'distance', description: 'Khung hình cắt từ vai hoặc cổ lên. Tập trung vào biểu cảm khuôn mặt.', promptSample: 'Extreme close-up on face, detailed emotions, intense focus' },
    { id: '5', name: 'Medium Shot (Trung cảnh)', category: 'distance', description: 'Cắt từ eo lên. Thấy được ngôn ngữ cơ thể và một phần bối cảnh.', promptSample: 'Medium shot from waist up, conversational, showing body language' },
    { id: '6', name: 'Wide Shot (Toàn cảnh)', category: 'distance', description: 'Thấy toàn bộ nhân vật và không gian. Thiết lập bối cảnh.', promptSample: 'Wide shot establishing environment, full body visible, cinematic landscape' },
    { id: '7', name: 'POV (Góc nhìn thứ nhất)', category: 'specialty', description: 'Camera đóng vai trò là mắt của nhân vật. Người xem trải nghiệm như đang ở đó.', promptSample: 'First-person POV shot, immersive perspective, hands visible' },
    { id: '8', name: 'Over the Shoulder', category: 'horizontal', description: 'Góc nhìn qua vai nhân vật này để thấy nhân vật kia. Dùng trong hội thoại.', promptSample: 'Over the shoulder shot, conversation between two people, focus on listener' },
    { id: '9', name: 'Dutch Angle (Góc nghiêng)', category: 'specialty', description: 'Máy quay nghiêng lệch trục. Tạo cảm giác bất ổn, căng thẳng, mất phương hướng.', promptSample: 'Dutch angle, tilted camera, disorienting, psychological tension' },
];

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [contentItems, setContentItems] = useState<ContentItem[]>(initialContent);
  const [videoIdeas, setVideoIdeas] = useState<VideoIdea[]>(initialVideos);
  const [commentIdeas, setCommentIdeas] = useState<CommentIdea[]>(initialComments);
  const [personalStories, setPersonalStories] = useState<PersonalStory[]>(initialStories);
  
  // Scene Vault State
  const [sceneCategories, setSceneCategories] = useState<SceneCategory[]>(initialCategories);
  const [savedScenes, setSavedScenes] = useState<SavedScene[]>(initialSavedScenes);
  
  // Music State
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>(initialTracks);

  // Knowledge Base State
  const [kbCategories, setKbCategories] = useState<KnowledgeCategory[]>(initialKBCategories);
  const [kbArticles, setKbArticles] = useState<KnowledgeArticle[]>(initialKBArticles);

  // Camera Angles State
  const [cameraAngles, setCameraAngles] = useState<CameraAngle[]>(initialCameraAngles);

  // State for ScriptEditor
  const [scriptData, setScriptData] = useState<{
      linkedContentId?: string;
      title: string; 
      context: string;
      existingScript?: Script;
  } | undefined>(undefined);

  // Content Management Logic
  const handleUpdateStatus = (id: string, status: Status) => {
    setContentItems(items => items.map(i => i.id === id ? { ...i, status } : i));
  };

  const handleUpdateItem = (updatedItem: ContentItem) => {
    setContentItems(items => items.map(i => i.id === updatedItem.id ? updatedItem : i));
  };

  const handleDeleteItem = (id: string) => {
    if(confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
        setContentItems(items => items.filter(i => i.id !== id));
    }
  };

  const handleAddItem = (title: string, date?: string) => {
    const newItem: ContentItem = {
        id: Date.now().toString(),
        title,
        status: Status.IDEA,
        dueDate: date || new Date().toISOString().split('T')[0],
        priority: Priority.MEDIUM,
        channel: Source.TIKTOK,
        platforms: { tiktok: false, youtube: false, facebook: false, instagram: false },
        stage: ContentStage.UNAWARE // Default stage
    };
    setContentItems([...contentItems, newItem]);
  };

  const handleTogglePlatform = (itemId: string, platform: keyof ContentItem['platforms']) => {
      setContentItems(items => items.map(i => {
          if (i.id === itemId) {
              const newPlatforms = { ...i.platforms, [platform]: !i.platforms[platform] };
              const allPosted = Object.values(newPlatforms).every(val => val === true);
              return { 
                  ...i, 
                  platforms: newPlatforms,
                  status: allPosted ? Status.POSTED : i.status
              };
          }
          return i;
      }));
  };

  // Idea Vault Logic
  const handleAddVideo = (video: VideoIdea) => setVideoIdeas([...videoIdeas, video]);
  const handleUpdateVideo = (video: VideoIdea) => {
      setVideoIdeas(prev => prev.map(v => v.id === video.id ? video : v));
  };
  const handleDeleteVideo = (id: string) => setVideoIdeas(prev => prev.filter(i => i.id !== id));

  const handleAddComment = (comment: CommentIdea) => setCommentIdeas([...commentIdeas, comment]);
  const handleUpdateComment = (comment: CommentIdea) => {
      setCommentIdeas(prev => prev.map(c => c.id === comment.id ? comment : c));
  }
  const handleDeleteComment = (id: string) => setCommentIdeas(prev => prev.filter(i => i.id !== id));

  const handleAddStory = (story: PersonalStory) => setPersonalStories([...personalStories, story]);
  const handleUpdateStory = (story: PersonalStory) => {
      setPersonalStories(prev => prev.map(s => s.id === story.id ? story : s));
  }
  const handleDeleteStory = (id: string) => setPersonalStories(prev => prev.filter(i => i.id !== id));

  // Scene Vault Logic
  const handleSaveSceneToVault = (scene: ScriptScene, name: string, categoryId: string) => {
      const newSavedScene: SavedScene = {
          id: Date.now().toString(),
          name,
          categoryId,
          dateSaved: new Date().toISOString().split('T')[0],
          sceneContent: scene
      };
      setSavedScenes([...savedScenes, newSavedScene]);
  };

  const handleDeleteSavedScene = (id: string) => {
      setSavedScenes(prev => prev.filter(s => s.id !== id));
  };

  const handleAddCategory = (name: string, color?: string) => {
      const newCat: SceneCategory = { id: Date.now().toString(), name, color: color || 'bg-slate-100 text-slate-600' };
      setSceneCategories([...sceneCategories, newCat]);
  };

  const handleDeleteCategory = (id: string) => {
      if (confirm("Xóa danh mục này? Các cảnh bên trong sẽ bị xóa theo.")) {
          setSceneCategories(prev => prev.filter(c => c.id !== id));
          setSavedScenes(prev => prev.filter(s => s.categoryId !== id));
      }
  };

  // Music Library Logic
  const handleAddTrack = (track: MusicTrack) => setMusicTracks([...musicTracks, track]);
  const handleUpdateTrack = (track: MusicTrack) => setMusicTracks(prev => prev.map(t => t.id === track.id ? track : t));
  const handleDeleteTrack = (id: string) => setMusicTracks(prev => prev.filter(t => t.id !== id));

  // Knowledge Base Logic
  const handleAddKBCategory = (category: KnowledgeCategory) => setKbCategories([...kbCategories, category]);
  const handleDeleteKBCategory = (id: string) => {
      if(confirm("Xóa danh mục này sẽ xóa tất cả bài viết bên trong. Tiếp tục?")) {
          setKbCategories(prev => prev.filter(c => c.id !== id));
          setKbArticles(prev => prev.filter(a => a.categoryId !== id));
      }
  };
  const handleAddKBArticle = (article: KnowledgeArticle) => setKbArticles([...kbArticles, article]);
  const handleUpdateKBArticle = (article: KnowledgeArticle) => setKbArticles(prev => prev.map(a => a.id === article.id ? article : a));
  const handleDeleteKBArticle = (id: string) => setKbArticles(prev => prev.filter(a => a.id !== id));

  // Camera Angle Logic
  const handleAddCameraAngle = (angle: CameraAngle) => setCameraAngles([...cameraAngles, angle]);
  const handleUpdateCameraAngle = (angle: CameraAngle) => setCameraAngles(prev => prev.map(a => a.id === angle.id ? angle : a));
  const handleDeleteCameraAngle = (id: string) => setCameraAngles(prev => prev.filter(a => a.id !== id));

  // --- LINKING LOGIC ---
  const handleCreateScriptFromIdea = (title: string, context: string) => {
      setScriptData({ title, context });
      setCurrentView('script');
  };

  const handleEditScriptForItem = (item: ContentItem) => {
      setScriptData({
          linkedContentId: item.id,
          title: item.title,
          context: item.description || '',
          existingScript: item.script
      });
      setCurrentView('script');
  };

  const handleSaveScript = (script: Script) => {
      if (scriptData?.linkedContentId) {
          setContentItems(items => items.map(i => {
              if (i.id === scriptData.linkedContentId) {
                  return { 
                      ...i, 
                      script: script, 
                      status: i.status === Status.IDEA ? Status.IN_PROGRESS : i.status 
                  };
              }
              return i;
          }));
          setCurrentView('content');
      } else {
          const newItem: ContentItem = {
              id: Date.now().toString(),
              title: script.title,
              status: Status.IN_PROGRESS,
              dueDate: new Date().toISOString().split('T')[0],
              priority: Priority.MEDIUM,
              channel: Source.TIKTOK,
              platforms: { tiktok: false, youtube: false, facebook: false, instagram: false },
              script: script,
              stage: ContentStage.UNAWARE // Default
          };
          setContentItems([...contentItems, newItem]);
          setCurrentView('content');
      }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
            contentItems={contentItems} 
            videoIdeas={videoIdeas}
            commentIdeas={commentIdeas}
            personalStories={personalStories}
        />;
      case 'content':
        return <ContentManager 
            items={contentItems} 
            onUpdateStatus={handleUpdateStatus} 
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onEditScript={handleEditScriptForItem}
            onTogglePlatform={handleTogglePlatform}
        />;
      case 'ideas':
        return <IdeaVault 
            videos={videoIdeas} 
            comments={commentIdeas} 
            personalStories={personalStories}
            savedScenes={savedScenes}
            categories={sceneCategories}
            onAddVideo={handleAddVideo}
            onUpdateVideo={handleUpdateVideo}
            onAddComment={handleAddComment}
            onUpdateComment={handleUpdateComment}
            onAddPersonalStory={handleAddStory}
            onUpdatePersonalStory={handleUpdateStory}
            onCreateScript={handleCreateScriptFromIdea}
            onDeleteVideo={handleDeleteVideo}
            onDeleteComment={handleDeleteComment}
            onDeletePersonalStory={handleDeleteStory}
            onDeleteSavedScene={handleDeleteSavedScene}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
        />;
      case 'script':
        return <ScriptEditor 
            initialData={scriptData} 
            onSave={handleSaveScript} 
            onSaveSceneToVault={handleSaveSceneToVault}
            savedScenes={savedScenes}
            sceneCategories={sceneCategories}
            cameraAngles={cameraAngles}
            onAddCameraAngle={handleAddCameraAngle}
            onUpdateCameraAngle={handleUpdateCameraAngle}
            onDeleteCameraAngle={handleDeleteCameraAngle}
            musicTracks={musicTracks} // Pass music tracks to ScriptEditor
        />;
      case 'music':
        return <MusicLibrary 
            tracks={musicTracks}
            onAddTrack={handleAddTrack}
            onUpdateTrack={handleUpdateTrack}
            onDeleteTrack={handleDeleteTrack}
        />;
      case 'knowledge':
        return <KnowledgeBase 
            categories={kbCategories}
            articles={kbArticles}
            onAddCategory={handleAddKBCategory}
            onDeleteCategory={handleDeleteKBCategory}
            onAddArticle={handleAddKBArticle}
            onUpdateArticle={handleUpdateKBArticle}
            onDeleteArticle={handleDeleteKBArticle}
        />;
      default:
        return <Dashboard 
            contentItems={contentItems} 
            videoIdeas={videoIdeas}
            commentIdeas={commentIdeas}
            personalStories={personalStories}
        />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar activeView={currentView} onChangeView={(view) => {
          setCurrentView(view);
          if(view !== 'script') setScriptData(undefined);
      }} />
      
      <main className="flex-1 h-screen overflow-y-auto">
        {renderView()}
      </main>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Calendar, 
  MapPin, 
  Star, 
  Image as ImageIcon, 
  Trash2, 
  ChevronRight, 
  Trophy, 
  BookOpen,
  Camera,
  X,
  Loader2,
  Download
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from './lib/utils';
import { MusicalLog, MusicalRanking } from './types';
import { getMusicalRankings } from './services/musicalService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'logs' | 'rankings'>('logs');
  const [logs, setLogs] = useState<MusicalLog[]>([]);
  const [rankings, setRankings] = useState<MusicalRanking[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoadingRankings, setIsLoadingRankings] = useState(false);
  
  // Form state
  const [newLog, setNewLog] = useState<Partial<MusicalLog>>({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    venue: '',
    rating: 5,
    review: '',
    cast: ''
  });
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedLogs = localStorage.getItem('musical_logs');
    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'rankings' && rankings.length === 0) {
      fetchRankings();
    }
  }, [activeTab]);

  const fetchRankings = async () => {
    setIsLoadingRankings(true);
    const data = await getMusicalRankings();
    setRankings(data);
    setIsLoadingRankings(false);
  };

  const saveLogs = (updatedLogs: MusicalLog[]) => {
    setLogs(updatedLogs);
    localStorage.setItem('musical_logs', JSON.stringify(updatedLogs));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLog.title || !newLog.date) return;

    const log: MusicalLog = {
      id: crypto.randomUUID(),
      title: newLog.title!,
      date: newLog.date!,
      venue: newLog.venue || '',
      rating: newLog.rating || 5,
      review: newLog.review || '',
      cast: newLog.cast || '',
      photo: previewImage || undefined
    };

    const updatedLogs = [log, ...logs];
    saveLogs(updatedLogs);
    setIsAdding(false);
    setNewLog({
      title: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      venue: '',
      rating: 5,
      review: '',
      cast: ''
    });
    setPreviewImage(null);
  };

  const deleteLog = (id: string) => {
    const updatedLogs = logs.filter(l => l.id !== id);
    saveLogs(updatedLogs);
  };

  const downloadAsHtml = (log: MusicalLog) => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${log.title} - 관극 일지</title>
    <style>
        body { font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; line-height: 1.6; color: #333; max-width: 600px; mx-auto; padding: 40px 20px; background-color: #f0f9fa; }
        .card { background: white; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05); border: 1px solid #dcf1f4; }
        .photo { width: 100%; aspect-ratio: 16/9; object-fit: cover; }
        .content { padding: 30px; }
        .title { font-size: 24px; font-weight: bold; color: #2f5260; margin: 0 0 15px 0; }
        .meta { display: flex; gap: 15px; font-size: 14px; color: #666; margin-bottom: 20px; }
        .label { font-size: 12px; font-weight: bold; color: #4393a7; text-transform: uppercase; margin-bottom: 5px; display: block; }
        .section { margin-bottom: 20px; }
        .review { white-space: pre-wrap; font-size: 15px; color: #444; }
        .rating { color: #facc15; font-size: 18px; }
    </style>
</head>
<body>
    <div class="card">
        ${log.photo ? `<img src="${log.photo}" class="photo" alt="Poster">` : ''}
        <div class="content">
            <h1 class="title">${log.title}</h1>
            <div class="meta">
                <span>📅 ${log.date}</span>
                ${log.venue ? `<span>📍 ${log.venue}</span>` : ''}
                <span class="rating">⭐ ${log.rating}.0</span>
            </div>
            ${log.cast ? `
            <div class="section">
                <span class="label">Cast</span>
                <div>${log.cast}</div>
            </div>` : ''}
            ${log.review ? `
            <div class="section">
                <span class="label">Review</span>
                <div class="review">${log.review}</div>
            </div>` : ''}
        </div>
    </div>
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${log.title}_${log.date}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-brand-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-brand-100 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-brand-700 italic">Musical Log</h1>
          <div className="flex bg-brand-100 p-1 rounded-full">
            <button 
              onClick={() => setActiveTab('logs')}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2",
                activeTab === 'logs' ? "bg-white text-brand-700 shadow-sm" : "text-brand-500 hover:text-brand-700"
              )}
            >
              <BookOpen size={16} />
              기록
            </button>
            <button 
              onClick={() => setActiveTab('rankings')}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2",
                activeTab === 'rankings' ? "bg-white text-brand-700 shadow-sm" : "text-brand-500 hover:text-brand-700"
              )}
            >
              <Trophy size={16} />
              랭킹
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {activeTab === 'logs' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">나의 관극 기록</h2>
              <button 
                onClick={() => setIsAdding(true)}
                className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-full shadow-lg transition-transform active:scale-95"
              >
                <Plus size={24} />
              </button>
            </div>

            {logs.length === 0 && !isAdding && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-brand-200">
                <div className="bg-brand-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="text-brand-300" size={32} />
                </div>
                <p className="text-slate-400">아직 기록된 공연이 없어요.<br />첫 관극을 기록해보세요!</p>
              </div>
            )}

            <div className="grid gap-6">
              <AnimatePresence mode="popLayout">
                {logs.map((log) => (
                  <motion.div 
                    key={log.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm border border-brand-100 group"
                  >
                    {log.photo && (
                      <div className="aspect-[16/9] overflow-hidden">
                        <img 
                          src={log.photo} 
                          alt={log.title} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-slate-900">{log.title}</h3>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => downloadAsHtml(log)}
                            className="text-slate-300 hover:text-brand-600 transition-colors p-1"
                            title="HTML로 저장"
                          >
                            <Download size={18} />
                          </button>
                          <button 
                            onClick={() => deleteLog(log.id)}
                            className="text-slate-300 hover:text-red-500 transition-colors p-1"
                            title="삭제"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-4">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-brand-400" />
                          {log.date}
                        </div>
                        {log.venue && (
                          <div className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-brand-400" />
                            {log.venue}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Star size={14} className="text-yellow-400 fill-yellow-400" />
                          {log.rating}.0
                        </div>
                      </div>

                      {log.cast && (
                        <div className="mb-3">
                          <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider mb-1">Cast</p>
                          <p className="text-sm text-slate-700">{log.cast}</p>
                        </div>
                      )}

                      {log.review && (
                        <div>
                          <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider mb-1">Review</p>
                          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{log.review}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">현재 인기 공연 랭킹</h2>
              <button 
                onClick={fetchRankings}
                disabled={isLoadingRankings}
                className="text-brand-600 text-sm font-medium hover:underline disabled:opacity-50"
              >
                {isLoadingRankings ? '업데이트 중...' : '새로고침'}
              </button>
            </div>

            {isLoadingRankings ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="animate-spin text-brand-500" size={40} />
                <p className="text-slate-400 text-sm">최신 랭킹을 불러오고 있어요...</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {rankings.map((item) => (
                  <motion.div 
                    key={item.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: item.rank * 0.05 }}
                    className="bg-white p-3 rounded-2xl border border-brand-100 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="relative shrink-0">
                      <div className="w-16 h-20 rounded-xl bg-brand-50 overflow-hidden border border-brand-100">
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.title} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1503095396549-807039045349?auto=format&fit=crop&q=80&w=200&h=300`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-brand-200">
                            <ImageIcon size={24} />
                          </div>
                        )}
                      </div>
                      <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                        {item.rank}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate text-sm sm:text-base">{item.title}</h3>
                      <div className="flex flex-col gap-1 mt-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <MapPin size={10} className="text-brand-400" />
                          <span className="truncate">{item.venue}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Calendar size={10} className="text-brand-400" />
                          <span className="truncate">{item.period}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-slate-300 shrink-0" />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-brand-50 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-slate-800">새 관극 기록</h2>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-brand-50 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
                {/* Photo Upload */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "aspect-[16/9] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group",
                    previewImage ? "border-transparent" : "border-brand-200 bg-brand-50 hover:bg-brand-100"
                  )}
                >
                  {previewImage ? (
                    <>
                      <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera className="text-white" size={32} />
                      </div>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="text-brand-300 mb-2" size={32} />
                      <p className="text-sm text-brand-500 font-medium">사진 추가하기</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">공연 제목</label>
                    <input 
                      required
                      type="text" 
                      placeholder="공연 이름을 입력하세요"
                      value={newLog.title}
                      onChange={e => setNewLog({...newLog, title: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">관람 날짜</label>
                      <input 
                        required
                        type="date" 
                        value={newLog.date}
                        onChange={e => setNewLog({...newLog, date: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">공연장</label>
                      <input 
                        type="text" 
                        placeholder="장소"
                        value={newLog.venue}
                        onChange={e => setNewLog({...newLog, venue: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">캐스팅</label>
                    <input 
                      type="text" 
                      placeholder="주요 출연진을 입력하세요"
                      value={newLog.cast}
                      onChange={e => setNewLog({...newLog, cast: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">평점</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setNewLog({...newLog, rating: num})}
                          className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                            newLog.rating === num ? "bg-brand-600 text-white shadow-md" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          )}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-brand-600 uppercase tracking-wider mb-1.5">후기</label>
                    <textarea 
                      rows={4}
                      placeholder="공연은 어떠셨나요?"
                      value={newLog.review}
                      onChange={e => setNewLog({...newLog, review: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-brand-400 transition-all outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="pt-4 sticky bottom-0 bg-white pb-2">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-200 transition-all active:scale-[0.98]"
                  >
                    기록 저장하기
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

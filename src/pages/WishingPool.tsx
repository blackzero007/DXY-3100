import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useWishingPoolStore from '../stores/useWishingPoolStore';
import useFortuneStore from '../stores/useFortuneStore';
import { Coins, Send, Sparkles, ArrowLeft } from 'lucide-react';

interface FloatingLantern {
  id: number;
  x: number;
  color: string;
  content: string;
  duration: number;
  delay: number;
  size: number;
}

const lanternColors = [
  '#FF6B6B',
  '#FFD93D',
  '#6BCB77',
  '#4D96FF',
  '#FF8B94',
  '#C41E3A',
  '#D4AF37',
  '#FF9F43',
];

export default function WishingPool() {
  const location = useLocation();
  const navigate = useNavigate();
  const { submitWish, isSubmitting, fetchStats, stats } = useWishingPoolStore();
  const { currentFortune } = useFortuneStore();
  
  const [wishContent, setWishContent] = useState('');
  const [coinAmount, setCoinAmount] = useState(1);
  const [selectedColor, setSelectedColor] = useState(lanternColors[0]);
  const [floatingLanterns, setFloatingLanterns] = useState<FloatingLantern[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lanternIdCounter, setLanternIdCounter] = useState(0);

  const fromFortune = location.state?.fromFortune;

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const ambientLanterns: FloatingLantern[] = [];
    for (let i = 0; i < 6; i++) {
      ambientLanterns.push({
        id: i,
        x: Math.random() * 100,
        color: lanternColors[i % lanternColors.length],
        content: '',
        duration: 15 + Math.random() * 10,
        delay: -Math.random() * 15,
        size: 40 + Math.random() * 20,
      });
    }
    setFloatingLanterns(ambientLanterns);
  }, []);

  const handleSubmit = async () => {
    if (!wishContent.trim()) return;
    if (isSubmitting) return;

    const newLantern: FloatingLantern = {
      id: lanternIdCounter + 100,
      x: 50,
      color: selectedColor,
      content: wishContent,
      duration: 8,
      delay: 0,
      size: 60,
    };
    setLanternIdCounter(prev => prev + 1);
    setFloatingLanterns(prev => [...prev, newLantern]);

    const result = await submitWish(
      wishContent,
      coinAmount,
      currentFortune?.level,
      selectedColor
    );

    if (result) {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setWishContent('');
      }, 2500);
    }

    setTimeout(() => {
      setFloatingLanterns(prev => prev.filter(l => l.id !== newLantern.id));
    }, 8000);
  };

  const handleCoinChange = (delta: number) => {
    setCoinAmount(prev => Math.max(1, Math.min(999, prev + delta)));
  };

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 via-transparent to-transparent" />
        
        {floatingLanterns.map((lantern) => (
          <div
            key={lantern.id}
            className="absolute bottom-0 animate-lantern-float"
            style={{
              left: `${lantern.x}%`,
              animationDuration: `${lantern.duration}s`,
              animationDelay: `${lantern.delay}s`,
            }}
          >
            <div
              className="relative"
              style={{ width: lantern.size, height: lantern.size * 1.3 }}
            >
              <div
                className="absolute inset-0 rounded-t-full opacity-80"
                style={{
                  backgroundColor: lantern.color,
                  clipPath: 'ellipse(50% 40% at 50% 40%)',
                  boxShadow: `0 0 20px ${lantern.color}60`,
                }}
              />
              <div
                className="absolute top-1/3 left-1/2 -translate-x-1/2 w-1 h-4 bg-gold-400/50"
              />
            </div>
          </div>
        ))}

        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full animate-twinkle"
            style={{
              top: `${Math.random() * 40}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/20 backdrop-blur-sm text-ink-700 hover:bg-white/30 dark:bg-paper-600/30 dark:text-ink-300 dark:hover:bg-paper-500/40 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl text-vermilion-600 dark:text-vermilion-400">许愿池</h1>
          <div className="w-9" />
        </div>

        {stats && (
          <div className="px-4 mb-6">
            <div className="bg-white/60 backdrop-blur-sm dark:bg-paper-600/60 rounded-2xl p-4 gold-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-display text-vermilion-600 dark:text-vermilion-400">{stats.totalWishes}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-300 font-serif">心愿总数</p>
                </div>
                <div>
                  <p className="text-2xl font-display text-gold-600 dark:text-gold-400">{stats.totalCoins}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-300 font-serif">祈福金币</p>
                </div>
                <div>
                  <p className="text-2xl font-display text-ink-600 dark:text-ink-950">{stats.totalBlessings}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-300 font-serif">祝福次数</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="px-4 mb-6">
          <div className="bg-white/80 backdrop-blur-sm dark:bg-paper-600/80 rounded-2xl p-6 gold-border shadow-paper">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold-50 dark:bg-gold-900/30 rounded-full mb-4">
                <Sparkles className="w-4 h-4 text-gold-500" />
                <span className="text-sm font-serif text-gold-700 dark:text-gold-300">
                  {fromFortune && currentFortune
                    ? `今日抽到${currentFortune.level}，许下心愿更灵验`
                    : '心诚则灵，有愿必成'}
                </span>
              </div>
              <h2 className="font-display text-xl text-ink-700 dark:text-ink-950 mb-2">写下你的心愿</h2>
              <p className="text-sm text-ink-400 dark:text-ink-400 font-serif">让孔明灯带着你的心愿飞向远方</p>
            </div>

            <div className="mb-6">
              <textarea
                value={wishContent}
                onChange={(e) => setWishContent(e.target.value.slice(0, 100))}
                placeholder="在此写下你的心愿..."
                className="
                  w-full h-32 px-4 py-3
                  bg-paper-50 border-2 border-gold-200
                  dark:bg-paper-700 dark:border-gold-700
                  rounded-xl resize-none
                  font-serif text-ink-700 dark:text-ink-950 text-base
                  placeholder:text-ink-300 dark:placeholder:text-ink-400
                  focus:outline-none focus:border-gold-400 dark:focus:border-gold-500
                  transition-colors
                "
              />
              <p className="text-right text-xs text-ink-400 dark:text-ink-400 mt-1">
                {wishContent.length}/100
              </p>
            </div>

            <div className="mb-6">
              <p className="text-sm text-ink-600 dark:text-ink-300 font-serif mb-3">选择孔明灯颜色</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {lanternColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`
                      w-10 h-10 rounded-full
                      transition-all duration-300
                      ${selectedColor === color
                        ? 'scale-125 ring-4 ring-gold-300'
                        : 'hover:scale-110'
                      }
                    `}
                    style={{
                      backgroundColor: color,
                      boxShadow: `0 4px 12px ${color}40`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mb-8">
              <p className="text-sm text-ink-600 dark:text-ink-300 font-serif mb-3">
                <Coins className="w-4 h-4 inline mr-1 text-gold-500" />
                投币祈福
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => handleCoinChange(-1)}
                  className="
                    w-10 h-10 rounded-full
                    bg-gold-100 text-gold-700
                    dark:bg-gold-900/30 dark:text-gold-300
                    flex items-center justify-center
                    hover:bg-gold-200 dark:hover:bg-gold-900/50 transition-colors
                    font-bold text-lg
                  "
                >
                  -
                </button>
                <div className="relative">
                  <span className="text-4xl font-display text-vermilion-600 dark:text-vermilion-400">
                    {coinAmount}
                  </span>
                  <span className="absolute -right-6 top-1 text-sm text-gold-600 dark:text-gold-400">枚</span>
                </div>
                <button
                  onClick={() => handleCoinChange(1)}
                  className="
                    w-10 h-10 rounded-full
                    bg-gold-100 text-gold-700
                    dark:bg-gold-900/30 dark:text-gold-300
                    flex items-center justify-center
                    hover:bg-gold-200 dark:hover:bg-gold-900/50 transition-colors
                    font-bold text-lg
                  "
                >
                  +
                </button>
              </div>
              <div className="flex justify-center gap-2 mt-3">
                {[1, 5, 10, 20].map((num) => (
                  <button
                    key={num}
                    onClick={() => setCoinAmount(num)}
                    className={`
                      px-3 py-1 rounded-full text-sm font-serif
                      transition-all duration-300
                      ${coinAmount === num
                        ? 'bg-gold-500 text-white dark:bg-gold-600'
                        : 'bg-gold-50 text-gold-700 hover:bg-gold-100 dark:bg-gold-900/30 dark:text-gold-300 dark:hover:bg-gold-900/50'}
                    `}
                  >
                    {num}枚
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!wishContent.trim() || isSubmitting}
              className={`
                w-full py-4 rounded-xl
                flex items-center justify-center gap-2
                font-serif text-lg
                transition-all duration-300
                ${!wishContent.trim() || isSubmitting
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                  : 'vermilion-gradient text-white shadow-lg hover:shadow-xl active:scale-98'
                }
              `}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                  许愿中...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  投放心愿
                </>
              )}
            </button>
          </div>
        </div>

        <div className="px-4">
          <button
            onClick={() => navigate('/wish-wall')}
            className="
              w-full py-4 rounded-xl
              bg-white/60 backdrop-blur-sm
              dark:bg-paper-600/60
              border-2 border-gold-300 dark:border-gold-600
              text-ink-600 dark:text-ink-300 font-serif
              flex items-center justify-center gap-2
              hover:bg-white/80 dark:hover:bg-paper-500/80 transition-all
            "
          >
            <Sparkles className="w-5 h-5 text-gold-500" />
            去许愿墙看看
          </button>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-paper-700 rounded-2xl p-8 mx-6 text-center animate-slide-up shadow-2xl max-w-sm w-full">
            <div className="text-6xl mb-4">🏮</div>
            <h3 className="font-display text-2xl text-vermilion-600 dark:text-vermilion-400 mb-2">心愿已送达</h3>
            <p className="text-ink-500 dark:text-ink-300 font-serif">孔明灯已带着你的心愿飞向远方</p>
            <p className="text-sm text-gold-600 dark:text-gold-400 font-serif mt-3">
              投币 <span className="font-bold">{coinAmount}</span> 枚，功德 +{coinAmount}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

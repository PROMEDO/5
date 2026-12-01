/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Eye,
  Flame,
  GitBranch,
  Home,
  LayoutGrid,
  List,
  MessageCircle,
  Moon,
  Palette,
  Plus,
  QrCode,
  Settings,
  Share2,
  ShoppingBag,
  Store,
  Sun,
  TrendingUp,
  Truck,
  UtensilsCrossed,
  Wallet,
  Wifi,
  X,
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { trByLang } from '../utils/i18n';
import { Ml7Text } from './Ml7Text';

type ScreenId = 'overview' | 'orders' | 'items' | 'appearance' | 'qr';

interface ScreenTab {
  id: ScreenId;
  label: { ar: string; ku: string; en: string };
  dockLabel: { ar: string; ku: string; en: string };
  topTitle: { ar: string; ku: string; en: string };
  caption: { ar: string; ku: string; en: string };
  icon: React.FC<{ size?: number; strokeWidth?: number }>;
}

const SCREEN_TABS: ScreenTab[] = [
  {
    id: 'overview',
    label: { ar: 'الرئيسية', ku: 'سەرەکی', en: 'Home' },
    dockLabel: { ar: 'الرئيسية', ku: 'سەرەکی', en: 'Home' },
    topTitle: { ar: 'الصفحة الرئيسية', ku: 'پەڕەی سەرەکی', en: 'Dashboard' },
    caption: {
      ar: 'الشاشة الرئيسية: الاختصارات اليومية، جاهزية المتجر وملخص المبيعات.',
      ku: 'شاشەی سەرەکی: کورتەبڕەکان، ئامادەیی فرۆشگا و پوختەی فرۆش.',
      en: 'Home overview: daily shortcuts, store readiness, and live sales.',
    },
    icon: Home,
  },
  {
    id: 'orders',
    label: { ar: 'الطلبات', ku: 'داواکارییەکان', en: 'Orders' },
    dockLabel: { ar: 'الطلبات', ku: 'داواکاری', en: 'Orders' },
    topTitle: { ar: 'الطلبات', ku: 'داواکارییەکان', en: 'Orders' },
    caption: {
      ar: 'إدارة الطلبات الواردة، تغيير حالة الطلب ومراسلة الزبون عبر واتساب.',
      ku: 'بەڕێوەبردنی داواکارییەکان و گۆڕینی دۆخ و پەیوەندی واتسئاپ.',
      en: 'Manage incoming orders, update order stages, and message customers.',
    },
    icon: ShoppingBag,
  },
  {
    id: 'items',
    label: { ar: 'العناصر', ku: 'کاڵاکان', en: 'Items' },
    dockLabel: { ar: 'العناصر', ku: 'کاڵا', en: 'Items' },
    topTitle: { ar: 'العناصر', ku: 'کاڵاکان', en: 'Menu Items' },
    caption: {
      ar: 'تنظيم الأقسام والأطباق وتعديل التوفر والأسعار بلمسة واحدة.',
      ku: 'ڕێکخستنی بەش و خواردنەکان و گۆڕینی بەردەستبوون بە یەک کلیک.',
      en: 'Organize dishes, prices, and toggle live availability in one tap.',
    },
    icon: UtensilsCrossed,
  },
  {
    id: 'appearance',
    label: { ar: 'المظهر', ku: 'ڕووکار', en: 'Appearance' },
    dockLabel: { ar: 'المظهر', ku: 'ڕووکار', en: 'Theme' },
    topTitle: { ar: 'المظهر', ku: 'ڕووکار', en: 'Appearance' },
    caption: {
      ar: 'تبديل الوضع الليلي والنهاري ونمط عرض البطاقات وألوان الهوية.',
      ku: 'گۆڕینی دۆخی ڕووناک/تاریک و شێوازی کارتەکان و ڕەنگی فرۆشگا.',
      en: 'Switch light/dark modes, card grid styles, and brand palettes live.',
    },
    icon: Palette,
  },
  {
    id: 'qr',
    label: { ar: 'QR والإحصائيات', ku: 'QR و ئامار', en: 'QR & Stats' },
    dockLabel: { ar: 'QR', ku: 'QR', en: 'QR' },
    topTitle: { ar: 'كود QR', ku: 'کۆدی QR', en: 'QR & Analytics' },
    caption: {
      ar: 'باركود الطاولات والرابط المباشر مع متابعة الزيارات الأسبوعية.',
      ku: 'کۆدی QRی مێزەکان و لینکی ڕاستەوخۆ لەگەڵ ئاماری هەفتانە.',
      en: 'Table QR code, direct menu link, and weekly scan analytics.',
    },
    icon: QrCode,
  },
];

type OrderStage = 'new' | 'preparing' | 'ready';
type OrderKind = 'delivery' | 'table' | 'pickup';

interface DemoOrder {
  id: string;
  customer: { ar: string; ku: string; en: string };
  itemsSummary: { ar: string; ku: string; en: string };
  kind: OrderKind;
  time: { ar: string; ku: string; en: string };
  total: string;
  stage: OrderStage;
}

interface DemoDish {
  id: string;
  cat: 'burgers' | 'sides' | 'drinks';
  name: { ar: string; ku: string; en: string };
  desc: { ar: string; ku: string; en: string };
  price: string;
  available: boolean;
  tone: string;
  icon: 'burger' | 'flame' | 'coffee';
}

const INITIAL_ORDERS: DemoOrder[] = [
  {
    id: '#1042',
    customer: { ar: 'أحمد كريم', ku: 'ئەحمەد کەریم', en: 'Ahmed Kareem' },
    itemsSummary: { ar: '2× سماش برغر · 1× فرايز', ku: '٢× سماش بەرگر · ١× فرایز', en: '2× Smash Burger · 1× Fries' },
    kind: 'delivery',
    time: { ar: 'منذ دقيقتين', ku: '٢ خولەک پێش', en: '2m ago' },
    total: '18,500',
    stage: 'new',
  },
  {
    id: '#1041',
    customer: { ar: 'طاولة رقم 4', ku: 'مێزی ژمارە ٤', en: 'Table 4' },
    itemsSummary: { ar: '3× تشيكن كريسبي · 2× موهيتو', ku: '٣× چیکن کریسپی · ٢× مۆهیتۆ', en: '3× Crispy · 2× Mojito' },
    kind: 'table',
    time: { ar: 'منذ 5 دقائق', ku: '٥ خولەک پێش', en: '5m ago' },
    total: '27,000',
    stage: 'preparing',
  },
  {
    id: '#1040',
    customer: { ar: 'سارة علي', ku: 'سارا عەلی', en: 'Sara Ali' },
    itemsSummary: { ar: '1× وجبة دبل · صوص خاص', ku: '١× ژەمی دەبڵ · سۆس', en: '1× Double Meal · Sauce' },
    kind: 'pickup',
    time: { ar: 'منذ 11 دقيقة', ku: '١١ خولەک پێش', en: '11m ago' },
    total: '12,000',
    stage: 'ready',
  },
];

const INITIAL_DISHES: DemoDish[] = [
  {
    id: 'burger',
    cat: 'burgers',
    name: { ar: 'دبل سماش برغر', ku: 'دەبڵ سماش بەرگر', en: 'Double Smash Burger' },
    desc: { ar: 'شريحتان لحم مع جبنة شيدر', ku: 'دوو پارچە گۆشت لەگەڵ پەنیر', en: 'Double patty & cheddar' },
    price: '9,500',
    available: true,
    tone: 'linear-gradient(135deg, #f97316, #dc2626)',
    icon: 'flame',
  },
  {
    id: 'crispy',
    cat: 'burgers',
    name: { ar: 'تشيكن كريسبي كلاسيك', ku: 'چیکن کریسپی', en: 'Crispy Chicken Burger' },
    desc: { ar: 'صدر دجاج مقرمش وصلصة خاصة', ku: 'مریشکی برژاو بە سۆسی تایبەت', en: 'Crunchy fillet & sauce' },
    price: '7,500',
    available: true,
    tone: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    icon: 'burger',
  },
  {
    id: 'fries',
    cat: 'sides',
    name: { ar: 'ترافل فرايز', ku: 'ترافڵ فرایز', en: 'Truffle Fries' },
    desc: { ar: 'بطاطا مقرمشة بجبنة البارميزان', ku: 'پەتاتەی برژاو بە پەنیر', en: 'Crispy fries & parmesan' },
    price: '4,500',
    available: true,
    tone: 'linear-gradient(135deg, #eab308, #ca8a04)',
    icon: 'burger',
  },
  {
    id: 'mojito',
    cat: 'drinks',
    name: { ar: 'موهيتو ليمون ونعناع', ku: 'مۆهیتۆ لیمۆ', en: 'Mint Lime Mojito' },
    desc: { ar: 'مشروب منعش بالثلج والنعناع', ku: 'خواردنەوەی فێنک', en: 'Fresh mint & lime' },
    price: '3,500',
    available: false,
    tone: 'linear-gradient(135deg, #10b981, #059669)',
    icon: 'coffee',
  },
];

const THEME_SWATCHES = [
  { id: 'emerald', label: { ar: 'زمردي', ku: 'زەمەردی', en: 'Emerald' }, color: '#0F766E' },
  { id: 'cobalt', label: { ar: 'أزرق', ku: 'شین', en: 'Cobalt' }, color: '#2563EB' },
  { id: 'amber', label: { ar: 'عنبر', ku: 'عەمبەر', en: 'Amber' }, color: '#D97706' },
  { id: 'burgundy', label: { ar: 'برغندي', ku: 'بۆرگەندی', en: 'Burgundy' }, color: '#881337' },
];

const QR_MATRIX: number[] = [
  1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1,
  1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1,
  1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
  1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1,
  1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1,
  0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1,
  0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0,
  1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1,
  1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1,
  1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0,
  1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1,
  1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1,
];

interface ExploreShowcaseProps {
  lang: SupportedLanguage;
  homeTheme: 'light' | 'dark';
}

export const ExploreShowcase: React.FC<ExploreShowcaseProps> = React.memo(({ lang, homeTheme }) => {
  const isRtl = lang === 'ar' || lang === 'ku';
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isStagePaused, setIsStagePaused] = useState(false);
  const [interactionSeq, setInteractionSeq] = useState(0);
  const spinCountRef = useRef(0);
  const isSpinningRef = useRef(false);

  // Authentic internal dashboard state inside the phone
  const [phoneDrawerOpen, setPhoneDrawerOpen] = useState(false);
  const [viewOnlyMode, setViewOnlyMode] = useState(false);
  const [homeRange, setHomeRange] = useState<'today' | '7d'>('7d');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStage>('all');
  const [orders, setOrders] = useState<DemoOrder[]>(INITIAL_ORDERS);
  const [itemCatFilter, setItemCatFilter] = useState<'all' | 'burgers' | 'sides' | 'drinks'>('all');
  const [dishes, setDishes] = useState<DemoDish[]>(INITIAL_DISHES);
  const [previewDarkMode, setPreviewDarkMode] = useState(homeTheme === 'dark');
  const [previewSwatchIdx, setPreviewSwatchIdx] = useState(0);
  const [previewLayout, setPreviewLayout] = useState<'grid' | 'list'>('grid');
  const [qrCopied, setQrCopied] = useState(false);

  // 3D pointer tilt & drag-to-spin physics
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const dragStartRot = useRef<number>(0);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const dragSpinY = useMotionValue(0);

  const smoothTiltX = useSpring(tiltX, { stiffness: 180, damping: 24, mass: 0.7 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 180, damping: 24, mass: 0.7 });
  const smoothDragY = useSpring(dragSpinY, { stiffness: 140, damping: 20, mass: 0.85 });

  const combinedRotateY = useTransform([smoothTiltY, smoothDragY], ([ty, dy]: number[]) => ty + dy);

  const tr = useCallback(
    (ar: string, ku: string, en: string) => trByLang(lang, ar, ku, en),
    [lang]
  );

  useEffect(() => {
    setPreviewDarkMode(homeTheme === 'dark');
  }, [homeTheme]);

  const activeTab = SCREEN_TABS[activeIndex];
  const isDarkSection = homeTheme === 'dark';

  const selectScreen = useCallback(
    (nextIdx: number) => {
      const wrapped = (nextIdx + SCREEN_TABS.length) % SCREEN_TABS.length;
      setPhoneDrawerOpen(false);
      if (wrapped === activeIndex) return;
      setDirection(wrapped > activeIndex ? 1 : -1);
      setActiveIndex(wrapped);
    },
    [activeIndex]
  );

  const noteInteraction = useCallback(() => {
    setInteractionSeq((n) => n + 1);
  }, []);

  useEffect(() => {
    if (phoneDrawerOpen || isStagePaused) return;
    const timeouts: number[] = [];

    const timer = window.setInterval(
      () => {
        if (prefersReducedMotion) {
          setDirection(1);
          setActiveIndex((prev) => (prev + 1) % SCREEN_TABS.length);
          return;
        }
        const nextSpin = spinCountRef.current + 1;
        spinCountRef.current = nextSpin;
        isSpinningRef.current = true;
        dragSpinY.set(nextSpin * 360);

        timeouts.push(
          window.setTimeout(() => {
            setDirection(1);
            setActiveIndex((prev) => (prev + 1) % SCREEN_TABS.length);
          }, 340)
        );
        timeouts.push(
          window.setTimeout(() => {
            isSpinningRef.current = false;
          }, 840)
        );
      },
      prefersReducedMotion ? 5000 : 4400
    );

    return () => {
      window.clearInterval(timer);
      timeouts.forEach((id) => window.clearTimeout(id));
      isSpinningRef.current = false;
    };
  }, [prefersReducedMotion, phoneDrawerOpen, isStagePaused, interactionSeq, dragSpinY]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || dragStartX.current !== null || isSpinningRef.current) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 16);
    tiltX.set(-ny * 10);
  };

  const handleStageMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    setIsStagePaused(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    setIsStagePaused(true);
    dragStartX.current = e.clientX;
    dragStartRot.current = dragSpinY.get();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || prefersReducedMotion) return;
    const dx = e.clientX - dragStartX.current;
    dragSpinY.set(dragStartRot.current + dx * 0.85);
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    dragStartX.current = null;
    const current = dragSpinY.get();
    const snappedTurns = Math.round(current / 360);
    spinCountRef.current = snappedTurns;
    dragSpinY.set(snappedTurns * 360);
    setIsStagePaused(false);
    noteInteraction();
  };

  const cycleOrderStage = (orderId: string) => {
    noteInteraction();
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextStage: OrderStage =
          o.stage === 'new' ? 'preparing' : o.stage === 'preparing' ? 'ready' : 'new';
        return { ...o, stage: nextStage };
      })
    );
  };

  const toggleDishAvailable = (dishId: string) => {
    noteInteraction();
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, available: !d.available } : d))
    );
  };

  const handleCopyQrLink = () => {
    noteInteraction();
    setQrCopied(true);
    window.setTimeout(() => setQrCopied(false), 1800);
  };

  const stageLabel = (stage: OrderStage) => {
    if (stage === 'new') return tr('طلب جديد', 'نوێ', 'New');
    if (stage === 'preparing') return tr('قيد التحضير', 'ئامادەکردن', 'Preparing');
    return tr('جاهز للتسليم', 'ئامادەیە', 'Ready');
  };

  const stageColor = (stage: OrderStage) => {
    if (stage === 'new') return '#059669';
    if (stage === 'preparing') return '#D97706';
    return '#2563EB';
  };

  const kindMeta = (kind: OrderKind) => {
    if (kind === 'delivery') return { label: tr('توصيل', 'گەیاندن', 'Delivery'), Icon: Truck };
    if (kind === 'table') return { label: tr('طاولة', 'مێز', 'Table'), Icon: UtensilsCrossed };
    return { label: tr('استلام', 'وەرگرتن', 'Pickup'), Icon: ShoppingBag };
  };

  const newOrdersCount = orders.filter((o) => o.stage === 'new').length;
  const visibleOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.stage === orderFilter);
  const visibleDishes =
    itemCatFilter === 'all' ? dishes : dishes.filter((d) => d.cat === itemCatFilter);

  const activeSwatch = THEME_SWATCHES[previewSwatchIdx];
  const currencyLabel = tr('د.ع', 'د.ع', 'IQD');

  const screenVariants = useMemo(
    () => ({
      enter: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, x: (isRtl ? -1 : 1) * dir * 24, scale: 0.985 },
      center: { opacity: 1, x: 0, scale: 1 },
      exit: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, x: (isRtl ? 1 : -1) * dir * 24, scale: 0.985 },
    }),
    [isRtl, prefersReducedMotion]
  );

  // Polished Inner Dashboard Surface Tokens
  const shellBg = isDarkSection ? '#0D1318' : '#F3F6FA';
  const shellCardBg = isDarkSection ? '#151D25' : '#FFFFFF';
  const shellSoftBg = isDarkSection ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)';
  const shellBorder = isDarkSection ? 'rgba(255,255,255,0.085)' : 'rgba(15,23,42,0.075)';
  const shellCardShadow = isDarkSection
    ? '0 2px 8px rgba(0,0,0,0.22)'
    : '0 2px 8px rgba(15,23,42,0.04)';
  const shellInk = isDarkSection ? '#F8FAFC' : '#0F172A';
  const shellMuted = isDarkSection ? '#94A3B8' : '#64748B';
  const shellBrand = '#0F766E';
  const shellBrandInk = isDarkSection ? '#34D399' : '#0F766E';

  const renderDishIcon = (icon: DemoDish['icon']) => {
    if (icon === 'flame') return <Flame size={15} color="#FFFFFF" />;
    if (icon === 'coffee') return <Coffee size={15} color="#FFFFFF" />;
    return <UtensilsCrossed size={15} color="#FFFFFF" />;
  };

  const renderDashboardScreen = () => {
    if (activeTab.id === 'overview') {
      const salesValue = homeRange === 'today' ? '148,000' : '642,500';
      const ordersValue = homeRange === 'today' ? '14' : '86';
      const homeBars = homeRange === 'today' ? [30, 52, 74, 60, 88, 96] : [45, 68, 55, 82, 74, 100];

      return (
        <div className="mp-ex3d-dash-page">
          {/* Store Welcome Card */}
          <div
            className="mp-ex3d-welcome-card"
            style={{
              background: shellCardBg,
              borderColor: shellBorder,
              boxShadow: shellCardShadow,
            }}
          >
            <div className="mp-ex3d-welcome-top">
              <div className="mp-ex3d-dash-store-logo" style={{ borderColor: shellBrandInk }}>
                <Flame size={18} color="#FFFFFF" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="mp-ex3d-dash-store-name" style={{ color: shellInk }}>
                  {tr('كاب برغر', 'کاپ بەرگر', 'Cap Burger')}
                </div>
                <div className="mp-ex3d-dash-plan" style={{ color: shellMuted }}>
                  {tr('الباقة:', 'پاکێج:', 'Plan:')}{' '}
                  <strong style={{ color: shellBrandInk }}>
                    {tr('الاحترافية', 'پڕۆفیشناڵ', 'Pro')}
                  </strong>
                  {' · '}
                  <span>{tr('نشط الآن', 'چالاکە', 'Active')}</span>
                </div>
              </div>
            </div>

            <div className="mp-ex3d-readiness-wrap">
              <div className="mp-ex3d-readiness-row" style={{ color: shellMuted }}>
                <span>{tr('جاهزية المتجر', 'ئامادەیی فرۆشگا', 'Store Readiness')}</span>
                <strong className="tabular-nums" style={{ color: shellBrandInk }}>
                  96%
                </strong>
              </div>
              <div className="mp-ex3d-readiness-track" style={{ background: shellSoftBg }}>
                <div className="mp-ex3d-readiness-fill" style={{ background: shellBrandInk }} />
              </div>
            </div>
          </div>

          {/* 2-Column Daily Shortcuts */}
          <div className="mp-ex3d-dash-sec-head" style={{ color: shellInk }}>
            {tr('اختصارات يومية', 'کورتەبڕی ڕۆژانە', 'Daily Shortcuts')}
          </div>
          <div className="mp-ex3d-shortcuts-grid">
            <button
              type="button"
              onClick={() => {
                noteInteraction();
                selectScreen(1);
              }}
              className="mp-ex3d-shortcut-tile"
              style={{
                background: shellCardBg,
                borderColor: shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <span
                className="mp-ex3d-tile-ico"
                style={{ background: 'rgba(15,118,110,0.12)', color: shellBrandInk }}
              >
                <ShoppingBag size={14} />
              </span>
              <span className="mp-ex3d-tile-body">
                <span className="mp-ex3d-tile-lbl" style={{ color: shellInk }}>
                  {tr('الطلبات', 'داواکاری', 'Orders')}
                </span>
                {newOrdersCount > 0 && (
                  <span
                    className="mp-ex3d-tile-count tabular-nums"
                    style={{ background: shellBrand }}
                  >
                    {newOrdersCount}
                  </span>
                )}
              </span>
              <ArrowUpRight size={12} style={{ color: shellMuted, flexShrink: 0 }} />
            </button>

            <button
              type="button"
              onClick={() => {
                noteInteraction();
                selectScreen(2);
              }}
              className="mp-ex3d-shortcut-tile"
              style={{
                background: shellCardBg,
                borderColor: shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <span
                className="mp-ex3d-tile-ico"
                style={{ background: 'rgba(14,165,233,0.12)', color: '#0EA5E9' }}
              >
                <UtensilsCrossed size={14} />
              </span>
              <span className="mp-ex3d-tile-body">
                <span className="mp-ex3d-tile-lbl" style={{ color: shellInk }}>
                  {tr('العناصر', 'کاڵاکان', 'Items')}
                </span>
              </span>
              <ArrowUpRight size={12} style={{ color: shellMuted, flexShrink: 0 }} />
            </button>

            <button
              type="button"
              onClick={() => {
                noteInteraction();
                selectScreen(3);
              }}
              className="mp-ex3d-shortcut-tile"
              style={{
                background: shellCardBg,
                borderColor: shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <span
                className="mp-ex3d-tile-ico"
                style={{ background: 'rgba(139,92,246,0.12)', color: '#8B5CF6' }}
              >
                <Palette size={14} />
              </span>
              <span className="mp-ex3d-tile-body">
                <span className="mp-ex3d-tile-lbl" style={{ color: shellInk }}>
                  {tr('المظهر', 'ڕووکار', 'Theme')}
                </span>
              </span>
              <ArrowUpRight size={12} style={{ color: shellMuted, flexShrink: 0 }} />
            </button>

            <button
              type="button"
              onClick={() => {
                noteInteraction();
                setViewOnlyMode((v) => !v);
              }}
              className="mp-ex3d-shortcut-tile"
              style={{
                background: viewOnlyMode ? 'rgba(245,158,11,0.12)' : shellCardBg,
                borderColor: viewOnlyMode ? 'rgba(245,158,11,0.4)' : shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <span
                className="mp-ex3d-tile-ico"
                style={{
                  background: viewOnlyMode ? 'rgba(245,158,11,0.18)' : 'rgba(245,158,11,0.12)',
                  color: '#D97706',
                }}
              >
                <Eye size={14} />
              </span>
              <span className="mp-ex3d-tile-body">
                <span className="mp-ex3d-tile-lbl" style={{ color: shellInk }}>
                  {tr('وضع العرض', 'تەنها پیشاندان', 'View Only')}
                </span>
              </span>
              <span
                className="mp-ex3d-mini-switch"
                style={{
                  background: viewOnlyMode
                    ? '#D97706'
                    : isDarkSection
                    ? 'rgba(255,255,255,0.18)'
                    : 'rgba(15,23,42,0.16)',
                }}
              >
                <span
                  style={{
                    transform: viewOnlyMode
                      ? `translateX(${isRtl ? '-10px' : '10px'})`
                      : 'translateX(0)',
                  }}
                />
              </span>
            </button>
          </div>

          {/* Analytics Summary + Mini Live Chart */}
          <div className="mp-ex3d-analytics-head">
            <span className="mp-ex3d-dash-sec-head" style={{ color: shellInk, margin: 0 }}>
              {tr('إحصائيات المبيعات', 'ئاماری فرۆش', 'Sales Overview')}
            </span>
            <div
              className="mp-ex3d-range-pills"
              style={{ background: shellSoftBg, borderColor: shellBorder }}
            >
              <button
                type="button"
                onClick={() => {
                  noteInteraction();
                  setHomeRange('today');
                }}
                style={{
                  background: homeRange === 'today' ? shellBrand : 'transparent',
                  color: homeRange === 'today' ? '#FFFFFF' : shellMuted,
                }}
              >
                {tr('اليوم', 'ئەمڕۆ', 'Today')}
              </button>
              <button
                type="button"
                onClick={() => {
                  noteInteraction();
                  setHomeRange('7d');
                }}
                style={{
                  background: homeRange === '7d' ? shellBrand : 'transparent',
                  color: homeRange === '7d' ? '#FFFFFF' : shellMuted,
                }}
              >
                {tr('7 أيام', '٧ ڕۆژ', '7 Days')}
              </button>
            </div>
          </div>

          <div className="mp-ex3d-kpi-grid">
            <div
              className="mp-ex3d-dash-kpi"
              style={{
                background: shellCardBg,
                borderColor: shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <div className="mp-ex3d-dash-kpi-top">
                <span
                  className="mp-ex3d-kpi-badge"
                  style={{ background: 'rgba(16,185,129,0.14)', color: '#10B981' }}
                >
                  <Wallet size={12} />
                </span>
                <span className="mp-ex3d-kpi-delta tabular-nums">
                  <TrendingUp size={10} /> +18%
                </span>
              </div>
              <div className="mp-ex3d-dash-kpi-val tabular-nums" style={{ color: shellInk }}>
                {salesValue} <small style={{ color: shellMuted }}>{currencyLabel}</small>
              </div>
              <div className="mp-ex3d-dash-kpi-lbl" style={{ color: shellMuted }}>
                {tr('إجمالي المبيعات', 'کۆی فرۆش', 'Total Sales')}
              </div>
            </div>

            <div
              className="mp-ex3d-dash-kpi"
              style={{
                background: shellCardBg,
                borderColor: shellBorder,
                boxShadow: shellCardShadow,
              }}
            >
              <div className="mp-ex3d-dash-kpi-top">
                <span
                  className="mp-ex3d-kpi-badge"
                  style={{ background: 'rgba(14,165,233,0.14)', color: '#0EA5E9' }}
                >
                  <ShoppingBag size={12} />
                </span>
                <span className="mp-ex3d-kpi-delta tabular-nums">
                  <TrendingUp size={10} /> +12%
                </span>
              </div>
              <div className="mp-ex3d-dash-kpi-val tabular-nums" style={{ color: shellInk }}>
                {ordersValue}
              </div>
              <div className="mp-ex3d-dash-kpi-lbl" style={{ color: shellMuted }}>
                {tr('طلبات نشطة ومكتملة', 'داواکارییەکان', 'Active & Done')}
              </div>
            </div>
          </div>

          {/* Mini Activity Strip */}
          <div
            className="mp-ex3d-home-spark-card"
            style={{
              background: shellCardBg,
              borderColor: shellBorder,
              boxShadow: shellCardShadow,
            }}
          >
            <div className="mp-ex3d-home-spark-meta">
              <div className="mp-ex3d-home-spark-lbl" style={{ color: shellMuted }}>
                {tr('متوسط قيمة الطلب', 'تێکڕای داواکاری', 'Avg. Order Value')}
              </div>
              <div className="mp-ex3d-home-spark-val tabular-nums" style={{ color: shellInk }}>
                19,200 <small style={{ color: shellMuted }}>{currencyLabel}</small>
              </div>
            </div>
            <div className="mp-ex3d-home-spark-bars" aria-hidden="true">
              {homeBars.map((h, idx) => (
                <span
                  key={idx}
                  style={{
                    height: `${h}%`,
                    background: idx === homeBars.length - 1 ? shellBrandInk : shellSoftBg,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab.id === 'orders') {
      return (
        <div className="mp-ex3d-dash-page">
          <div className="mp-ex3d-filter-strip">
            {(
              [
                { id: 'all', label: tr(`الكل (${orders.length})`, `هەموو (${orders.length})`, `All (${orders.length})`) },
                { id: 'new', label: tr('جديد', 'نوێ', 'New') },
                { id: 'preparing', label: tr('تحضير', 'ئامادەکردن', 'Prep') },
                { id: 'ready', label: tr('جاهز', 'ئامادە', 'Ready') },
              ] as const
            ).map((f) => {
              const active = orderFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    noteInteraction();
                    setOrderFilter(f.id);
                  }}
                  style={{
                    background: active ? shellBrand : shellCardBg,
                    borderColor: active ? shellBrand : shellBorder,
                    color: active ? '#FFFFFF' : shellMuted,
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="mp-ex3d-dash-list">
            {visibleOrders.map((order) => {
              const sColor = stageColor(order.stage);
              const km = kindMeta(order.kind);
              const TypeIcon = km.Icon;
              return (
                <div
                  key={order.id}
                  className="mp-ex3d-real-order"
                  style={{
                    background: shellCardBg,
                    borderColor: shellBorder,
                    boxShadow: shellCardShadow,
                  }}
                >
                  <div className="mp-ex3d-real-order-top">
                    <div className="mp-ex3d-real-order-meta">
                      <span
                        className="mp-ex3d-real-order-num tabular-nums"
                        style={{ color: shellInk }}
                      >
                        {order.id}
                      </span>
                      <span
                        className="mp-ex3d-type-chip"
                        style={{ background: shellSoftBg, color: shellInk }}
                      >
                        <TypeIcon size={10} style={{ color: shellBrandInk }} />
                        <span>{km.label}</span>
                      </span>
                    </div>
                    <span
                      className="mp-ex3d-real-order-price tabular-nums"
                      style={{ color: shellInk }}
                    >
                      {order.total} {currencyLabel}
                    </span>
                  </div>

                  <div className="mp-ex3d-real-order-customer">
                    <div>
                      <strong style={{ color: shellInk }}>{order.customer[lang]}</strong>
                      <div className="mp-ex3d-order-items-txt" style={{ color: shellMuted }}>
                        {order.itemsSummary[lang]}
                      </div>
                    </div>
                    <span style={{ color: shellMuted, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
                      {order.time[lang]}
                    </span>
                  </div>

                  <div className="mp-ex3d-real-order-actions">
                    <button
                      type="button"
                      onClick={() => cycleOrderStage(order.id)}
                      className="mp-ex3d-status-pill-btn"
                      style={{
                        background: `${sColor}1C`,
                        color: sColor,
                        borderColor: `${sColor}44`,
                      }}
                    >
                      {stageLabel(order.stage)}
                    </button>

                    <span className="mp-ex3d-order-ico-wa" title="WhatsApp">
                      <MessageCircle size={12} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeTab.id === 'items') {
      return (
        <div className="mp-ex3d-dash-page">
          <div className="mp-ex3d-items-topbar">
            <div className="mp-ex3d-filter-strip" style={{ flex: 1 }}>
              {(
                [
                  { id: 'all', label: tr('الكل', 'هەموو', 'All') },
                  { id: 'burgers', label: tr('برغر', 'بەرگر', 'Burgers') },
                  { id: 'sides', label: tr('مقبلات', 'پێشەکی', 'Sides') },
                  { id: 'drinks', label: tr('مشروبات', 'خواردنەوە', 'Drinks') },
                ] as const
              ).map((c) => {
                const active = itemCatFilter === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      noteInteraction();
                      setItemCatFilter(c.id);
                    }}
                    style={{
                      background: active ? shellBrand : shellCardBg,
                      borderColor: active ? shellBrand : shellBorder,
                      color: active ? '#FFFFFF' : shellMuted,
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <span className="mp-ex3d-add-mini" style={{ background: shellBrand }}>
              <Plus size={13} />
            </span>
          </div>

          <div className="mp-ex3d-dash-list">
            {visibleDishes.map((dish) => (
              <div
                key={dish.id}
                className="mp-ex3d-real-item"
                style={{
                  background: shellCardBg,
                  borderColor: shellBorder,
                  boxShadow: shellCardShadow,
                  opacity: dish.available ? 1 : 0.62,
                }}
              >
                <div className="mp-ex3d-item-thumb" style={{ background: dish.tone }}>
                  {renderDishIcon(dish.icon)}
                </div>

                <div className="mp-ex3d-item-body">
                  <strong style={{ color: shellInk }}>{dish.name[lang]}</strong>
                  <small style={{ color: shellMuted }}>{dish.desc[lang]}</small>
                  <span className="tabular-nums" style={{ color: shellBrandInk }}>
                    {dish.price} {currencyLabel}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={dish.available}
                  aria-label={dish.name[lang]}
                  onClick={() => toggleDishAvailable(dish.id)}
                  className="mp-ex3d-toggle"
                  style={{
                    background: dish.available
                      ? '#059669'
                      : isDarkSection
                      ? 'rgba(255,255,255,0.16)'
                      : 'rgba(15,23,42,0.16)',
                  }}
                >
                  <motion.span
                    className="mp-ex3d-toggle-thumb"
                    animate={{
                      x: dish.available ? (isRtl ? -14 : 14) : 0,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 32 }
                    }
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab.id === 'appearance') {
      const previewBg = previewDarkMode ? '#0F1419' : '#FFFFFF';
      const previewCard = previewDarkMode ? '#18212A' : '#F8FAFC';
      const previewInk = previewDarkMode ? '#F8FAFC' : '#0F172A';

      return (
        <div className="mp-ex3d-dash-page">
          <div className="mp-ex3d-appear-controls">
            <div
              className="mp-ex3d-mode-switch"
              style={{ background: shellCardBg, borderColor: shellBorder }}
            >
              <button
                type="button"
                onClick={() => {
                  noteInteraction();
                  setPreviewDarkMode(false);
                }}
                style={{
                  background: !previewDarkMode ? shellBrand : 'transparent',
                  color: !previewDarkMode ? '#FFFFFF' : shellMuted,
                }}
              >
                <Sun size={11} />
                <span>{tr('فاتح', 'ڕووناک', 'Light')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  noteInteraction();
                  setPreviewDarkMode(true);
                }}
                style={{
                  background: previewDarkMode ? shellBrand : 'transparent',
                  color: previewDarkMode ? '#FFFFFF' : shellMuted,
                }}
              >
                <Moon size={11} />
                <span>{tr('داكن', 'تاریک', 'Dark')}</span>
              </button>
            </div>

            <div
              className="mp-ex3d-layout-switch"
              style={{ background: shellCardBg, borderColor: shellBorder }}
            >
              <button
                type="button"
                aria-label={tr('عرض شبكة', 'تۆڕ', 'Grid')}
                onClick={() => {
                  noteInteraction();
                  setPreviewLayout('grid');
                }}
                style={{
                  background: previewLayout === 'grid' ? shellBrand : 'transparent',
                  color: previewLayout === 'grid' ? '#FFFFFF' : shellMuted,
                }}
              >
                <LayoutGrid size={12} />
              </button>
              <button
                type="button"
                aria-label={tr('عرض قائمة', 'لیست', 'List')}
                onClick={() => {
                  noteInteraction();
                  setPreviewLayout('list');
                }}
                style={{
                  background: previewLayout === 'list' ? shellBrand : 'transparent',
                  color: previewLayout === 'list' ? '#FFFFFF' : shellMuted,
                }}
              >
                <List size={12} />
              </button>
            </div>
          </div>

          <div className="mp-ex3d-swatches">
            {THEME_SWATCHES.map((sw, i) => {
              const selected = i === previewSwatchIdx;
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => {
                    noteInteraction();
                    setPreviewSwatchIdx(i);
                  }}
                  className="mp-ex3d-swatch-btn"
                  style={{
                    borderColor: selected ? sw.color : shellBorder,
                    background: shellCardBg,
                    color: shellInk,
                    boxShadow: shellCardShadow,
                  }}
                >
                  <span className="mp-ex3d-swatch-dot" style={{ background: sw.color }} />
                  <span>{sw.label[lang]}</span>
                </button>
              );
            })}
          </div>

          <div
            className="mp-ex3d-estore-frame"
            style={{
              background: previewBg,
              borderColor: previewDarkMode ? 'rgba(255,255,255,0.1)' : shellBorder,
              boxShadow: shellCardShadow,
            }}
          >
            <div className="mp-ex3d-estore-cover" style={{ background: activeSwatch.color }}>
              <div className="mp-ex3d-estore-brand">
                <span className="mp-ex3d-estore-avatar">
                  <Flame size={14} color={activeSwatch.color} />
                </span>
                <div>
                  <strong>{tr('كاب برغر', 'کاپ بەرگر', 'Cap Burger')}</strong>
                  <small>{tr('مفتوح · توصيل 25 د', 'کراوەیە · ٢٥ خولەک', 'Open · 25m delivery')}</small>
                </div>
              </div>
            </div>

            <div
              className={`mp-ex3d-theme-items ${
                previewLayout === 'grid' ? 'is-grid' : 'is-list'
              }`}
            >
              {[
                { n: tr('سماش برغر', 'سماش بەرگر', 'Smash Burger'), p: '9,500' },
                { n: tr('ترافل فرايز', 'ترافڵ فرایز', 'Truffle Fries'), p: '4,500' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="mp-ex3d-theme-item"
                  style={{
                    background: previewCard,
                    borderColor: previewDarkMode
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(15,23,42,0.07)',
                  }}
                >
                  <span className="mp-ex3d-theme-item-name" style={{ color: previewInk }}>
                    {item.n}
                  </span>
                  <div className="mp-ex3d-theme-item-row">
                    <span
                      className="mp-ex3d-theme-item-price tabular-nums"
                      style={{ color: activeSwatch.color }}
                    >
                      {item.p} {currencyLabel}
                    </span>
                    <span className="mp-ex3d-theme-add" style={{ background: activeSwatch.color }}>
                      +
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // QR & Stats
    const bars = [
      { d: tr('س', 'ش', 'S'), v: 44 },
      { d: tr('ح', '١', 'S'), v: 62 },
      { d: tr('ن', '٢', 'M'), v: 52 },
      { d: tr('ث', '٣', 'T'), v: 80 },
      { d: tr('ر', '٤', 'W'), v: 68 },
      { d: tr('خ', '٥', 'T'), v: 92 },
      { d: tr('ج', 'هـ', 'F'), v: 100 },
    ];
    return (
      <div className="mp-ex3d-dash-page">
        <div
          className="mp-ex3d-chart-card"
          style={{
            background: shellCardBg,
            borderColor: shellBorder,
            boxShadow: shellCardShadow,
          }}
        >
          <div className="mp-ex3d-chart-top">
            <div>
              <strong style={{ color: shellInk }}>
                {tr('زيارات المنيو (1,480)', 'سەردانی مینیۆ (١,٤٨٠)', 'Menu Visits (1,480)')}
              </strong>
              <span style={{ color: shellMuted }}>
                {tr('آخر 7 أيام', '٧ ڕۆژی ڕابردوو', 'Last 7 days')}
              </span>
            </div>
            <span className="mp-ex3d-kpi-delta tabular-nums">
              <TrendingUp size={10} /> +38%
            </span>
          </div>
          <div className="mp-ex3d-chart-bars">
            {bars.map((b, i) => (
              <div key={i} className="mp-ex3d-chart-col">
                <div className="mp-ex3d-chart-bar-wrap">
                  <motion.span
                    className="mp-ex3d-chart-bar"
                    initial={prefersReducedMotion ? false : { scaleY: 0.15, opacity: 0.4 }}
                    animate={{ scaleY: 1, opacity: i === bars.length - 1 ? 1 : 0.6 }}
                    transition={{
                      duration: 0.45,
                      delay: prefersReducedMotion ? 0 : i * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      height: `${b.v}%`,
                      transformOrigin: 'bottom',
                      background: i === bars.length - 1 ? shellBrandInk : shellMuted,
                    }}
                  />
                </div>
                <span className="mp-ex3d-chart-day" style={{ color: shellMuted }}>
                  {b.d}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="mp-ex3d-qr-card"
          style={{
            background: shellCardBg,
            borderColor: shellBorder,
            boxShadow: shellCardShadow,
          }}
        >
          <div className="mp-ex3d-qr-grid" aria-hidden="true">
            {QR_MATRIX.map((cell, idx) => (
              <span
                key={idx}
                style={{
                  background: cell ? '#0F172A' : 'transparent',
                }}
              />
            ))}
          </div>
          <div className="mp-ex3d-qr-meta">
            <strong style={{ color: shellInk }}>menuplus.io/cap-burger</strong>
            <button
              type="button"
              onClick={handleCopyQrLink}
              className="mp-ex3d-copy-btn"
              style={{
                background: qrCopied ? '#059669' : shellBrand,
                color: '#FFFFFF',
              }}
            >
              {qrCopied ? <Check size={12} /> : <Copy size={12} />}
              <span>
                {qrCopied
                  ? tr('تم النسخ بنجاح', 'کۆپی کرا', 'Copied!')
                  : tr('نسخ رابط المنيو', 'کۆپیکردنی لینک', 'Copy Menu Link')}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      className="s mp-ex3d-section"
      id="explore"
      aria-labelledby="explore-section-heading"
    >
      <div className="w">
        {/* Ultra-Simple Editorial Header */}
        <div className="mp-ex3d-head">
          <h2 id="explore-section-heading" className="mp-ex3d-title">
            <Ml7Text
              text={tr(
                'استكشف لوحة التحكم',
                'پەڕەی کۆنترۆڵ ببینە',
                'Explore the Dashboard'
              )}
              mode="inView"
              delay={0.05}
              stagger={0.08}
              isRtl={isRtl}
            />
          </h2>
          <p className="mp-ex3d-sub">
            {tr(
              'جرّب لوحة تحكم متجرك مباشرة من شاشة الهاتف ودوّر العرض 360°.',
              'پەڕەی کۆنترۆڵی فرۆشگاکەت لەناو مۆبایلەکە تاقیبکەرەوە و ٣٦٠° بیسووڕێنە.',
              'Interact directly with the real dashboard screens inside a 360° device.'
            )}
          </p>
        </div>

        {/* 3D Interactive Minimal Black Smartphone Stage */}
        <div
          ref={stageRef}
          className="mp-ex3d-stage"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setIsStagePaused(true);
          }}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Subtle Ambient Glow */}
          <div className="mp-ex3d-aura" aria-hidden="true" />

          {/* Floating + 3D Rotating Minimal Matte Black Phone */}
          <motion.div
            className="mp-ex3d-float"
            animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <motion.div
              className="mp-ex3d-phone"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotateX: smoothTiltX,
                      rotateY: combinedRotateY,
                      transformStyle: 'preserve-3d',
                    }
              }
            >
              {/* Minimal Flush Side Buttons */}
              <span className="mp-ex3d-btn-power" aria-hidden="true" />
              <span className="mp-ex3d-btn-vol1" aria-hidden="true" />
              <span className="mp-ex3d-btn-vol2" aria-hidden="true" />

              {/* FRONT FACE: Minimal Matte Black Phone */}
              <div className="mp-ex3d-face mp-ex3d-front">
                <div
                  className="mp-ex3d-screen"
                  style={{
                    backgroundColor: shellBg,
                  }}
                >
                  {/* Clean Status Bar & Minimal Dynamic Cutout */}
                  <div className="mp-ex3d-statusbar" style={{ color: shellInk }}>
                    <span className="tabular-nums mp-ex3d-time">9:41</span>
                    <div className="mp-ex3d-island" aria-hidden="true">
                      <span className="mp-ex3d-island-lens" />
                    </div>
                    <div className="mp-ex3d-status-icons" aria-hidden="true">
                      <Wifi size={11} />
                      <span className="mp-ex3d-battery">
                        <span style={{ background: shellInk }} />
                      </span>
                    </div>
                  </div>

                  {/* Authentic Menu Plus Dashboard Topbar */}
                  <div
                    className="mp-ex3d-dash-topbar"
                    dir={isRtl ? 'rtl' : 'ltr'}
                    style={{
                      background: isDarkSection
                        ? 'rgba(13, 19, 24, 0.86)'
                        : 'rgba(255, 255, 255, 0.88)',
                      borderBottomColor: shellBorder,
                    }}
                  >
                    <div className="mp-ex3d-topbar-start">
                      <button
                        type="button"
                        onClick={() => {
                          noteInteraction();
                          setPhoneDrawerOpen((o) => !o);
                        }}
                        aria-label={tr('قائمة لوحة التحكم', 'لیستی کۆنترۆڵ', 'Dashboard menu')}
                        className="mp-ex3d-hamburger"
                        style={{
                          background: shellCardBg,
                          borderColor: shellBorder,
                          color: shellInk,
                        }}
                      >
                        <span />
                        <span />
                        <span />
                      </button>
                      <span className="mp-ex3d-topbar-title" style={{ color: shellInk }}>
                        {activeTab.topTitle[lang]}
                      </span>
                    </div>

                    <div className="mp-ex3d-topbar-end">
                      <button
                        type="button"
                        onClick={() => {
                          noteInteraction();
                          selectScreen(4);
                        }}
                        aria-label={tr('مشاركة المنيو', 'هاوبەشکردنی مینیۆ', 'Share menu')}
                        className="mp-ex3d-topbar-ico"
                        style={{
                          background: shellCardBg,
                          borderColor: shellBorder,
                          color: shellInk,
                        }}
                      >
                        <Share2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          noteInteraction();
                          selectScreen(3);
                        }}
                        className="mp-ex3d-topbar-eye"
                        style={{ background: shellBrand }}
                      >
                        <Eye size={12} />
                        <span>{tr('معاينة', 'پێشبینین', 'View')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Slide-Over Navigation Drawer Inside Phone */}
                  <AnimatePresence>
                    {phoneDrawerOpen && (
                      <motion.div
                        className="mp-ex3d-drawer-overlay"
                        dir={isRtl ? 'rtl' : 'ltr'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        onClick={() => setPhoneDrawerOpen(false)}
                      >
                        <motion.div
                          className="mp-ex3d-drawer-panel"
                          initial={{ x: isRtl ? '100%' : '-100%' }}
                          animate={{ x: 0 }}
                          exit={{ x: isRtl ? '100%' : '-100%' }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            background: isDarkSection ? '#141B22' : '#FFFFFF',
                            borderInlineEndColor: shellBorder,
                          }}
                        >
                          <div
                            className="mp-ex3d-drawer-head"
                            style={{ borderBottomColor: shellBorder }}
                          >
                            <strong style={{ color: shellBrandInk }}>Menu+</strong>
                            <button
                              type="button"
                              onClick={() => setPhoneDrawerOpen(false)}
                              aria-label={tr('إغلاق', 'داخستن', 'Close')}
                              style={{ color: shellMuted }}
                            >
                              <X size={14} />
                            </button>
                          </div>

                          <div
                            className="mp-ex3d-drawer-store"
                            style={{ background: shellSoftBg, borderColor: shellBorder }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: shellInk,
                              }}
                            >
                              <Store size={12} style={{ color: shellBrandInk }} />
                              <strong>{tr('كاب برغر', 'کاپ بەرگر', 'Cap Burger')}</strong>
                            </div>
                            <span style={{ color: shellBrandInk }}>
                              {tr('الباقة الاحترافية', 'پاکێجی پڕۆفیشناڵ', 'Pro Plan')}
                            </span>
                          </div>

                          <div className="mp-ex3d-drawer-nav">
                            {[
                              { idx: 0, label: SCREEN_TABS[0].topTitle[lang], Icon: Home },
                              {
                                idx: 4,
                                label: tr('احصائيات احترافية', 'ئاماری پڕۆفیشناڵ', 'Analytics'),
                                Icon: BarChart3,
                              },
                              { idx: 2, label: SCREEN_TABS[2].topTitle[lang], Icon: UtensilsCrossed },
                              {
                                idx: 1,
                                label: SCREEN_TABS[1].topTitle[lang],
                                Icon: ShoppingBag,
                                badge: newOrdersCount,
                              },
                              { idx: 3, label: SCREEN_TABS[3].topTitle[lang], Icon: Palette },
                              { idx: 4, label: tr('كود QR', 'کۆدی QR', 'QR Code'), Icon: QrCode },
                            ].map((item, i) => {
                              const active = item.idx === activeIndex && i !== 1;
                              const NavIco = item.Icon;
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => selectScreen(item.idx)}
                                  className={`mp-ex3d-drawer-link${active ? ' is-on' : ''}`}
                                  style={{
                                    background: active ? `${shellBrand}1A` : 'transparent',
                                    color: active ? shellBrandInk : shellInk,
                                  }}
                                >
                                  <NavIco size={13} />
                                  <span style={{ flex: 1 }}>{item.label}</span>
                                  {item.badge && item.badge > 0 ? (
                                    <span
                                      className="mp-ex3d-tile-count tabular-nums"
                                      style={{ background: shellBrand }}
                                    >
                                      {item.badge}
                                    </span>
                                  ) : null}
                                </button>
                              );
                            })}
                            <div className="mp-ex3d-drawer-static" style={{ color: shellMuted }}>
                              <GitBranch size={13} />
                              <span>{tr('عدة أفرع', 'چەندین لق', 'Branches')}</span>
                            </div>
                            <div className="mp-ex3d-drawer-static" style={{ color: shellMuted }}>
                              <Settings size={13} />
                              <span>{tr('الإعدادات', 'ڕێکخستنەکان', 'Settings')}</span>
                            </div>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Animated Active Dashboard Screen */}
                  <div className="mp-ex3d-viewport" dir={isRtl ? 'rtl' : 'ltr'}>
                    <AnimatePresence mode="wait" custom={direction} initial={false}>
                      <motion.div
                        key={activeTab.id}
                        custom={direction}
                        variants={screenVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.08 }
                            : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                        }
                        className="mp-ex3d-screen-pane"
                      >
                        {renderDashboardScreen()}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Labeled Screen Switcher Bar at Bottom of Phone */}
                  <div
                    className="mp-ex3d-dock"
                    style={{
                      background: isDarkSection
                        ? 'rgba(13, 19, 24, 0.96)'
                        : 'rgba(255, 255, 255, 0.96)',
                      borderTopColor: shellBorder,
                    }}
                  >
                    {SCREEN_TABS.map((tab, idx) => {
                      const active = idx === activeIndex;
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            noteInteraction();
                            selectScreen(idx);
                          }}
                          aria-label={tab.label[lang]}
                          aria-current={active ? 'page' : undefined}
                          className={`mp-ex3d-dock-btn${active ? ' is-active' : ''}`}
                          style={{
                            color: active ? shellBrandInk : shellMuted,
                            background: active ? `${shellBrand}14` : 'transparent',
                          }}
                        >
                          <span className="mp-ex3d-dock-ico-wrap">
                            <Icon size={14} strokeWidth={active ? 2.3 : 1.8} />
                            {tab.id === 'orders' && newOrdersCount > 0 && (
                              <span
                                className="mp-ex3d-dock-dot"
                                style={{ background: shellBrandInk }}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span className="mp-ex3d-dock-lbl">{tab.dockLabel[lang]}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Home Indicator */}
                  <div
                    className="mp-ex3d-home-bar"
                    style={{
                      background: isDarkSection
                        ? 'rgba(13, 19, 24, 0.96)'
                        : 'rgba(255, 255, 255, 0.96)',
                    }}
                    aria-hidden="true"
                  >
                    <span
                      style={{
                        background: isDarkSection
                          ? 'rgba(248, 250, 252, 0.28)'
                          : 'rgba(15, 23, 42, 0.22)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* BACK FACE: Minimal Matte Black Backplate */}
              <div className="mp-ex3d-face mp-ex3d-back" aria-hidden="true">
                <div className="mp-ex3d-back-cam">
                  <span className="mp-ex3d-cam-lens" />
                  <span className="mp-ex3d-cam-lens" />
                  <span className="mp-ex3d-cam-flash" />
                </div>

                <div className="mp-ex3d-back-brand">
                  <span>Menu+</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Improved Section Navigation & Controls Under Phone */}
        <div className="mp-ex3d-controls">
          <div className="mp-ex3d-nav-deck">
            <button
              type="button"
              onClick={() => {
                noteInteraction();
                selectScreen(activeIndex - 1);
              }}
              aria-label={tr('الشاشة السابقة', 'شاشەی پێشوو', 'Previous screen')}
              className="mp-ex3d-nav-step-btn"
            >
              {isRtl ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              <span>{tr('السابق', 'پێشوو', 'Prev')}</span>
            </button>

            <div
              className="mp-ex3d-step-dots"
              role="group"
              aria-label={tr('مؤشر الصفحات', 'ئاماژەدەری پەڕەکان', 'Page indicator')}
            >
              {SCREEN_TABS.map((tab, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      noteInteraction();
                      selectScreen(idx);
                    }}
                    aria-label={tab.label[lang]}
                    title={tab.label[lang]}
                    className={`mp-ex3d-step-dot${active ? ' is-active' : ''}`}
                  />
                );
              })}
              <span className="mp-ex3d-step-counter tabular-nums">
                {activeIndex + 1}/{SCREEN_TABS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                noteInteraction();
                selectScreen(activeIndex + 1);
              }}
              aria-label={tr('الشاشة التالية', 'شاشەی داهاتوو', 'Next screen')}
              className="mp-ex3d-nav-step-btn"
            >
              <span>{tr('التالي', 'داهاتوو', 'Next')}</span>
              {isRtl ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeTab.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="mp-ex3d-caption"
            >
              {activeTab.caption[lang]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
});

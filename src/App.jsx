import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense, useDeferredValue } from 'react';
import './App.css';
import { ADMIN_UID, db, auth, provider, analytics } from './firebase';

import { collection, addDoc, doc, setDoc, getDocs, query, orderBy, limit, deleteDoc, updateDoc, getDoc, onSnapshot, increment, where, getCountFromServer } from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'; 
import ParticlesBackground from './ParticlesBackground';

const AdminPanel = React.lazy(() => import('./AdminPanel'));

const translations = {
  ar: {
    adminLogin: "الإدارة",
    adminLeave: "خروج الإدارة",
    cloudLogin: "دخول سحابي",
    cart: "السلة",
    cancelOrder: "إلغاء الطلب",
    processing: "قيد التجهيز",
    heroSub: "قطع ألكترونية مهندسة بدقة عالية",
    heroTitle1: "مستقبلك",
    heroTitle2: "بالروبوت",
    heroTitle3: "يبدأ هنا",
    heroDesc: "منفذك المتكامل للحصول على بوردات التحكم ومحركات السيرفو وعضلات التحكم الدقيقة. نوفر القطع بأعلى كفاءة لمشروع التخرج أو مشروعك البرمجي القادم.",
    browseCat: "تصفح كتالوج المنتجات",
    catTitle: "القطع المتاحة للفحص والطلب",
    catDesc: "نختار موادنا بعناية من الصين لضمان أعلى مستويات الجودة. في حال وجود أي عيوب تصنيعية عند الاستلام، يرجى التواصل معنا عبر واتساب (الرابط في القائمة) وتزويدنا بصور ومقاطع فيديو واضحة للمنتج لنتمكن من فحصه واتخاذ الإجراءات اللازمة لحماية حقوقكم.",
    searchPlaceholder: "  ابحث بالاسم، الوصف، بالمودل، أو حتى السعر...  ",
    notFoundTitle: "لم يتم العثور على قطع تطابق بحثك",
    notFoundDesc: "جرب استخدام كلمات مفتاحية أخرى أو تحقق من السعر.",
    viewDetails: "عرض التفاصيل",
    price: "السعر",
    addToCart: "إضافة للسلة",
    cartTitle: "سلة الطلبات الرقمية",
    cartInfo: "بيانات المستلم والتوصيل",
    cartName: "اسم المستلم",
    cartPhone: "رقم الهاتف النشط",
    cartPhone2: "رقم هاتف إضافي (اختياري)",
    cartAddress: "العنوان الدقيق (المنطقة، الشارع، أقرب دالة)",
    cartSub: "المجموع الفرعي:",
    cartDelivery: "أجور النقل:",
    cartTime: "وقت التوصيل المتوقع:",
    cartTotal: "الإجمالي الكلي:",
    cartCheckout: "تأكيد وحجز الطلب",
    cartItems: "المواد المطلوبة",
    cartEmpty: "السلة فارغة حالياً",
    currency: "د.ع",
    noDesc: "لا يتوفر وصف دقيق لهذا المنتج في الوقت الحالي.",

    installApp: "تثبيت التطبيق",
    whatsappSupport: "تواصل معنا عبر الواتساب",
    projects: "المشاريع المنجزة",
    myOrders: "طلباتي السابقة",
    menu: "القائمة"
  },
  en: {
    adminLogin: "Admin",
    adminLeave: "Leave Admin",
    cloudLogin: "Login",
    cart: "Cart",
    cancelOrder: "Cancel Order",
    processing: "Processing",
    heroSub: "PRECISION ENGINEERED ORIGINAL PARTS",
    heroTitle1: "YOUR FUTURE OF",
    heroTitle2: "ROBOTIC",
    heroTitle3: "STARTS HERE",
    heroDesc: "Your integrated portal for Control Boards, servo motors, and precision control muscles.",
    browseCat: "Browse Product Catalog",
    catTitle: "Available Parts for Inspection & Order",
    catDesc: "We carefully select our materials from China to ensure the highest quality. If you find any manufacturing defects upon receipt, please contact us via WhatsApp (link in menu) and provide clear photos and videos of the product so we can inspect it and take the necessary steps to protect your rights.",
    searchPlaceholder: "  Search by name, description, code, or price...  ",
    notFoundTitle: "No matching parts found",
    notFoundDesc: "Try browsing other keywords.",
    viewDetails: "View Details",
    price: "PRICE",
    addToCart: "Add to Cart",
    cartTitle: "Digital Order Cart",
    cartInfo: "Recipient Info",
    cartName: "Recipient Name",
    cartPhone: "Active Phone Number",
    cartPhone2: "Extra Phone (Optional)",
    cartAddress: "Exact Delivery Address",
    cartSub: "Subtotal:",
    cartDelivery: "Delivery:",
    cartTime: "Est. Delivery Time:",
    cartTotal: "Grand Total:",
    cartCheckout: "Confirm Order",
    cartItems: "Requested Items",
    cartEmpty: "Cart is currently empty",
    currency: "IQD",
    noDesc: "No description available.",

    installApp: "Install App",
    whatsappSupport: "Contact us via WhatsApp",
    projects: "Completed Projects",
    myOrders: "My Orders",
    menu: "Menu"
  },
  ku: {
    adminLogin: "بەڕێوەبەر",
    adminLeave: "دەرچوون",
    cloudLogin: "چوونەژوورەوە",
    cart: "سەبەتە",
    cancelOrder: "هەڵوەشاندنەوە",
    processing: "لە جێبەجێکردندایە",
    heroSub: "پارچەی ئەسڵی بە وردی ئەندازیاری کراوە",
    heroTitle1: "داهاتووی",
    heroTitle2: "رۆبۆتەکان",
    heroTitle3: "لێرەوە دەست پێدەکات",
    heroDesc: "دەروازەی تەواوەتیت بۆ بۆردەکانی کۆنترۆڵ و مۆتۆڕەکان.",
    browseCat: "کەتەلۆگی بەرهەمەکان",
    catTitle: "پارچە بەردەستەکان",
    catDesc: "ئێمە بە وردی کەرەستەکانمان لە چینەوە هەڵدەبژێرین بۆ دڵنیابوون لە بەرزترین کوالێتی. ئەگەر لە کاتی وەرگرتنیدا هەر کەموکوڕییەکی بەرهەمهێنانت بینی، تکایە لە ڕێگەی واتسئەپەوە پەیوەندیمان پێوە بکە (لینکی ناو مینیو) و وێنە و ڤیدیۆی ڕوونی بەرهەمەکە دابین بکە بۆ ئەوەی بتوانین پشکنینی بۆ بکەین و هەنگاوی پێویست بنێین بۆ پاراستنی مافەکانت.",
    searchPlaceholder: "  گەڕان ...  ",
    notFoundTitle: "هیچ پارچەیەک نەدۆزرایەوە",
    notFoundDesc: "بەشەکان بپشکنە.",
    viewDetails: "وردەکارییەکان",
    price: "نرخ",
    addToCart: "زیادکردن بۆ سەبەتە",
    cartTitle: "سەبەتەی داواکاری",
    cartInfo: "زانیاری وەرگر",
    cartName: "ناوی وەرگر",
    cartPhone: "ژمارەی تەلەفۆن",
    cartPhone2: "مۆبایلی جێگرەوە (ئارەزوومەندانە)",
    cartAddress: "ناونیشانی گەیاندن",
    cartSub: "کۆی لاوەکی:",
    cartDelivery: "گەیاندن:",
    cartTime: "کاتی گەیاندن:",
    cartTotal: "کۆی گشتی:",
    cartCheckout: "پشتڕاستکردنەوە",
    cartItems: "کەرەستەکان",
    cartEmpty: "سەبەتەکە خاڵییە",
    currency: "د.ع",
    noDesc: "هیچ وەسفێکی ورد بەردەست نییە.",

    installApp: "دابەزاندنی بەرنامە",
    whatsappSupport: "لە ڕێگەی واتسئەپەوە نامە بنێرە",
    projects: "پڕۆژەکان",
    myOrders: "داواکارییەکانم",
    menu: "پێڕست"
  }
};

const normalizeText = (text) => {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/[أإآا]/g, 'ا')
    .replace(/[ةه]/g, 'ه')
    .replace(/[ىي]/g, 'ي')
    .replace(/[\u064B-\u065F]/g, ''); 
};

let globalAudioCtx = null;


const ProductCard = React.memo(({
  prod, prodInCartQty, isDarkMode, lang, t, viewMode,
  globalSantaHat, isRestockRequested, onRequestRestock,
  onCardMove, onCardLeave, onMouseEnter, onMouseLeave, onSelect, onAddToCart, onUpdateQty
}) => {
  const stockCount = parseInt(prod.stock) || 0;
  const isOutOfStock = stockCount <= 0;
  const isSpecialCategory = prod.category === 'مشاريع';

  return (
    <div className={`card-perspective w-full min-w-0 ${viewMode === 'list' ? 'col-span-full' : 'h-full'}`}>
<div 
        onMouseMove={(e) => onCardMove(e, e.currentTarget)}
        onMouseLeave={(e) => { onCardLeave(e.currentTarget); onMouseLeave(e); }}
        onMouseEnter={onMouseEnter} 
        onClick={() => onSelect(prod)}
        className={`card-tilt cursor-pointer w-full flex rounded-xl sm:rounded-2xl p-3 sm:p-5 relative group transition-all duration-300 border break-words min-w-0 
        ${viewMode === 'list' ? 'flex-row items-center sm:items-stretch h-auto gap-3 sm:gap-5' : 'flex-col h-full'}
        ${isDarkMode ? (isOutOfStock ? 'bg-slate-900/80 backdrop-blur-lg border-red-500/30 hover:border-red-400/60' : 'bg-slate-900/80 backdrop-blur-lg border-teal-500/30 hover:border-teal-400/60') : (isOutOfStock ? 'bg-white border-red-200 hover:border-red-400 shadow-md' : 'bg-white/90 border-gray-100 hover:border-teal-300 shadow-xl hover:shadow-2xl backdrop-blur-sm')}`}
      >
        <div className="gloss-effect rounded-xl sm:rounded-2xl"></div>

        {/* طربوش رأس السنة على كارت المنتج بالكامل (شامل لكل المنتجات) */}
        {globalSantaHat?.enabled && prod.santaHat?.enabled !== false && (prod.santaHat?.customImg || globalSantaHat?.imgUrl) && (
          <img
            src={prod.santaHat?.customImg || globalSantaHat.imgUrl}
            alt="Santa Hat"
            className="absolute z-40 pointer-events-none select-none drop-shadow-lg"
            style={{
              top: `${globalSantaHat?.top ?? -8}%`,
              left: `${globalSantaHat?.left ?? 75}%`,
              width: `${globalSantaHat?.size ?? 64}px`,
              transform: `rotate(${globalSantaHat?.rotate ?? 15}deg)`,
            }}
          />
        )}
        
        <div 
          onClick={(e) => { e.stopPropagation(); onSelect(prod); }}
          className={`flex-shrink-0 rounded-lg sm:rounded-xl flex items-center justify-center border transition-all duration-300 relative cursor-pointer bg-white 
          ${viewMode === 'list' ? 'w-24 h-24 sm:w-40 sm:h-40 mb-0' : 'h-28 sm:h-48 w-full mb-3 sm:mb-5'}
          ${isOutOfStock ? (isDarkMode ? 'border-red-500/10 group-hover:border-red-500/30' : 'border-red-100') : (isDarkMode ? 'border-teal-500/10 group-hover:border-teal-500/30' : 'border-gray-100')}`}
          title={t.viewDetails}
        >
          <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden flex items-center justify-center relative">
            <img src={prod.images && prod.images.length > 0 ? prod.images[0] : prod.img} loading="lazy" decoding="async" alt={prod.name} className={`object-contain h-full w-full max-h-full max-w-full mix-blend-multiply transition-all duration-500 p-2 ${isOutOfStock ? '' : 'group-hover:scale-110 group-hover:rotate-3'}`} />
            {prod.images && prod.images.length > 1 && viewMode !== 'list' && (
               <div className={`absolute bottom-1 sm:bottom-2 ${lang === 'en' ? 'left-1 sm:left-2' : 'right-1 sm:right-2'} px-1 py-0.5 sm:px-2 sm:py-1 rounded text-[8px] sm:text-xs font-mono shadow-md backdrop-blur-sm ${isDarkMode ? 'bg-slate-900/80 text-white' : 'bg-white/90 text-slate-800 border border-gray-200'}`}>
                  <i className="fas fa-images"></i> +{prod.images.length - 1}
               </div>
            )}

            {viewMode !== 'list' && (
              <div className={`absolute top-1 sm:top-2 ${lang === 'en' ? 'right-1 sm:right-2' : 'left-1 sm:left-2'} px-1 py-0.5 sm:px-2 sm:py-1 rounded text-[8px] sm:text-xs font-mono font-bold border ${isDarkMode ? 'bg-teal-500/20 text-teal-600 border-teal-500/30' : 'bg-teal-50 text-teal-700 border-teal-200'}`}>{prod.chip || 'NEW MCU'}</div>
            )}
            
            {isOutOfStock && !isSpecialCategory && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-end">
                <span className="bg-red-600 text-white font-bold px-2 py-1 sm:px-6 sm:py-2 rounded border border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.5)] transform -rotate-12 text-[10px] sm:text-lg uppercase tracking-widest">
                  نافذ
                </span>
              </div>
            )}

            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px] bg-teal-500/10">
                <span className={`font-bold text-[10px] sm:text-xs px-2 py-1 sm:px-4 sm:py-2 rounded-full tracking-widest shadow-md ${isDarkMode ? 'bg-slate-900/80 text-white' : 'bg-teal-500 text-white'}`}><i className="fas fa-eye"></i> {t.viewDetails}</span>
            </div>
          </div>
        </div>


        <div className={`flex flex-col flex-grow min-w-0 ${viewMode === 'list' ? 'justify-between' : 'w-full'}`}>
          <div className="flex justify-between items-center mb-1.5 sm:mb-2 flex-shrink-0 min-w-0 gap-1 w-full overflow-hidden">
            <span className={`font-mono text-[9px] sm:text-[10px] tracking-widest font-bold truncate ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>// {prod.code || 'GENERIC'}</span>
            {prod.category && (
              <span className={`font-mono text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full border truncate ${prod.category === 'ادوات مشروع' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : (prod.category === 'مشاريع' ? 'bg-green-500/20 text-green-400 border-green-500/30' : (isDarkMode ? 'bg-teal-500/10 text-teal-300 border-teal-500/20' : 'bg-teal-50 text-teal-700 border-teal-200'))}`}>{prod.category}</span>
            )}
          </div>

          <h3 className={`text-[11px] sm:text-lg font-bold leading-snug mb-1 sm:mb-2 line-clamp-2 flex-shrink-0 cursor-pointer transition-colors break-words min-w-0 w-full ${isDarkMode ? 'text-white hover:text-teal-300' : 'text-slate-800 hover:text-teal-600'}`} onClick={(e) => { e.stopPropagation(); onSelect(prod); }}>{prod.name}</h3>
          
          <p className={`text-[9px] sm:text-sm mb-2 sm:mb-5 leading-relaxed flex-grow break-words min-w-0 w-full ${viewMode === 'list' ? 'line-clamp-3 sm:line-clamp-2' : 'line-clamp-2'} ${isDarkMode ? 'text-gray-200' : 'text-slate-500'}`}>{prod.desc || t.noDesc}</p>
          
          <div className={`mt-auto flex ${viewMode === 'list' ? 'flex-row items-center justify-between gap-4 pt-2 border-t' : 'flex-col justify-between items-stretch sm:items-end pt-2 sm:pt-4 border-t gap-2 sm:gap-0'} flex-shrink-0 w-full z-10 min-w-0 ${isOutOfStock ? (isDarkMode ? 'border-red-500/20' : 'border-red-100') : (isDarkMode ? 'border-teal-500/20' : 'border-gray-100')}`}>
            
            <div className={`text-center sm:text-right min-w-0 flex ${viewMode === 'list' ? 'flex-col items-start gap-0.5' : 'w-full justify-between items-end'}`}>
               <div>
                   <span className={`block text-[8px] sm:text-[10px] font-mono font-bold truncate ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>{t.price}</span>
                   {isSpecialCategory ? (
                       <span className={`text-xs sm:text-lg font-bold font-mono truncate block text-green-500`}>حسب الاتفاق</span>
                   ) : (
                       <span className={`text-xs sm:text-xl font-bold font-mono truncate block ${isOutOfStock ? 'text-red-400 opacity-60' : (isDarkMode ? 'text-teal-300 drop-shadow-md' : 'text-teal-600')}`}>{prod.price?.toLocaleString() || 0}</span>
                   )}
               </div>
               {prod.enableWholesale && !isSpecialCategory && viewMode !== 'list' && (
                   <span className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md ${isDarkMode ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'bg-yellow-100 text-yellow-700 border border-yellow-300'}`}>يتوفر خصم جملة</span>
               )}
            </div>

            <div className={`${viewMode === 'list' ? 'w-auto flex-shrink-0 min-w-[100px] sm:min-w-[140px]' : 'w-full mt-2'}`}>
              {isSpecialCategory ? (
                <a 
                  href={`https://wa.me/9647760599953?text=${encodeURIComponent(`السلام عليكم ، أود الاستفسار عن المنتج : ${prod.name}`)}`}
                  target="_blank" rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()} 
                  className={`w-full flex items-center justify-center gap-1 p-1.5 sm:p-2 sm:px-4 rounded-full font-bold text-[9px] sm:text-xs transition-all relative overflow-hidden z-20 shadow-md bg-green-500 text-white hover:bg-green-400`}
                >
                  <i className="fab fa-whatsapp"></i> <span className="truncate">طلب عبر الواتساب</span>
                </a>
              ) : prodInCartQty > 0 ? (
                <div className={`flex items-center justify-between w-full h-8 sm:h-10 rounded-full border px-1 shadow-inner ${isDarkMode ? 'bg-slate-900/80 border-teal-500/40' : 'bg-slate-100 border-gray-300'}`} dir="ltr" onClick={(e) => e.stopPropagation()}>
                    <button onClick={(e) => { e.stopPropagation(); onUpdateQty(prod.id, -1); }} className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold transition-colors ${isDarkMode ? 'text-red-400 hover:bg-red-500/30' : 'text-red-600 hover:bg-red-100'}`}>-</button>
                    <span className={`font-mono text-xs sm:text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{prodInCartQty}</span>
                    <button onClick={(e) => { 
                        e.stopPropagation(); 
                        if(prodInCartQty >= stockCount) {
                            alert(`الكمية المطلوبة تتجاوز المخزون المتاح.`);
                        } else {
                            onUpdateQty(prod.id, 1); 
                        }
                    }} className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold transition-colors ${isDarkMode ? 'text-teal-300 hover:bg-teal-500/30' : 'text-teal-600 hover:bg-teal-100'}`}>+</button>
                </div>
              ) : isOutOfStock ? (
                <button 
                  type="button" 
                  disabled={isRestockRequested}
                  onClick={(e) => { e.stopPropagation(); onRequestRestock(prod); }} 
                  className={`w-full flex items-center justify-center gap-1 p-1.5 sm:p-2 sm:px-4 rounded-full font-bold text-[9px] sm:text-xs transition-all relative overflow-hidden z-20 shadow-md ${
                    isRestockRequested
                      ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 cursor-default'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400'
                  }`}
                >
                  <i className={`fas ${isRestockRequested ? 'fa-check-circle' : 'fa-bell'}`}></i> <span className="truncate">{isRestockRequested ? 'تم تأكيد طلبك' : 'أرغب بتوفيره'}</span>
                </button>
              ) : (
                <button 
                  type="button" 
                  onClick={(e) => { e.stopPropagation(); onAddToCart(prod); }} 
                  className="w-full flex items-center justify-center gap-1 p-1.5 sm:p-2 sm:px-4 rounded-full font-bold text-[9px] sm:text-xs transition-all relative overflow-hidden z-20 shadow-md bg-teal-500 text-white hover:bg-teal-400"
                >
                  <i className="fas fa-cart-arrow-down"></i> <span className="truncate">{t.addToCart}</span>
                </button>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}, (prev, next) => {
  return prev.prod.id === next.prod.id &&
         prev.prod.stock === next.prod.stock &&
         prev.prod.price === next.prod.price &&
         prev.prod.name === next.prod.name &&
         prev.prodInCartQty === next.prodInCartQty &&
         prev.isDarkMode === next.isDarkMode &&
         prev.lang === next.lang &&
         prev.viewMode === next.viewMode &&
         prev.isRestockRequested === next.isRestockRequested &&
         prev.globalSantaHat === next.globalSantaHat &&
         prev.prod.santaHat === next.prod.santaHat;
});

// ==========================================

export default function App() {
  const [lang, setLang] = useState('ar');
  const t = translations[lang]; 
const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);
  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('msa_theme');
    return saved !== null ? saved === 'dark' : true;
  });

  const [viewMode, setViewMode] = useState('grid'); 

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false); 
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false); 
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [myOrders, setMyOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('msa_my_orders');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [marqueeProductIds, setMarqueeProductIds] = useState([]);
  const [globalSantaHat, setGlobalSantaHat] = useState({ enabled: false, imgUrl: '', top: -8, left: 75, size: 64, rotate: 15 });
  const defaultHatConfig = { enabled: true, customImg: '', top: -12, left: 68, size: 54, rotate: 15 };
  const [newProdSantaHat, setNewProdSantaHat] = useState(defaultHatConfig);
  const [requestedRestockIds, setRequestedRestockIds] = useState(() => {
    try {
      const saved = localStorage.getItem('msa_restock_requests');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  
  const [activeGallery, setActiveGallery] = useState(null); 
  
  const [customerName, setCustomerName] = useState(''); 
  const [customerPhone, setCustomerPhone] = useState(''); 
  const [customerPhone2, setCustomerPhone2] = useState(''); 
  const [detailedAddress, setDetailedAddress] = useState(''); 
  const [selectedGovId, setSelectedGovId] = useState(''); 
  const [deliveryLocations, setDeliveryLocations] = useState([]);

  const [user, setUser] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [selectedCatFilter, setSelectedCatFilter] = useState(''); 
  const [visitorCount, setVisitorCount] = useState(0); 
  const [cartAnnouncement, setCartAnnouncement] = useState(''); 
  const [heroGreeting, setHeroGreeting] = useState('');
  const [bgTheme, setBgTheme] = useState('circuit');
  
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [products, setProducts] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [externalLinks, setExternalLinks] = useState([]); 
  
  const [categories, setCategories] = useState([]);
  const [newProdCategory, setNewProdCategory] = useState('');

  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdImg, setNewProdImg] = useState(''); 
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImages, setNewProdImages] = useState([]); 
  const [newProdStock, setNewProdStock] = useState(''); 
  const [newProdOrderIndex, setNewProdOrderIndex] = useState('');
  const [newProdChip, setNewProdChip] = useState('');
  const [newProdCode, setNewProdCode] = useState('');
  const [newProdCompatLink, setNewProdCompatLink] = useState('');
  const [newProdCompatIds, setNewProdCompatIds] = useState([]); 
  const [newProdLibLink, setNewProdLibLink] = useState('');
  const [newProdCodeSnippet, setNewProdCodeSnippet] = useState('');
  
  const [newProdEnableWholesale, setNewProdEnableWholesale] = useState(false);
  const [newProdDiscount10, setNewProdDiscount10] = useState('');
  const [newProdDiscount20, setNewProdDiscount20] = useState('');

  const [editProdId, setEditProdId] = useState(null);
  const [orders, setOrders] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [modalTab, setModalTab] = useState('compat');

  const [modalQty, setModalQty] = useState(1);
  const [modalQtyWarning, setModalQtyWarning] = useState('');

const [isCopied, setIsCopied] = useState(false);

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [toast, setToast] = useState(null);
  
  const [displayCount, setDisplayCount] = useState(20);

  const cursorOuterRef = useRef(null);
  const cursorInnerRef = useRef(null);
  const magneticBtnRef = useRef(null);
  const magneticContainerRef = useRef(null);
  
  const projectsFetchedRef = useRef(false);
  const projectsFetchTimerRef = useRef(null);

  useEffect(() => {
    setDisplayCount(20);
  }, [deferredSearchQuery, selectedCatFilter]);

const handleCategoryClickAndScroll = useCallback((catName) => {
    setSelectedCatFilter(catName);
    setSearchQuery(''); 

    setTimeout(() => {
      const grid = document.getElementById('productsGrid');
      if (grid) {
        const gridTop = grid.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: gridTop - 140,
          behavior: 'smooth'
        });
      }
    }, 50); 
  }, []);

  useEffect(() => {
    localStorage.setItem('msa_theme', isDarkMode ? 'dark' : 'light');
    if (!isDarkMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [isDarkMode]);


  useEffect(() => {
    if (window.innerWidth <= 768) return;

    let animationFrameId;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outerX = mouseX;
    let outerY = mouseY;

const moveCursor = (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursorInnerRef.current) {
            cursorInnerRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
            cursorInnerRef.current.style.left = '0';
            cursorInnerRef.current.style.top = '0';
        }
    };

    const renderCursor = () => {
        const ease = 0.15;
        outerX += (mouseX - outerX) * ease;
        outerY += (mouseY - outerY) * ease;

        if (cursorOuterRef.current) {
            cursorOuterRef.current.style.transform = `translate3d(${outerX}px, ${outerY}px, 0) translate(-50%, -50%)`;
            cursorOuterRef.current.style.left = '0';
            cursorOuterRef.current.style.top = '0';
        }
        animationFrameId = requestAnimationFrame(renderCursor);
    };

    window.addEventListener('mousemove', moveCursor, { passive: true });
    animationFrameId = requestAnimationFrame(renderCursor);

    return () => {
        window.removeEventListener('mousemove', moveCursor);
        cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const playSynthSound = useCallback((freq, type, duration) => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!globalAudioCtx) globalAudioCtx = new AudioContextClass();
      if (globalAudioCtx.state === 'suspended') globalAudioCtx.resume();
      
      const osc = globalAudioCtx.createOscillator();
      const gain = globalAudioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, globalAudioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, globalAudioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, globalAudioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(globalAudioCtx.destination);
      osc.start();
      osc.stop(globalAudioCtx.currentTime + duration);
    } catch (e) {}
  }, []);

  const playHoverBeep = useCallback(() => playSynthSound(1200, 'triangle', 0.05), [playSynthSound]);
  const playSuccessBeep = useCallback(() => {
    playSynthSound(600, 'sine', 0.1);
    setTimeout(() => playSynthSound(900, 'sine', 0.15), 80);
  }, [playSynthSound]);
  const playErrorBuzz = useCallback(() => playSynthSound(150, 'sawtooth', 0.4), [playSynthSound]);

  const showToast = useCallback((msg) => {
      setToast(msg);
      setTimeout(() => setToast(null), 2500);
  }, []);

  const historyDepth = useRef(0);

  const safeOpenModal = useCallback((setter, value = true) => {
      window.history.pushState({ isModal: true }, '');
      historyDepth.current += 1;
      setter(value);
  }, []);

  const safeCloseModal = useCallback((setter, fallbackValue = false) => {
      setter(fallbackValue); 
      if (historyDepth.current > 0) {
          window.history.back(); 
      }
  }, []);

  useEffect(() => {
      window.history.pushState(null, null, window.location.href);
      window.history.pushState(null, null, window.location.href);
  }, []);

  useEffect(() => {
      const handlePopState = (e) => {
          if (historyDepth.current > 0) {
              historyDepth.current -= 1;
          }
          
          let handled = false;
          if (activeGallery) { setActiveGallery(null); handled = true; }
          else if (isMyOrdersOpen) { setIsMyOrdersOpen(false); handled = true; }
          else if (isProjectsModalOpen) { setIsProjectsModalOpen(false); handled = true; }
          else if (selectedProduct) { setSelectedProduct(null); handled = true; }
          else if (isCartOpen) { setIsCartOpen(false); handled = true; }
          else if (isSideMenuOpen) { setIsSideMenuOpen(false); handled = true; }
          
          if (!handled) {
              window.history.pushState(null, null, window.location.href);
          }
          
          playSynthSound(400, 'sine', 0.1);
      };

      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
  }, [activeGallery, isMyOrdersOpen, isProjectsModalOpen, selectedProduct, isCartOpen, isSideMenuOpen, playSynthSound]);
useEffect(() => {
    try {
      const savedCart = localStorage.getItem('msa_store_cart');
      const savedTime = localStorage.getItem('msa_store_cart_time');
      
      if (savedCart && savedTime) {
        const timeDiff = Date.now() - parseInt(savedTime);
        
        if (timeDiff > 18 * 60 * 60 * 1000) {
          localStorage.removeItem('msa_store_cart');
          localStorage.removeItem('msa_store_cart_time');
        } else {
          setCart(JSON.parse(savedCart));
        }
      }
    } catch (error) {
      console.error("خطأ في قراءة سلة المشتريات، جاري إعادة تعيين السلة:", error);
      localStorage.removeItem('msa_store_cart');
      localStorage.removeItem('msa_store_cart_time');
    }
  }, []);

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('msa_store_cart', JSON.stringify(cart));
      localStorage.setItem('msa_store_cart_time', Date.now().toString());
    } else {
      localStorage.removeItem('msa_store_cart');
      localStorage.removeItem('msa_store_cart_time');
    }
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (loggedInUser) => {
      if (loggedInUser) {
        const userDocRef = doc(db, "users", loggedInUser.uid);
        const userDoc = await getDoc(userDocRef);
        let phone = '', phone2 = '', address = '', govId = '';
        if (userDoc.exists()) {
          phone = userDoc.data().phone || '';
          phone2 = userDoc.data().phone2 || '';
          address = userDoc.data().address || '';
          govId = userDoc.data().govId || '';
        }
        const userData = { uid: loggedInUser.uid, name: loggedInUser.displayName, email: loggedInUser.email, photoURL: loggedInUser.photoURL, phone: phone, phone2: phone2, address: address, govId: govId, lastLogin: new Date().toISOString() };
        
        setUser(userData);
        if (loggedInUser.displayName) setCustomerName(loggedInUser.displayName);
        if (phone) setCustomerPhone(phone);
        if (phone2) setCustomerPhone2(phone2);
        if (address) setDetailedAddress(address);
        if (govId) setSelectedGovId(govId);
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      if (isIOS) {
         alert(lang === 'ar' ? "لتثبيت التطبيق على أجهزة آيفون (iOS):\n\n1. اضغط على زر المشاركة.\n2. اختر 'إضافة إلى الصفحة الرئيسية'." : "To install on iOS:\n\n1. Tap the Share button.\n2. Select 'Add to Home Screen'.");
      } else {
         alert(lang === 'ar' ? "لتثبيت التطبيق:\n\n- افتح قائمة المتصفح.\n- اختر 'إضافة إلى الشاشة الرئيسية' أو 'تثبيت التطبيق'." : "To install the app:\n\n- Open the browser menu.\n- Select 'Add to Home Screen'.");
      }
    }
  };

  const handleGoogleLogin = async () => {
    try {
      playSynthSound(800, 'sine', 0.1);
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;

      const userDocRef = doc(db, "users", loggedInUser.uid);
      const userDoc = await getDoc(userDocRef);
      let phone = '';
      let phone2 = '';
      let address = '';
      let govId = '';
      if (userDoc.exists()) {
        phone = userDoc.data().phone || '';
        phone2 = userDoc.data().phone2 || '';
        address = userDoc.data().address || '';
        govId = userDoc.data().govId || '';
      }

      const userData = { uid: loggedInUser.uid, name: loggedInUser.displayName, email: loggedInUser.email, photoURL: loggedInUser.photoURL, phone: phone, phone2: phone2, address: address, govId: govId, lastLogin: new Date().toISOString() };
      await setDoc(userDocRef, userData, { merge: true });
      
      playSuccessBeep();
      if(loggedInUser.uid === ADMIN_UID) alert(`مرحباً بك سيادة المدير MSA STORE!`);
      else alert(`مرحباً بك : ${loggedInUser.displayName} `);
    } catch (error) {
      playErrorBuzz();
      alert("فشل الاتصال بخوادم المصادقة.");
    }
  };

  const handleLogout = async () => {
    try {
      playSynthSound(400, 'sawtooth', 0.2);
      await signOut(auth);
      setCustomerName(''); setCustomerPhone(''); setCustomerPhone2(''); setDetailedAddress(''); setSelectedGovId(''); setIsAdminMode(false);
      alert("تم قطع الاتصال بنجاح.");
    } catch (error) {
      console.error(error);
    }
  };

  const handleResetVisitors = async () => {
    if(window.confirm("هل أنت متأكد من تصفير عداد الزوار الحاليين؟")) {
       try {
          const snap = await getDocs(collection(db, "active_visitors"));
          snap.forEach(d => deleteDoc(d.ref));
          setVisitorCount(0);
          playSuccessBeep();
       } catch(e) {
          playErrorBuzz();
       }
    }
  };

  const handleSaveCartAnnouncement = async (text) => {
    try {
      await setDoc(doc(db, "system", "stats"), { cartAnnouncement: text }, { merge: true });
      playSuccessBeep();
      alert("تم حفظ إعلان السلة ونشره بنجاح!");
    } catch(e) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ الإعلان.");
    }
  };

  const handleSaveHeroGreeting = async (text) => {
    try {
      await setDoc(doc(db, "system", "stats"), { heroGreeting: text }, { merge: true });
      playSuccessBeep();
      alert("تم حفظ نص التهنئة / الرسالة العلوية بنجاح!");
    } catch(e) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ النص.");
    }
  };

  const handleSaveBgTheme = async (themeKey) => {
    try {
      await setDoc(doc(db, "system", "stats"), { bgTheme: themeKey }, { merge: true });
      setBgTheme(themeKey);
      playSuccessBeep();
      alert("تم تغيير خلفية الموقع بنجاح!");
    } catch(e) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ الخلفية.");
    }
  };

  const handleSaveMarqueeProducts = async (idsArray) => {
    try {
      await setDoc(doc(db, "system", "stats"), { marqueeProductIds: idsArray }, { merge: true });
      playSuccessBeep();
      alert("تم تحديث شريط الإعلانات المتحرك بنجاح!");
    } catch (e) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ شريط الإعلانات.");
    }
  };

  const handleSaveGlobalSantaHat = async (hatSettings) => {
    try {
      await setDoc(doc(db, "system", "stats"), { globalSantaHat: hatSettings }, { merge: true });
      playSuccessBeep();
      alert("تم حفظ إعدادات طربوش رأس السنة بنجاح!");
    } catch (e) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ إعدادات الطربوش.");
    }
  };

  const handleRequestRestock = useCallback(async (prod) => {
    if (requestedRestockIds.includes(prod.id)) {
      showToast(lang === 'ar' ? 'تم تسجيل طلبك لهذا المنتج مسبقاً' : 'Already requested');
      return;
    }
    try {
      playSuccessBeep();
      await updateDoc(doc(db, "products", String(prod.id)), {
        restockRequests: increment(1)
      });
      setProducts(prev => prev.map(p =>
        p.id === prod.id ? { ...p, restockRequests: (p.restockRequests || 0) + 1 } : p
      ));
      setRequestedRestockIds(prev => {
        const updated = [...prev, prod.id];
        localStorage.setItem('msa_restock_requests', JSON.stringify(updated));
        return updated;
      });
      showToast(lang === 'ar' ? `تم تأكيد رغبتك بتوفير: ${prod.name}` : `Restock requested for ${prod.name}`);
    } catch (err) {
      playErrorBuzz();
      alert("حدث خطأ أثناء تسجيل الطلب، يرجى المحاولة لاحقاً.");
    }
  }, [requestedRestockIds, playSuccessBeep, playErrorBuzz, showToast, lang]);

  const fetchOrders = async () => {
    try {
      const q = query(collection(db, "orders"), orderBy("timestamp", "desc"), limit(500));
      const querySnapshot = await getDocs(q);
      const ordersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(ordersData);
    } catch (error) {}
  };

  const handleCompleteOrder = async (orderToComplete) => {
    try {
        playSynthSound(400, 'sawtooth', 0.2);
        const orderRef = doc(db, "orders", String(orderToComplete.id));
        await updateDoc(orderRef, { status: 'completed' });
        setOrders(prev => prev.map(o => o.id === orderToComplete.id ? { ...o, status: 'completed' } : o));
        alert("تم إنجاز الطلب ونقله إلى قسم الطلبات المكتملة.");
    } catch (err) {
        alert("حدث خطأ أثناء إنجاز الطلب.");
    }
  };

  const handleCancelOrder = async (orderToCancel) => {
    if(!window.confirm(lang === 'ar' ? "هل أنت متأكد من إلغاء هذا الطلب؟ سيتم استرجاع المخزون للمنتجات." : "Are you sure you want to cancel this order? Stock will be returned.")) return;

    try {
      playSynthSound(400, 'sawtooth', 0.2);
      if (orderToCancel.items && Array.isArray(orderToCancel.items)) {
         for (const item of orderToCancel.items) {
             try {
const prodRef = doc(db, "products", String(item.id));
const prodSnap = await getDoc(prodRef);

if (prodSnap.exists()) {
    const currentSales = prodSnap.data().sales || 0;
    const newSales = Math.max(0, currentSales - item.qty); // يمنع القيمة من النزول تحت الصفر

    await updateDoc(prodRef, {
        stock: increment(item.qty),
        sales: newSales
    });
}
             } catch(e) {}
         }
      }
      
      await deleteDoc(doc(db, "orders", String(orderToCancel.id)));
      setOrders(prev => prev.filter(o => o.id !== orderToCancel.id));
      
      const guestOrders = JSON.parse(localStorage.getItem('msa_guest_orders') || '[]');
      localStorage.setItem('msa_guest_orders', JSON.stringify(guestOrders.filter(id => id !== orderToCancel.id)));

      fetchProducts(); 
      alert(lang === 'ar' ? "تم إلغاء الطلب واسترجاع المخزون بنجاح." : "Order cancelled and stock returned successfully.");
    } catch (err) {
      alert(lang === 'ar' ? "حدث خطأ أثناء إلغاء الطلب." : "Error cancelling order.");
    }
  };
const fetchWithCache = async (collectionName, limitCount = 100) => {
const cacheKey = `msa_${collectionName}_cache_v4`; 
const timeKey = `msa_${collectionName}_time_v4`;
    const now = Date.now();
    
    const cached = localStorage.getItem(cacheKey);
    const cacheTime = localStorage.getItem(timeKey);
    
    const maxAge = collectionName === 'products' ? ( 12 * 60 * 60 * 1000) : (12 * 60 * 60 * 1000);

    if (cached && cacheTime && (now - parseInt(cacheTime) < maxAge)) {
      return JSON.parse(cached);
    }

    try {
      const q = query(collection(db, collectionName), limit(limitCount));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        localStorage.setItem(cacheKey, JSON.stringify(data));
        localStorage.setItem(timeKey, now.toString());
        
        return data;
      }
      return [];
    } catch (error) {
      console.error(`Error fetching ${collectionName}:`, error);
      return [];
    }
  };
  
  const fetchProducts = async () => {
    const data = await fetchWithCache("products", 1000);
    setProducts(data);
  };

  const fetchCategories = async () => {
    const data = await fetchWithCache("categories", 50);
    setCategories(data);
  };

  const fetchDeliveryLocations = async () => {
    const data = await fetchWithCache("delivery_locations", 50); // تم تصحيح اسم الكولكشن
    setDeliveryLocations(data);
  };

  const fetchExternalLinks = async () => {
    const data = await fetchWithCache("external_links", 20); // تم تصحيح اسم الكولكشن
    setExternalLinks(data);
  };

  const fetchProjectsData = async () => {
    const data = await fetchWithCache("projects", 50); // تم تبسيط الدالة لتستخدم الكاش الذكي
    setProjectsList(data);
  };
  const handleAddCategory = async (catName) => {
    if(!catName.trim()) return;
    try {
      playSuccessBeep();
      const docRef = await addDoc(collection(db, "categories"), { name: catName });
      const newCat = { id: docRef.id, name: catName };
      setCategories(prev => {
        const updated = [...prev, newCat];
        localStorage.setItem("msa_categories_cache", JSON.stringify(updated));
        return updated;
      });
      setNewProdCategory(catName); 
    } catch(err) { 
      playErrorBuzz();
      alert("عذراً، فشل إضافة الفئة.");
    }
  };

  const handleDeleteCategory = async (id, catName) => {
    try {
      playErrorBuzz();
      await deleteDoc(doc(db, "categories", id));
      setCategories(prev => {
        const updated = prev.filter(c => c.id !== id);
        localStorage.setItem("msa_categories_cache", JSON.stringify(updated));
        return updated;
      });
      if(newProdCategory === catName) setNewProdCategory(''); 
    } catch(err) {
      alert("فشل حذف الفئة.");
    }
  };

  const handleEditCategory = async (id, oldName, newName) => {
    if(!newName.trim()) return;
    try {
      playSuccessBeep();
      await updateDoc(doc(db, "categories", id), { name: newName });
      setCategories(prev => {
        const updated = prev.map(c => c.id === id ? { ...c, name: newName } : c);
        localStorage.setItem("msa_categories_cache", JSON.stringify(updated));
        return updated;
      });
      if(newProdCategory === oldName) setNewProdCategory(newName); 
    } catch(err) { 
      alert("فشل تعديل الفئة.");
    }
  };

  useEffect(() => {
    fetchProducts(); 
    fetchCategories();
    fetchDeliveryLocations();
    fetchExternalLinks();
    const statsRef = doc(db, "system", "stats");
    const unsubscribeStats = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCartAnnouncement(data.cartAnnouncement || '');
        setHeroGreeting(data.heroGreeting || '');
        setBgTheme(data.bgTheme || 'circuit');
        setMarqueeProductIds(data.marqueeProductIds || []);
        setGlobalSantaHat(data.globalSantaHat || { enabled: false, imgUrl: '', top: -8, left: 75, size: 64, rotate: 15 });
      }
    }, (error) => {
      console.error("خطأ في الاستماع لإعلانات السلة:", error);
    });

    const handleBeforeInstallPrompt = (e) => { 
      e.preventDefault(); 
      setDeferredPrompt(e); 
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      unsubscribeStats(); 
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);
useEffect(() => {
    let vid = user && user.uid ? user.uid : localStorage.getItem('msa_vid');
    if (!vid) { 
      vid = Math.random().toString(36).substring(2, 15); 
      localStorage.setItem('msa_vid', vid); 
    }

    const trackMonthlyVisit = async () => {
        const currentMonth = new Date().toISOString().slice(0, 7); // تنسيق YYYY-MM
        const visitKey = `msa_visited_${currentMonth}`;
        if (localStorage.getItem(visitKey) !== 'true') {
            localStorage.setItem(visitKey, 'true');
            try {
                const monthRef = doc(db, "system", `visits_${currentMonth}`);
                await setDoc(monthRef, { count: increment(1) }, { merge: true });
            } catch (e) { console.error(e); }
        }
    };
    trackMonthlyVisit();

    const visitorRef = doc(db, "active_visitors", vid);

    const pingPresence = () => setDoc(visitorRef, { lastPing: Date.now() }, { merge: true }).catch((e)=>{ console.error("Firebase Blocked Visitor Ping:", e) });
    
    pingPresence();
    const pingInterval = setInterval(pingPresence, 300000); 

    const handleVisibility = () => { if (document.visibilityState === 'visible') pingPresence(); };
    const handleUnload = () => deleteDoc(visitorRef).catch(()=>{});

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(pingInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [user]);
  useEffect(() => {
    if (!isAdminMode) return;
    const q = query(collection(db, 'orders'), orderBy('timestamp', 'desc'), limit(50));
const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData);
    }, (error) => {
      console.error("خطأ في الاستماع اللحظي للطلبات:", error);
    });

    return () => unsubscribe();
  }, [isAdminMode]);
  useEffect(() => {
    if (!isAdminMode) return;

    const updateVisitorCount = async () => {
      try {
        const cutoff = Date.now() - 5 * 60 * 1000;
        const q = query(
          collection(db, "active_visitors"),
          where("lastPing", ">", cutoff)
        );

        const countSnap = await getCountFromServer(q);
        setVisitorCount(countSnap.data().count || 0);

      } catch (e) {
        console.error("Visitor count error:", e);
      }
    };
    updateVisitorCount();
    const timer = setInterval(updateVisitorCount, 600000);
    return () => clearInterval(timer);
  }, [isAdminMode]);
  const handleMouseEnterInteractive = useCallback(() => {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
    document.body.classList.add('hover-state');
    playHoverBeep();
  }, [playHoverBeep]);

  const handleMouseLeaveInteractive = useCallback(() => {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
    document.body.classList.remove('hover-state');
  }, []);

  const handleCardMove = useCallback((e, card) => {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
    window.requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`); card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
      const centerX = rect.width / 2; const centerY = rect.height / 2;
      const rotateX = ((centerY - y) / centerY) * 12; const rotateY = ((x - centerX) / centerX) * 12;
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02) translateZ(0)`;
    });
  }, []);

  const handleCardLeave = useCallback((card) => {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
    window.requestAnimationFrame(() => {
      card.style.transform = `rotateX(0deg) rotateY(0deg) scale(1) translateZ(0)`;
    });
  }, []);

  const addToCart = useCallback((id, name, price, image, stock, qtyToAdd = 1, enableWholesale = false, discount10 = 250, discount20 = 500) => {
    const stockVal = parseInt(stock) || 0;
    if (stockVal <= 0) {
       playErrorBuzz();
       alert("عذراً، هذا المنتج نافذ من المخزن حالياً.");
       return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === id);
      const currentQty = existing ? existing.qty : 0;
      
      if (currentQty + qtyToAdd > stockVal) {
          playErrorBuzz();
          alert(`عذراً، الكمية المطلوبة تتجاوز المخزون المتاح. المتبقي: ${stockVal - currentQty}`);
          return prevCart;
      }

      playSuccessBeep();
      showToast(lang === 'ar' ? `تمت إضافة ${name} للسلة` : `${name} added to cart`);
      
      let newCart;
      if (existing) {
          newCart = prevCart.map((item) => item.id === id ? { ...item, qty: item.qty + qtyToAdd } : item);
      } else {
          newCart = [...prevCart, { id, name, price, image, qty: qtyToAdd, enableWholesale, discount10, discount20 }];
      }
      
      localStorage.setItem('msa_store_cart', JSON.stringify(newCart));
      localStorage.setItem('msa_store_cart_time', Date.now().toString());
      
      return newCart;
    });
  }, [playErrorBuzz, playSuccessBeep, showToast, lang]);

  const updateQty = useCallback((id, delta) => {
    playSynthSound(1000, 'triangle', 0.05);
    setCart((prevCart) => {
       const newCart = prevCart.map((item) => {
         if (item.id === id) return { ...item, qty: (parseInt(item.qty) || 0) + delta };
         return item;
       }).filter((item) => item.qty > 0);
       
       localStorage.setItem('msa_store_cart', JSON.stringify(newCart));
       localStorage.setItem('msa_store_cart_time', Date.now().toString());
       return newCart;
    });
  }, [playSynthSound]);

  const setItemQty = (id, newQty) => {
    if (newQty === '') {
       setCart(prev => {
          const newCart = prev.map(item => item.id === id ? { ...item, qty: '' } : item);
          localStorage.setItem('msa_store_cart', JSON.stringify(newCart));
          localStorage.setItem('msa_store_cart_time', Date.now().toString());
          return newCart;
       });
       return;
    }
    const val = parseInt(newQty, 10);
    if (isNaN(val) || val < 0) return;
    
    if (val === 0) {
       setCart(prev => {
          const newCart = prev.filter(item => item.id !== id);
          localStorage.setItem('msa_store_cart', JSON.stringify(newCart));
          localStorage.setItem('msa_store_cart_time', Date.now().toString());
          return newCart;
       });
    }
    else { 
       playSynthSound(1000, 'triangle', 0.05); 
       setCart(prev => {
          const newCart = prev.map(item => item.id === id ? { ...item, qty: val } : item);
          localStorage.setItem('msa_store_cart', JSON.stringify(newCart));
          localStorage.setItem('msa_store_cart_time', Date.now().toString());
          return newCart;
       });
    }
  };

const { subtotal, autoDiscount, rawTotal, wholesaleSavings } = useMemo(() => {
      let raw = 0;
      let wSavings = 0; 

      cart.forEach((item) => {
          let effectivePrice = Number(item.price) || 0;
          const originalPrice = effectivePrice;
          const qty = parseInt(item.qty) || 0;
          
          if (item.enableWholesale) {
              const safeDiscount10 = item.discount10 !== '' ? Number(item.discount10) : (originalPrice * 0.10);
              const safeDiscount20 = item.discount20 !== '' ? Number(item.discount20) : (originalPrice * 0.15);
              
              if (qty >= 20) effectivePrice = Math.max(25, effectivePrice - safeDiscount20);
              else if (qty >= 10) effectivePrice = Math.max(25, effectivePrice - safeDiscount10);
          }
          
          raw += (effectivePrice * qty);
          wSavings += ((originalPrice - effectivePrice) * qty); // إضافة الفارق كخصم جملة
      });

      let discount = 0;
      if (raw >= 10000) {
          const tensCount = Math.floor(raw / 10000);
          discount = (tensCount * 500);  
      }
      
      return { subtotal: raw - discount, autoDiscount: discount, rawTotal: raw, wholesaleSavings: wSavings };
  }, [cart]);

  const totalQty = useMemo(() => cart.reduce((acc, item) => acc + (parseInt(item.qty) || 0), 0), [cart]);
  
const activeGov = useMemo(() => deliveryLocations.find(g => g.id === selectedGovId) || { price: 0, time: '', name: '' }, [deliveryLocations, selectedGovId]);
  
  const currentDeliveryFee = rawTotal >= 100000 ? 0 : (Number(activeGov.price) || 0);

  const deliverySavings = rawTotal >= 100000 && activeGov ? (Number(activeGov.price) || 0) : 0;
  const totalCumulativeDiscount = (wholesaleSavings || 0) + (autoDiscount || 0) + deliverySavings;

  const handleCheckout = async () => {
    const finalCart = cart.map(item => ({...item, qty: parseInt(item.qty) || 1})).filter(item => item.qty > 0);

    if (finalCart.length === 0) { alert(lang === 'ar' ? 'سلة المشتريات فارغة حالياً!' : 'Cart is empty!'); return; }
    if(!customerName || !customerPhone || !selectedGovId || !detailedAddress) {
        alert(lang === 'ar' ? 'الرجاء إكمال جميع بيانات المستلم الأساسية!' : 'Please fill all required recipient info!');
        return;
    }
    
const phoneClean = customerPhone.replace(/\s+/g, '');
    
    const iraqiPhoneRegex = /^07[3-9][0-9]{8}$/;
    
    if (!iraqiPhoneRegex.test(phoneClean)) {
        alert(lang === 'ar' ? 'الرجاء إدخال رقم هاتف صحيح (مثال: 07760599953)' : 'Please enter a valid phone number.');
        return;
    }

    if (customerName.trim().length < 3 || !/[a-zA-Zأ-ي]/.test(customerName)) {
        alert(lang === 'ar' ? 'الرجاء إدخال اسم مستلم حقيقي.' : 'Please enter a valid name.');
        return;
    }
    let priceChanged = false;
    const validatedCart = finalCart.map(cartItem => {
        const liveProduct = products.find(p => p.id === cartItem.id);
        if (liveProduct && Number(liveProduct.price) !== Number(cartItem.price)) {
            priceChanged = true;
            return { ...cartItem, price: Number(liveProduct.price) };
        }
        return cartItem;
    });

    if (priceChanged) {
        alert(lang === 'ar' ? 'تنبيه: تم تحديث أسعار بعض المنتجات في سلتك بناءً على أحدث تغييرات المتجر. يرجى مراجعة السعر الإجمالي الجديد قبل تأكيد الطلب.' : 'Some prices in your cart were updated based on the latest store prices. Please review your total.');
        
        setCart(validatedCart);
        localStorage.setItem('msa_store_cart', JSON.stringify(validatedCart));
        return; 
    }
    // ----------------------------------------------------------------
    const payloadData = {
      userId: user && user.uid ? String(user.uid) : "GUEST_USER",
      customerName: String(customerName || "غير محدد"),
      customerPhone: String(customerPhone || "غير محدد"),
      customerPhone2: String(customerPhone2 || ""),
      location: String(`${activeGov.name || ''} - ${detailedAddress || ''}`),
      governorate: String(activeGov.name || ''),
      expectedTime: String(activeGov.time || ''),
      items: finalCart.map(item => {
          let effectivePrice = Number(item.price) || 0;
          if (item.enableWholesale) {
              if (item.qty >= 20) effectivePrice = Math.max(0, effectivePrice - (Number(item.discount20) || 500));
              else if (item.qty >= 10) effectivePrice = Math.max(0, effectivePrice - (Number(item.discount10) || 250));
          }
          return { id: String(item.id || ''), name: String(item.name || ''), price: Number(effectivePrice) || 0, originalPrice: Number(item.price) || 0, image: String(item.image || ''), qty: Number(item.qty) || 1 };
      }),
      subtotalAmount: Number(subtotal) || 0,
      discountApplied: autoDiscount > 0 ? autoDiscount : 0,
      deliveryFee: Number(currentDeliveryFee) || 0,
      totalAmount: (Number(subtotal) || 0) + (Number(currentDeliveryFee) || 0),
      status: 'pending',
      timestamp: new Date().toISOString()
    };
setIsCheckingOut(true); 

    try {
      const docRef = await addDoc(collection(db, "orders"), payloadData);
      
      // حفظ نسخة كاملة من الطلب في صفحة الزبون (localStorage)
      const newSavedOrder = { id: docRef.id, ...payloadData };
      setMyOrders(prev => {
        const updated = [newSavedOrder, ...prev];
        localStorage.setItem('msa_my_orders', JSON.stringify(updated));
        return updated;
      });
      
      if (!user || user.uid === "GUEST_USER") {
          const guestOrders = JSON.parse(localStorage.getItem('msa_guest_orders') || '[]');
          guestOrders.push(docRef.id);
          localStorage.setItem('msa_guest_orders', JSON.stringify(guestOrders));
      }

      try {
        if (user && user.uid && user.uid !== "GUEST_USER") {
          const userDataRef = doc(db, "users", user.uid);
          await setDoc(userDataRef, { phone: customerPhone, phone2: customerPhone2, address: detailedAddress, govId: selectedGovId }, { merge: true });
        }
      } catch (errUser) {}

try {
        for (const item of finalCart) {
            const prodRef = doc(db, "products", String(item.id));

            await updateDoc(prodRef, { 
                stock: increment(-item.qty), 
                sales: increment(item.qty) 
            });
        }
      } catch (errStock) {
          console.error("خطأ في تحديث المخزون:", errStock);
      }

      alert(lang === 'ar' ? `تم استلام طلبك بنجاح! سيتم التوصيل خلال: ${activeGov.time || 'يحدد لاحقاً'}` : `Order received successfully!`);
      setCart([]);
      localStorage.removeItem('msa_store_cart');
      localStorage.removeItem('msa_store_cart_time');
      safeCloseModal(setIsCartOpen, false); 
      fetchProducts();
} catch (errOrder) {
      alert("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً.");
    } finally {
      // إيقاف حالة التحميل
      setIsCheckingOut(false);
    }
  };

  const handleSaveProduct = async () => {
    if(!newProdName || !newProdPrice) { alert("الرجاء إدخال اسم وسعر المنتج على الأقل!"); return; }
    if(newProdImages.length > 10) { alert("الحد الأقصى المسموح به هو 10 صور للمنتج الواحد."); return; }
    playSuccessBeep();

    try {
      if (editProdId) {
        const productRef = doc(db, "products", String(editProdId));
        const updatedData = {
          name: newProdName, price: parseInt(newProdPrice), stock: parseInt(newProdStock) || 0, orderIndex: newProdOrderIndex !== '' ? parseInt(newProdOrderIndex) : 999, category: newProdCategory || '', chip: newProdChip || 'NEW MCU', code: newProdCode || 'GENERIC', desc: newProdDesc || 'منتج معدّل.', img: newProdImages.length > 0 ? newProdImages[0] : (newProdImg || products.find(p => p.id === editProdId).img), images: newProdImages, compatLink: newProdCompatLink || '', compatProdIds: newProdCompatIds || [], libLink: newProdLibLink || '', codeSnippet: newProdCodeSnippet || '', enableWholesale: newProdEnableWholesale || false, discount10: newProdDiscount10 !== '' ? parseInt(newProdDiscount10) : 250, discount20: newProdDiscount20 !== '' ? parseInt(newProdDiscount20) : 500, santaHat: newProdSantaHat, ...(parseInt(newProdStock) > 0 ? { restockRequests: 0 } : {})
        };
        await updateDoc(productRef, updatedData);
        setProducts(products.map(p => p.id === editProdId ? { ...p, ...updatedData } : p));
        alert('تم حفظ التعديلات في السحابة بنجاح!');
      } else {
        const newP = {
          name: newProdName, price: parseInt(newProdPrice), stock: parseInt(newProdStock) || 0, sales: 0, orderIndex: newProdOrderIndex !== '' ? parseInt(newProdOrderIndex) : 999, category: newProdCategory || '', chip: newProdChip || 'NEW MCU', code: newProdCode || 'GENERIC', desc: newProdDesc || 'منتج مضاف حديثاً بواسطة لوحة تحكم الإدارة المتقدمة.', img: newProdImages.length > 0 ? newProdImages[0] : (newProdImg || 'http://googleusercontent.com/image_collection/image_retrieval/10232467606554598834_0'), images: newProdImages, compatLink: newProdCompatLink || '', compatProdIds: newProdCompatIds || [], libLink: newProdLibLink || '', codeSnippet: newProdCodeSnippet || '', enableWholesale: newProdEnableWholesale || false, discount10: newProdDiscount10 !== '' ? parseInt(newProdDiscount10) : 250, discount20: newProdDiscount20 !== '' ? parseInt(newProdDiscount20) : 500, santaHat: newProdSantaHat, restockRequests: 0
        };
        const docRef = await addDoc(collection(db, "products"), newP);
        setProducts([...products, { id: docRef.id, ...newP }]);
        alert('تم حفظ القطعة في قاعدة البيانات السحابية الدائمة!');
      }

      setNewProdName(''); setNewProdPrice(''); setNewProdImg(''); setNewProdDesc(''); setNewProdStock(''); setNewProdOrderIndex(''); setNewProdCategory(''); setNewProdChip(''); setNewProdCode(''); setNewProdImages([]); setNewProdCompatLink(''); setNewProdCompatIds([]); setNewProdLibLink(''); setNewProdCodeSnippet(''); setNewProdEnableWholesale(false); setNewProdDiscount10(''); setNewProdDiscount20(''); setNewProdSantaHat(defaultHatConfig); setEditProdId(null);
    } catch (error) {
      playErrorBuzz();
      alert("حدث خطأ أثناء حفظ المنتج في قاعدة البيانات. تأكد من صلاحيات الإدارة.");
    }
  };

  const handleEditClick = (prod) => {
    setNewProdName(prod.name); setNewProdPrice(prod.price); setNewProdImg(prod.img); setNewProdDesc(prod.desc || ''); setNewProdStock(prod.stock || ''); setNewProdOrderIndex(prod.orderIndex !== undefined ? prod.orderIndex : ''); setNewProdCategory(prod.category || ''); setNewProdChip(prod.chip || ''); setNewProdCode(prod.code || ''); setNewProdImages(prod.images || (prod.img ? [prod.img] : [])); setNewProdCompatLink(prod.compatLink || ''); setNewProdCompatIds(prod.compatProdIds || (prod.compatProdId ? [prod.compatProdId] : [])); setNewProdLibLink(prod.libLink || ''); setNewProdCodeSnippet(prod.codeSnippet || ''); setNewProdEnableWholesale(prod.enableWholesale || false); setNewProdDiscount10(prod.discount10 !== undefined ? prod.discount10 : 250); setNewProdDiscount20(prod.discount20 !== undefined ? prod.discount20 : 500); setNewProdSantaHat(prod.santaHat || defaultHatConfig); setEditProdId(prod.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    if(window.confirm("هل أنت متأكد من حذف هذه القطعة بشكل نهائي من قاعدة البيانات؟")) {
      try {
        playErrorBuzz();
        await deleteDoc(doc(db, "products", String(id)));
        setProducts(products.filter(p => p.id !== id));
      } catch (error) { alert("حدث خطأ أثناء محاولة الحذف من السحابة."); }
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      playErrorBuzz();
      await deleteDoc(doc(db, "orders", String(orderId)));
      setOrders(orders.filter(o => o.id !== orderId));
    } catch (error) { alert("حدث خطأ أثناء محاولة حذف الطلب."); }
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeText(deferredSearchQuery);
    return products.filter(prod => {
      const normName = normalizeText(prod.name);
      const normDesc = normalizeText(prod.desc);
      const normCat = normalizeText(prod.category);
      const normChip = normalizeText(prod.chip);
      const normCode = normalizeText(prod.code);
      const priceStr = prod.price ? prod.price.toString() : '';

      const matchSearch = normalizedQuery === '' || normName.includes(normalizedQuery) || normDesc.includes(normalizedQuery) || normCat.includes(normalizedQuery) || normChip.includes(normalizedQuery) || normCode.includes(normalizedQuery) || priceStr.includes(normalizedQuery);

      let matchCat = true;
      if (selectedCatFilter !== '') {
          matchCat = prod.category === selectedCatFilter;
      }

      return matchSearch && matchCat;
    }).sort((a, b) => {
       const isProjA = a.category === 'ادوات مشروع' ? 1 : 0;
       const isProjB = b.category === 'ادوات مشروع' ? 1 : 0;
       if (isProjA !== isProjB) return isProjA - isProjB;

       const indexA = a.orderIndex !== undefined && a.orderIndex !== null && a.orderIndex !== '' ? parseInt(a.orderIndex) : 999;
       const indexB = b.orderIndex !== undefined && b.orderIndex !== null && b.orderIndex !== '' ? parseInt(b.orderIndex) : 999;
       return indexA - indexB;
    });
  }, [products, deferredSearchQuery, selectedCatFilter]);

  const handleModalQtyChange = (delta, availableStock) => {
    const newVal = modalQty + delta;
    if (newVal > availableStock) {
        setModalQtyWarning('المنتج نفذ لحد هذه القيمة!');
        playErrorBuzz();
        setTimeout(() => setModalQtyWarning(''), 3000);
        return;
    }
    if (newVal >= 1) { setModalQty(newVal); setModalQtyWarning(''); }
  };

  const handleProductSelect = useCallback((prod) => {
    safeOpenModal(setSelectedProduct, prod); 
    setActiveImageIndex(0); setModalTab('compat'); setModalQty(1); setModalQtyWarning(''); playSynthSound(800, 'sine', 0.1);
  }, [playSynthSound, safeOpenModal]);

  const handleAddToCartCard = useCallback((prod) => {
    addToCart(prod.id, prod.name, prod.price, prod.images && prod.images.length > 0 ? prod.images[0] : prod.img, prod.stock, 1, prod.enableWholesale, prod.discount10, prod.discount20);
  }, [addToCart]);

  const handleProjectsClick = useCallback(() => {
      if (projectsFetchTimerRef.current) clearTimeout(projectsFetchTimerRef.current);
      fetchProjectsData(); 
      safeCloseModal(setIsSideMenuOpen, false); 
      setTimeout(() => safeOpenModal(setIsProjectsModalOpen, true), 100);
      playSynthSound(600, 'sine', 0.1);
  }, [fetchProjectsData, playSynthSound, safeCloseModal, safeOpenModal]);

  const observer = useRef();
  const lastElementRef = useCallback(node => {
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && displayCount < filteredProducts.length) {
        setDisplayCount(prev => prev + 20);
      }
    }, { rootMargin: '300px' });
    if (node) observer.current.observe(node);
  }, [displayCount, filteredProducts.length]);
const cartItemsMap = useMemo(() => {
    const map = new Map();
    cart.forEach(item => map.set(item.id, item.qty));
    return map;
  }, [cart]);
return (
<div className={`relative min-h-[100dvh] font-sans overflow-x-hidden select-none antialiased transition-colors duration-500 flex flex-col w-full pb-20 md:pb-0 ${isDarkMode ? 'text-gray-100' : 'text-slate-800'}`} style={{ backgroundColor: isDarkMode ? (isDesktop ? 'transparent' : '#0f172a') : '#f4f7f6' }} dir={lang === 'en' ? 'ltr' : 'rtl'}>      
<style>{`
          .custom-cursor {
              width: 30px;
              height: 30px;
              border: 1px solid rgba(20, 184, 166, 0.6);
              border-radius: 50%;
              position: fixed;
              pointer-events: none;
              z-index: 99999;
              transition: width 0.3s, height 0.3s, background-color 0.3s, border-color 0.3s;
              transform: translate(-50%, -50%);
              left: 50%;
              top: 50%;
          }
          .custom-cursor-dot {
              width: 6px;
              height: 6px;
              background-color: #14b8a6;
              border-radius: 50%;
              position: fixed;
              pointer-events: none;
              z-index: 99999;
              transform: translate(-50%, -50%);
              left: 50%;
              top: 50%;
          }
          body.hover-state .custom-cursor {
              width: 50px;
              height: 50px;
              background-color: rgba(20, 184, 166, 0.1);
              border-color: #14b8a6;
          }
          .cart-pro-scrollbar::-webkit-scrollbar { width: 5px; }
          .cart-pro-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .cart-pro-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 184, 166, 0.3); border-radius: 10px; }
          .cart-pro-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 184, 166, 0.8); }
      `}</style>
      
{isDesktop && isDarkMode ? (
         <ParticlesBackground theme={bgTheme} />
      ) : (
         <div className={`fixed inset-0 z-0 pointer-events-none ${isDarkMode ? 'bg-gradient-to-br from-[#0f172a] via-[#0b1221] to-[#080d16]' : 'bg-gradient-to-br from-[#f4f7f6] via-[#e2e8f0] to-[#f8fafc]'}`}></div>
      )}

      <div ref={cursorOuterRef} className="custom-cursor hidden md:block"></div>
      <div ref={cursorInnerRef} className="custom-cursor-dot hidden md:block"></div>

      <header className={`border-b fixed top-0 left-0 right-0 z-50 px-2 sm:px-6 py-2 sm:py-3 backdrop-blur-md transition-colors duration-500 shadow-lg ${isDarkMode ? 'border-teal-500/20 bg-slate-900/90' : 'border-teal-200 bg-white/90 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center w-full gap-y-2">
          
          <div className="flex flex-row items-center gap-2 sm:gap-3 flex-shrink-0" style={{ direction: 'ltr' }}>
            <div className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all bg-teal-500/10 border-teal-500/60 shadow-[0_0_15px_rgba(20,184,166,0.3)] animate-deep-pulse">
              <i className="fas fa-microchip text-xl text-teal-400"></i>
            </div>
            
            <button 
              onClick={() => safeOpenModal(setIsSideMenuOpen, true)} 
              onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
              className={`hidden md:flex items-center gap-2 px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-sm ${isDarkMode ? 'text-teal-400 bg-teal-500/10 border border-teal-500/30 hover:bg-teal-500 hover:text-slate-900' : 'text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-500 hover:text-white'}`}
            >
              <i className="fas fa-bars text-lg"></i> <span className={`font-mono text-xs font-bold tracking-widest hidden sm:inline`}>{t.menu}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-4 flex-wrap justify-end">
            <a 
              href="https://wa.me/9647760599953" 
              target="_blank" 
              rel="noopener noreferrer"
              onMouseEnter={handleMouseEnterInteractive} 
              onMouseLeave={handleMouseLeaveInteractive}
              className="flex w-8 h-8 sm:w-10 sm:h-10 md:w-auto md:px-4 md:py-2 items-center justify-center rounded-full font-bold transition-all shadow-md bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:scale-105 shrink-0"
              title={t.whatsappSupport}
            >
              <i className="fab fa-whatsapp text-sm sm:text-lg"></i> 
              <span className="hidden md:inline font-mono text-xs mx-2">{t.whatsappSupport}</span>
            </a>
            <button
              onClick={() => { setIsDarkMode(!isDarkMode); playSynthSound(isDarkMode ? 800 : 400, 'sine', 0.1); }}
              onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
              className={`hidden md:flex w-8 h-8 sm:w-10 sm:h-10 items-center justify-center rounded-full transition-all shadow-md ${isDarkMode ? 'bg-slate-800 text-yellow-400 border border-slate-700 hover:bg-slate-700' : 'bg-teal-50 text-teal-600 border border-teal-200 hover:bg-teal-100 hover:scale-105'}`}
              title={isDarkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
            >
              <i className={`fas ${isDarkMode ? 'fa-moon' : 'fa-sun'} text-sm sm:text-lg`}></i>
            </button>

            <div className={`flex items-center rounded-full p-1 backdrop-blur-sm shadow-inner border ${isDarkMode ? 'bg-slate-900/80 border-teal-500/30' : 'bg-slate-100 border-teal-200'}`}>
              <button type="button" onClick={() => setLang('ar')} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-8 h-8 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-bold transition-all ${lang === 'ar' ? 'bg-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-teal-500'}`}>AR</button>
              <button type="button" onClick={() => setLang('ku')} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-8 h-8 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-bold transition-all ${lang === 'ku' ? 'bg-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-teal-500'}`}>KU</button>
              <button type="button" onClick={() => setLang('en')} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-8 h-8 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-bold transition-all ${lang === 'en' ? 'bg-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-teal-500'}`}>EN</button>
            </div>

            {user && user.uid === ADMIN_UID && (
              <div className="flex items-center gap-2">
                 <button 
                   type="button"
                   onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                   onClick={() => { playSynthSound(900, 'sine', 0.1); setIsAdminMode(!isAdminMode); }}
                   className="w-10 h-10 sm:w-auto sm:px-4 sm:py-2 bg-red-600/20 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-full font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
                   title={isAdminMode ? t.adminLeave : t.adminLogin}
                 >
                   <i className={`fas ${isAdminMode ? 'fa-sign-out-alt' : 'fa-user-shield'} text-sm`}></i> 
                   <span className="hidden sm:inline font-mono text-xs">{isAdminMode ? t.adminLeave : t.adminLogin}</span>
                 </button>
              </div>
            )}

            {user ? (
              <div className={`hidden md:flex items-center gap-1 sm:gap-2 rounded-full p-1 sm:px-2 shadow-inner border ${isDarkMode ? 'bg-slate-900/80 border-teal-500/30' : 'bg-slate-100 border-teal-200'}`}>
                <img 
                   src={user?.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                   onError={(e) => { e.currentTarget.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'; }} 
                   alt="pfp" 
                   className="w-8 h-8 rounded-full border border-teal-400 object-cover" 
                />
                <span className={`hidden lg:inline text-xs font-bold ${isDarkMode ? 'text-gray-200' : 'text-slate-700'}`}>{user.name}</span>
                <button type="button" onClick={handleLogout} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-500/20 rounded-full transition-colors" title={t.adminLeave}>
                   <i className="fas fa-power-off"></i>
                </button>
              </div>
            ) : (
              <button type="button" onClick={handleGoogleLogin} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`hidden md:flex w-10 h-10 sm:w-auto sm:px-4 sm:py-2 items-center justify-center rounded-full font-bold transition-all shadow-md bg-gradient-to-r from-teal-500 to-emerald-500 text-white`}>
                <i className="fab fa-google text-sm"></i> <span className="hidden sm:inline font-mono text-xs mx-2">{t.cloudLogin}</span>
              </button>
            )}

            <button type="button" onClick={() => { safeOpenModal(setIsCartOpen, true); playSynthSound(800, 'sine', 0.1); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`hidden md:flex relative items-center justify-center w-10 h-10 sm:w-auto sm:px-5 sm:py-2 rounded-full transition-all shadow-[0_0_15px_rgba(20,184,166,0.5)] bg-teal-500 text-white hover:bg-teal-400 hover:scale-105 flex-shrink-0`}>
              <i className={`fas fa-shopping-cart text-lg`}></i>
              <span className="font-mono text-sm hidden sm:inline font-bold ml-2 mr-2">{totalQty.toString().padStart(2, '0')}</span>
              <span className={`absolute -top-1.5 -right-1.5 w-6 h-6 font-mono text-xs font-bold rounded-full flex items-center justify-center shadow-lg bg-red-600 text-white border-2 ${isDarkMode ? 'border-[#0f172a]' : 'border-white'}`}>{totalQty}</span>
            </button>
          </div>
        </div>
      </header>

      {!isAdminMode && (
        <div className={`md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl border-t flex justify-around items-center px-2 py-2 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.1)] transition-colors duration-500 ${isDarkMode ? 'bg-slate-900/95 border-teal-500/20' : 'bg-white/95 border-teal-200'}`}>
            <button onClick={() => safeOpenModal(setIsSideMenuOpen, true)} className={`flex flex-col items-center p-2 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-teal-400' : 'text-slate-500 hover:text-teal-600'}`}>
                <i className="fas fa-bars text-xl mb-1"></i>
                <span className="text-[10px] font-bold">{t.menu}</span>
            </button>

            <button onClick={() => document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' })} className={`flex flex-col items-center p-2 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-teal-400' : 'text-slate-500 hover:text-teal-600'}`}>
                <i className="fa-solid fa-store text-xl mb-1"></i>
                <span className="text-[10px] font-bold">الكتالوج</span>
            </button>

            <button onClick={() => { safeOpenModal(setIsCartOpen, true); playSynthSound(800, 'sine', 0.1); }} className="relative flex flex-col items-center p-2 -mt-6">
                <div className="w-14 h-14 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-full flex items-center justify-center shadow-[0_5px_20px_rgba(20,184,166,0.4)] border-4 border-transparent bg-clip-padding" style={{boxShadow: isDarkMode ? '0 0 0 4px #0f172a' : '0 0 0 4px #f4f7f6'}}>
                    <i className="fas fa-shopping-cart text-xl"></i>
                    {totalQty > 0 && (
                        <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md animate-bounce border-2 border-white dark:border-[#0f172a]">{totalQty}</span>
                    )}
                </div>
                <span className={`text-[10px] font-bold mt-1 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>{t.cart}</span>
            </button>

            <button onClick={() => { setIsDarkMode(!isDarkMode); playSynthSound(isDarkMode ? 800 : 400, 'sine', 0.1); }} className={`flex flex-col items-center p-2 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-yellow-400' : 'text-slate-500 hover:text-teal-600'}`}>
                <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-xl mb-1`}></i>
                <span className="text-[10px] font-bold">{isDarkMode ? 'فاتح' : 'داكن'}</span>
            </button>

            {user ? (
               <button onClick={handleLogout} className={`flex flex-col items-center p-2 transition-colors ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>
                   <img src={user?.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} onError={(e) => { e.currentTarget.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'; }} alt="pfp" className="w-6 h-6 rounded-full border border-teal-400 object-cover mb-0.5" />
                   <span className="text-[10px] font-bold">خروج</span>
               </button>
            ) : (
               <button onClick={handleGoogleLogin} className={`flex flex-col items-center p-2 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-teal-400' : 'text-slate-500 hover:text-teal-600'}`}>
                   <i className={`fas fa-user text-xl mb-1`}></i>
                   <span className="text-[10px] font-bold">دخول</span>
               </button>
            )}
        </div>
      )}

      <div className={`fixed inset-y-0 ${lang === 'en' ? 'left-0' : 'right-0'} w-72 shadow-[0_0_30px_rgba(0,0,0,0.8)] z-[100] transform transition-transform duration-300 flex flex-col ${isSideMenuOpen ? 'translate-x-0' : (lang === 'en' ? '-translate-x-full' : 'translate-x-full')} ${isDarkMode ? 'bg-[#1e293b] border-teal-500/20' : 'bg-white border-teal-200'}`}>
        <div className={`p-5 border-b flex justify-between items-center ${isDarkMode ? 'border-teal-500/20 bg-slate-900/50' : 'border-teal-100 bg-slate-50'}`}>
          <h3 className={`font-bold text-lg flex items-center gap-2 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}><i className="fas fa-list-ul"></i> {t.menu}</h3>
          <button type="button" onClick={() => { safeCloseModal(setIsSideMenuOpen, false); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${isDarkMode ? 'border-teal-500/20 text-teal-400 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30' : 'border-teal-200 text-teal-600 hover:bg-red-50 hover:text-red-500 hover:border-red-200'}`}>
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>
        
        <div className="p-5 flex flex-col gap-4 flex-grow overflow-y-auto custom-scrollbar pb-24 md:pb-5">
          
          <button onClick={() => { safeCloseModal(setIsSideMenuOpen, false); setTimeout(() => safeOpenModal(setIsMyOrdersOpen, true), 100); playSynthSound(600, 'sine', 0.1); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full flex items-center justify-between p-4 rounded-xl font-bold shadow-md hover:scale-105 transition-all ${isDarkMode ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-slate-900' : 'bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-500 hover:text-white'}`}>
            <div className="flex items-center gap-4">
              <i className="fa-solid fa-bag-shopping text-2xl"></i> 
              <span className="text-sm">{t.myOrders}</span>
            </div>
            {myOrders.length > 0 && (
              <span className="bg-emerald-500 text-white text-xs font-mono px-2 py-0.5 rounded-full">
                {myOrders.length}
              </span>
            )}
          </button>

          <button onClick={handleProjectsClick} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full flex items-center gap-4 p-4 rounded-xl font-bold shadow-md hover:scale-105 transition-all ${isDarkMode ? 'bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500 hover:text-slate-900' : 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-500 hover:text-white'}`}>
            <i className="fa-solid fa-diagram-project text-2xl"></i> 
            <span className="text-sm">{t.projects}</span>
          </button>

          <button onClick={() => { handleInstallApp(); safeCloseModal(setIsSideMenuOpen, false); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full flex items-center gap-4 p-4 rounded-xl font-bold shadow-md hover:scale-105 transition-all ${isDarkMode ? 'bg-teal-500/10 border-teal-500/30 text-teal-400 hover:bg-teal-500 hover:text-slate-900' : 'bg-teal-50 border-teal-200 text-teal-600 hover:bg-teal-500 hover:text-white'}`}>
            <i className="fas fa-download text-2xl"></i> 
            <span className="text-sm">{t.installApp}</span>
          </button>
          
          {externalLinks.map(link => (
            <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full flex items-center gap-4 p-4 rounded-xl font-bold shadow-md hover:scale-105 transition-all ${isDarkMode ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500 hover:text-slate-900' : 'bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-500 hover:text-white'}`}>
               <i className="fa-solid fa-arrow-up-right-from-square text-2xl"></i>
               <span className="text-sm">{link.title}</span>
            </a>
          ))}

          <div className={`mt-auto pt-4 border-t ${isDarkMode ? 'border-teal-500/20' : 'border-teal-100'}`}>
             <button onClick={() => { alert('الحمد لله الذي علّم بالقلم، والشكر موصول لرسوله الأعظم وعترته الطاهرة، ينابيع الحكمة وأصل كل علم، من أشرقت بأنوار معارفهم عقول البشر، وقامت على فيض علومهم حضارات الأمم'); safeCloseModal(setIsSideMenuOpen, false); playSynthSound(600, 'sine', 0.1); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full flex items-center gap-4 p-4 rounded-xl font-bold shadow-md hover:scale-105 transition-all ${isDarkMode ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500 hover:text-slate-900' : 'bg-yellow-50 border-yellow-200 text-yellow-600 hover:bg-yellow-500 hover:text-white'}`}>
                <i className="fa-solid fa-hands-praying text-2xl"></i>
                <span className="text-sm">شكرا</span>
             </button>
          </div>
        </div>
      </div>
      
      {isSideMenuOpen && (
        <div onClick={() => { safeCloseModal(setIsSideMenuOpen, false); }} className={`fixed inset-0 z-[90] transition-opacity ${isDarkMode ? 'bg-slate-900/80 backdrop-blur-sm' : 'bg-slate-800/40 backdrop-blur-sm'}`}></div>
      )}

      {isAdminMode && user?.uid === ADMIN_UID ? (
        <div className="relative z-10">
          <Suspense fallback={<div className="flex-grow flex items-center justify-center min-h-screen text-teal-500 font-bold animate-pulse text-xl"><i className="fas fa-spinner fa-spin ml-2"></i> جاري تحميل بيئة الإدارة السريعة...</div>}>
              <AdminPanel 
              products={products} setProducts={setProducts}
              handleSaveProduct={handleSaveProduct} handleDeleteProduct={handleDeleteProduct} handleEditClick={handleEditClick}
              newProdName={newProdName} setNewProdName={setNewProdName}
              newProdPrice={newProdPrice} setNewProdPrice={setNewProdPrice}
              newProdImg={newProdImg} setNewProdImg={setNewProdImg}
              newProdDesc={newProdDesc} setNewProdDesc={setNewProdDesc} 
              newProdImages={newProdImages} setNewProdImages={setNewProdImages} 
              newProdStock={newProdStock} setNewProdStock={setNewProdStock} 
              newProdOrderIndex={newProdOrderIndex} setNewProdOrderIndex={setNewProdOrderIndex}
              newProdCategory={newProdCategory} setNewProdCategory={setNewProdCategory}
              categories={categories}
              handleAddCategory={handleAddCategory}
              handleDeleteCategory={handleDeleteCategory}
              handleEditCategory={handleEditCategory}
              newProdChip={newProdChip} setNewProdChip={setNewProdChip}
              newProdCode={newProdCode} setNewProdCode={setNewProdCode}
              
              newProdCompatLink={newProdCompatLink} setNewProdCompatLink={setNewProdCompatLink}
              newProdCompatIds={newProdCompatIds} setNewProdCompatIds={setNewProdCompatIds}
              newProdLibLink={newProdLibLink} setNewProdLibLink={setNewProdLibLink}
              newProdCodeSnippet={newProdCodeSnippet} setNewProdCodeSnippet={setNewProdCodeSnippet}
              
              newProdEnableWholesale={newProdEnableWholesale} setNewProdEnableWholesale={setNewProdEnableWholesale}
              newProdDiscount10={newProdDiscount10} setNewProdDiscount10={setNewProdDiscount10}
              newProdDiscount20={newProdDiscount20} setNewProdDiscount20={setNewProdDiscount20}

              projectsList={projectsList} setProjectsList={setProjectsList} fetchProjectsData={fetchProjectsData}
              
              externalLinks={externalLinks} setExternalLinks={setExternalLinks}

              editProdId={editProdId}
              orders={orders} fetchOrders={fetchOrders}
              handleDeleteOrder={handleDeleteOrder} 
              handleCancelOrder={handleCancelOrder}
              handleCompleteOrder={handleCompleteOrder} 
              visitorCount={visitorCount}
              handleResetVisitors={handleResetVisitors} 
              deliveryLocations={deliveryLocations} 
              setDeliveryLocations={setDeliveryLocations} 
              
              cartAnnouncement={cartAnnouncement}
              handleSaveCartAnnouncement={handleSaveCartAnnouncement}
              heroGreeting={heroGreeting}
              handleSaveHeroGreeting={handleSaveHeroGreeting}
              bgTheme={bgTheme}
              handleSaveBgTheme={handleSaveBgTheme}
              marqueeProductIds={marqueeProductIds}
              handleSaveMarqueeProducts={handleSaveMarqueeProducts}
              globalSantaHat={globalSantaHat}
              handleSaveGlobalSantaHat={handleSaveGlobalSantaHat}
              newProdSantaHat={newProdSantaHat}
              setNewProdSantaHat={setNewProdSantaHat}
              />
          </Suspense>
        </div>
      ) : (
        <div className="flex-grow flex flex-col w-full">
          <section className="relative z-10 min-h-auto flex flex-col justify-center items-center text-center px-4 sm:px-8 pt-24 pb-6 overflow-hidden">

            {heroGreeting && (
              <div className={`mb-2 px-5 py-1.5 rounded-full border backdrop-blur-md shadow-lg animate-pulse max-w-3xl ${isDarkMode ? 'bg-teal-500/10 border-teal-400/40 text-teal-300 shadow-teal-500/10' : 'bg-teal-50 border-teal-300 text-teal-800 shadow-sm'}`}>
                <p className="text-xs sm:text-sm md:text-base font-bold leading-relaxed whitespace-pre-wrap">
                  {heroGreeting}
                </p>
              </div>
            )}

<span dir="ltr" className="text-5xl sm:text-7xl font-bold tracking-tighter uppercase m-auto p-2 sm:p-4 leading-none text-[#4ef542]" style={{ textShadow: '0 0 25px rgba(78, 245, 66, 0.3)' }}>
   M <span className="text-[#ff8800]" style={{ textShadow: '0 0 25px rgba(255, 136, 0, 0.4)' }}>S</span> A
</span>

            <span className={`font-mono text-base sm:text-xl tracking-[0.04em] mb-2 animate-deep-pulse ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>{t.heroSub}</span>
            
            <h1 className="text-4xl md:text-7xl font-cairo-black uppercase leading-tight relative z-10 flex items-center justify-center flex-wrap">
              <span className={`scanline-text mx-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t.heroTitle1}</span> 
              <span className="robot-gradient-scanline mx-4 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
                  {t.heroTitle2}
              </span> 
              <span className={`scanline-text mx-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t.heroTitle3}</span>
            </h1>
            <p className={`max-w-xl m-auto p-3 sm:p-4 text-xs sm:text-base mb-1 font-medium ${isDarkMode ? 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]' : 'text-slate-700'}`}>
              {t.heroDesc}
            </p>
            <div ref={magneticContainerRef} className="p-2 sm:p-4 cursor-pointer">
              <button type="button" ref={magneticBtnRef} onClick={() => document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' })} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`relative px-7 py-3 sm:px-10 sm:py-4 border-2 rounded-full text-sm uppercase tracking-widest overflow-hidden group transition-all duration-300 shadow-xl backdrop-blur-md ${isDarkMode ? 'bg-slate-900/90 border-teal-400 text-teal-300 shadow-[0_6px_25px_rgba(0,0,0,0.55)] hover:border-teal-300 hover:text-slate-950' : 'bg-white/95 border-teal-600 text-teal-700 shadow-lg hover:text-white'}`}>
                <span className="relative z-10 font-black flex items-center gap-3 transition-colors duration-300">
                  <i className="fas fa-arrow-down animate-bounce"></i> {t.browseCat}
                </span>
                <div className="absolute inset-0 bg-teal-400 scale-y-0 origin-bottom group-hover:scale-y-100 transition-transform duration-300 ease-out z-0"></div>
              </button>
            </div>
          </section>

          <section className={`relative z-10 max-w-7xl mx-auto px-2 sm:px-4 py-4 border-t flex-grow w-full ${isDarkMode ? 'border-teal-500/10' : 'border-teal-200'}`} id="productsSection">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 px-2">
              <div>
                <h2 className={`text-2xl md:text-5xl font-extrabold tracking-tight mt-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t.catTitle}</h2>
              </div>
              <p className={`max-w-sm text-xs sm:text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>{t.catDesc}</p>
            </div>


<div className="mb-4 w-full px-2 flex gap-2">
              <div className="relative flex-grow">
                <div className={`absolute inset-y-0 ${lang === 'en' ? 'left-4' : 'right-4'} flex items-center pointer-events-none`}>
                  <i className={`fas fa-search ${isDarkMode ? 'text-teal-600' : 'text-teal-500'}`}></i>
                </div>
                <input 
                  type="text" 
                  placeholder={t.searchPlaceholder} 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                          e.target.blur(); 
                          const grid = document.getElementById('productsGrid');
                          if(grid) {
 
                             const y = grid.getBoundingClientRect().top + window.scrollY - 140;
                             window.scrollTo({top: y, behavior: 'smooth'});
                          }
                      }
                  }}
                  onMouseEnter={handleMouseEnterInteractive} 
                  onMouseLeave={handleMouseLeaveInteractive}
                  className={`w-full p-3 sm:p-4 ${lang === 'en' ? 'pl-12' : 'pr-12'} rounded-2xl text-xs sm:text-sm outline-none transition-all shadow-lg focus:ring-2 focus:ring-teal-300 ${isDarkMode ? 'border border-teal-500 bg-[#0f172a] text-white placeholder-gray-500 focus:border-teal-400' : 'border border-teal-200 bg-white text-slate-900 placeholder-slate-400 focus:border-teal-500 shadow-teal-500/10'}`}
                />
              </div>
              
              <button 
                  onClick={() => {
                      const grid = document.getElementById('productsGrid');
                      if(grid) {
                         const y = grid.getBoundingClientRect().top + window.scrollY - 140;
                         window.scrollTo({top: y, behavior: 'smooth'});
                      }
                  }}
                  onMouseEnter={handleMouseEnterInteractive} 
                  onMouseLeave={handleMouseLeaveInteractive}
                  className={`shrink-0 px-5 sm:px-8 rounded-2xl font-black text-xs sm:text-sm transition-all shadow-lg flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white hover:scale-105 hover:shadow-teal-500/40`}
              >
                  {lang === 'ar' ? 'بحث' : (lang === 'ku' ? 'گەڕان' : 'Search')}
              </button>
            </div>


            <div className="flex flex-col gap-4 mb-6 px-2 w-full max-w-full overflow-hidden">
                

                <div className="relative w-full">
<div className="flex flex-wrap justify-center items-center gap-2 pb-4 pt-1 w-full">                     
                       <button 
                          onClick={() => handleCategoryClickAndScroll('مشاريع')} 
                          onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                          className={`shrink-0 px-5 py-2.5 rounded-full font-mono text-xs border whitespace-nowrap transition-all shadow-md flex items-center gap-2 ${selectedCatFilter === ' مشاريع' ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold border-transparent shadow-[0_0_15px_rgba(16,185,129,0.5)] scale-105' : (isDarkMode ? 'bg-[#064e3b]/80 backdrop-blur-md text-green-400 border-green-500/30 hover:border-green-400 hover:text-green-300' : 'bg-green-50/80 backdrop-blur-md text-green-700 border-green-200 hover:border-green-400 hover:text-green-600')}`}
                       >
                          <i className="fab fa-whatsapp text-lg"></i> مشاريع
                       </button>

                       <button 
                          onClick={() => handleCategoryClickAndScroll('ادوات مشروع')} 
                          onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                          className={`shrink-0 px-5 py-2.5 rounded-full font-mono text-xs border whitespace-nowrap transition-all shadow-md flex items-center gap-2 ${selectedCatFilter === 'ادوات مشروع' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold border-transparent shadow-[0_0_15px_rgba(147,51,234,0.5)] scale-105' : (isDarkMode ? 'bg-[#1e1136]/80 backdrop-blur-md text-purple-400 border-purple-500/30 hover:border-purple-400 hover:text-purple-300' : 'bg-purple-50/80 backdrop-blur-md text-purple-700 border-purple-200 hover:border-purple-400 hover:text-purple-600')}`}
                       >
                          <i className="fa-solid fa-toolbox"></i> ادوات مشروع
                       </button>
                       <button 
                          onClick={() => handleCategoryClickAndScroll('')} 
                          onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                          className={`shrink-0 px-5 py-2.5 rounded-full font-mono text-xs border whitespace-nowrap transition-all shadow-sm ${selectedCatFilter === '' ? 'bg-teal-500 text-white font-bold border-teal-500' : (isDarkMode ? 'bg-slate-800/60 text-gray-300 border-teal-500/20 hover:border-teal-400' : 'bg-white/80 backdrop-blur-md text-slate-600 border-gray-200 hover:border-teal-400 hover:text-teal-600')}`}
                       >
                          All / الكل
                       </button>

                       {categories.map(c => {
                           if (c.name === 'ادوات مشروع' || c.name === 'مشاريع') return null; 
                           return (
                               <button 
                                  key={c.id} 
                                  onClick={() => handleCategoryClickAndScroll(c.name)} 
                                  onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                  className={`shrink-0 px-5 py-2.5 rounded-full font-mono text-xs border whitespace-nowrap transition-all shadow-sm ${selectedCatFilter === c.name ? 'bg-teal-500 text-white font-bold border-teal-500' : (isDarkMode ? 'bg-slate-800/60 text-gray-300 border-teal-500/20 hover:border-teal-400' : 'bg-white/80 backdrop-blur-md text-slate-600 border-gray-200 hover:border-teal-400 hover:text-teal-600')}`}
                               >
                                  {c.name}
                               </button>
                           );
                       })}
                    </div>
                </div>

                {marqueeProductIds.length > 0 && (() => {
                  const marqueeItems = marqueeProductIds
                    .map(id => products.find(p => p.id === id))
                    .filter(Boolean);
                  if (marqueeItems.length === 0) return null;

                  return (
                    <div className={`relative z-10 w-full overflow-hidden py-3 my-1 rounded-2xl border backdrop-blur-md ${isDarkMode ? 'bg-slate-900/80 border-teal-500/30' : 'bg-white/90 border-teal-200 shadow-sm'}`} dir="ltr">
                        className="animate-marquee flex items-center gap-4 px-2"
                        style={{ animationDuration: `${marqueeItems.length * 15.5}s` }}
                        {[...marqueeItems, ...marqueeItems].map((item, index) => (
                          <div
                            key={`${item.id}-${index}`}
                            onClick={() => handleProductSelect(item)}
                            dir="rtl"
                            className={`cursor-pointer flex items-center gap-3 px-4 py-2 rounded-2xl border shrink-0 transition-all hover:scale-105 ${isDarkMode ? 'bg-slate-800/80 border-teal-500/20 hover:border-teal-400' : 'bg-teal-50/60 border-teal-200 hover:border-teal-400'}`}
                          >
                            <div className="w-11 h-11 bg-white rounded-xl p-1 flex items-center justify-center shrink-0 border border-gray-200">
                              <img src={item.images?.[0] || item.img} alt={item.name} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                            </div>
                            <div className="flex flex-col">
                              <span className={`text-xs sm:text-sm font-bold whitespace-nowrap ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{item.name}</span>
                              <span className="text-[11px] font-mono font-bold text-teal-500">
                                {item.price?.toLocaleString()} {t.currency}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div className="flex justify-between items-center w-full px-1 border-b pb-4 mb-2 border-teal-500/10 dark:border-teal-500/20">
                    <div className={`text-xs font-mono font-bold ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                        <i className="fa-solid fa-microchip mr-1"></i> هل صليت على محمد وآل محمد
                    </div>
                    <div className={`flex items-center gap-1 border rounded-full p-1 shrink-0 shadow-sm ${isDarkMode ? 'bg-slate-800/80 backdrop-blur-md border-teal-500/30' : 'bg-white/80 backdrop-blur-md border-teal-200'}`}>
                        <button onClick={() => setViewMode('grid')} className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${viewMode === 'grid' ? 'bg-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-teal-500'}`} title="عرض شبكي">
                            <i className="fa-solid fa-border-all text-sm"></i>
                        </button>
                        <button onClick={() => setViewMode('list')} className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-teal-500'}`} title="عرض كقائمة">
                            <i className="fa-solid fa-list-ul text-sm"></i>
                        </button>
                    </div>
                </div>
            </div>


            <div id="productsGrid" className={`${viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6' : 'flex flex-col gap-3 sm:gap-4'} items-stretch w-full px-1 sm:px-2`}>
              {filteredProducts.length === 0 ? (
                <div className={`col-span-2 sm:col-span-3 lg:col-span-4 text-center py-16 border rounded-2xl border-dashed mx-2 ${isDarkMode ? 'border-teal-500/20 bg-slate-800/40' : 'border-teal-300 bg-white/80'}`}>
                  <i className="fas fa-microchip text-3xl sm:text-5xl text-teal-500/30 mb-4 animate-pulse"></i>
                  <h3 className={`text-lg sm:text-xl font-bold ${isDarkMode ? 'text-gray-300' : 'text-slate-800'}`}>{t.notFoundTitle}</h3>
                  <p className={`text-xs sm:text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>{t.notFoundDesc}</p>
                </div>
              ) : (
                <>
                  {filteredProducts.slice(0, displayCount).map((prod) => (
                     <ProductCard 
                        key={prod.id}
                        prod={prod}
                        prodInCartQty={cart.find(item => item.id === prod.id)?.qty || 0}
                        isDarkMode={isDarkMode}
                        lang={lang}
                        t={t}
                        viewMode={viewMode}
                        onCardMove={handleCardMove}
                        onCardLeave={handleCardLeave}
                        onMouseEnter={handleMouseEnterInteractive}
                        onMouseLeave={handleMouseLeaveInteractive}
                        onSelect={handleProductSelect}
                        onAddToCart={handleAddToCartCard}
                        onUpdateQty={updateQty}
                        globalSantaHat={globalSantaHat}
                        isRestockRequested={requestedRestockIds.includes(prod.id)}
                        onRequestRestock={handleRequestRestock}
                     />
                  ))}
                  
                  {displayCount < filteredProducts.length && (
                     <div ref={lastElementRef} className="col-span-2 sm:col-span-3 lg:col-span-4 h-4 w-full"></div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}

      <footer className={`relative z-10 w-full border-t py-8 flex flex-col items-center justify-center mt-auto ${isDarkMode ? 'bg-[#162033]/80 backdrop-blur-md border-teal-500/20' : 'bg-white/80 backdrop-blur-md border-teal-200'} pb-24 md:pb-8`}>
         <div className="text-center">
            <p className={`font-mono text-sm tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>جميع الحقوق محفوظة لدى MSA &copy; 2026</p>
         </div>
      </footer>


      <div className={`fixed inset-y-0 ${lang === 'en' ? 'right-0' : 'left-0'} w-full xl:w-[950px] shadow-[0_0_60px_rgba(0,0,0,0.9)] z-[110] transform transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] flex flex-col ${isCartOpen ? 'translate-x-0' : (lang === 'en' ? 'translate-x-full' : '-translate-x-full')} ${isDarkMode ? 'bg-[#080c14] border-teal-500/30' : 'bg-white border-teal-200'}`}>
        

        <div className={`h-20 px-6 flex justify-between items-center shrink-0 border-b relative z-10 ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20' : 'bg-slate-50 border-teal-100'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-teal-500/10 text-teal-400 border border-teal-500/30' : 'bg-teal-50 text-teal-600 border border-teal-200'}`}>
                <i className="fa-solid fa-cart-flatbed text-xl"></i>
            </div>
            <div>
                <h3 className={`text-lg font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{t.cartTitle}</h3>
                <span className={`text-[10px] font-mono font-bold tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>// SECURE_CHECKOUT</span>
            </div>
          </div>
          <button type="button" onClick={() => { safeCloseModal(setIsCartOpen, false); playSynthSound(400, 'sine', 0.1); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${isDarkMode ? 'border-teal-500/20 hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-400 text-gray-400' : 'border-gray-200 hover:bg-red-50 hover:text-red-500 text-gray-500'}`}>
            <i className={`fas fa-xmark text-lg`}></i>
          </button>
        </div>


        <div className="flex flex-col md:flex-row flex-grow overflow-y-auto md:overflow-hidden relative z-0 cart-pro-scrollbar pb-20 md:pb-0">
            

            <div className={`w-full md:w-[55%] flex flex-col h-auto md:h-full shrink-0 border-b md:border-b-0 ${isDarkMode ? 'bg-transparent border-teal-500/20 md:border-l' : 'bg-slate-50/50 border-gray-200 md:border-r'}`}>
               
               <div className="px-6 py-4 flex justify-between items-center shrink-0">
                  <h4 className={`font-bold text-sm flex items-center gap-2 ${isDarkMode ? 'text-teal-400' : 'text-teal-700'}`}>
                      <i className="fa-solid fa-layer-group"></i> {t.cartItems}
                  </h4>
                  <span className={`font-mono text-[11px] font-bold px-3 py-1 rounded-full border ${isDarkMode ? 'bg-teal-500/10 text-teal-300 border-teal-500/20' : 'bg-white text-teal-700 border-teal-200 shadow-sm'}`}>
                      {cart.length} 
                  </span>
               </div>


               {cartAnnouncement && (
                 <div className={`mx-6 mb-4 px-4 py-3 rounded-2xl border flex items-start gap-3 shadow-sm ${isDarkMode ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'}`}>
                    <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0 border border-yellow-500/30 mt-0.5">
                        <i className="fa-solid fa-bullhorn text-yellow-500 text-xs animate-pulse"></i>
                    </div>
                    <p className={`text-xs font-bold whitespace-pre-wrap leading-relaxed pt-1 ${isDarkMode ? 'text-yellow-400' : 'text-yellow-800'}`}>
                       {cartAnnouncement}
                    </p>
                 </div>
               )}

               <div className="flex-grow overflow-y-auto px-6 pb-6 space-y-3 cart-pro-scrollbar max-h-[45vh] md:max-h-none">
                  {cart.length === 0 ? (
                    <div className={`h-full flex flex-col justify-center items-center text-center font-mono ${isDarkMode ? 'text-gray-500' : 'text-slate-400'}`}>
                      <div className={`w-20 h-20 rounded-full mb-6 flex items-center justify-center border-2 border-dashed ${isDarkMode ? 'border-teal-500/20 bg-teal-500/5' : 'border-gray-300 bg-gray-100'}`}>
                          <i className={`fas fa-box-open text-3xl opacity-50`}></i>
                      </div>
                      <p className="font-bold text-sm mb-1">{t.cartEmpty}</p>
                      <p className="text-[10px] tracking-widest uppercase">// AWAITING_ITEMS</p>
                    </div>
                  ) : (
                    cart.map((item) => {
                        let effectivePrice = Number(item.price) || 0;
                        if (item.enableWholesale) {
                            if (item.qty >= 20) effectivePrice = Math.max(0, effectivePrice - (Number(item.discount20) || 500));
                            else if (item.qty >= 10) effectivePrice = Math.max(0, effectivePrice - (Number(item.discount10) || 250));
                        }
                        
                        return (
                           <div key={item.id} className={`p-4 rounded-2xl border flex flex-row items-center gap-4 transition-all shadow-md group ${isDarkMode ? 'bg-[#121926] border-teal-500/10 hover:border-teal-500/30 hover:bg-[#161f30]' : 'bg-white border-gray-200 hover:border-teal-300 hover:shadow-lg'}`}>
                              

                              <div className={`w-16 h-16 rounded-xl p-1.5 flex-shrink-0 flex items-center justify-center overflow-hidden border bg-white ${isDarkMode ? 'border-teal-500/20 shadow-[inset_0_0_10px_rgba(0,0,0,0.1)]' : 'border-gray-200'}`}>
                                  <img src={item.image} loading="lazy" alt="" className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                              </div>


                              <div className="flex-grow flex flex-col items-start min-w-0">
                                  <h4 className={`font-bold text-[13px] sm:text-sm line-clamp-2 break-words w-full ${isDarkMode ? 'text-gray-100 group-hover:text-teal-400 transition-colors' : 'text-slate-800'}`}>{item.name}</h4>
                                  <div className={`font-mono text-xs mt-1.5 flex items-center gap-2 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>
                                     <span className="font-bold">{effectivePrice.toLocaleString()} {t.currency}</span>
                                     {effectivePrice < Number(item.price) && (
                                        <span className="text-yellow-500/70 text-[9px] line-through font-light">{Number(item.price).toLocaleString()}</span>
                                     )}
                                  </div>
                              </div>


                              <div className={`flex items-center justify-between w-24 h-10 rounded-full border px-1 shadow-inner shrink-0 ${isDarkMode ? 'bg-[#080c14] border-teal-500/20' : 'bg-slate-100 border-gray-300'}`} dir="ltr">
                                  <button onClick={() => updateQty(item.id, -1)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-7 h-7 rounded-full flex items-center justify-center font-bold transition-colors ${isDarkMode ? 'text-red-400 hover:bg-red-500/20' : 'text-red-600 hover:bg-red-100'}`}>-</button>
<input
    type="number"
    value={item.qty}
    onChange={(e) => setItemQty(item.id, e.target.value)}
    className={`w-10 text-center font-mono text-xs font-bold bg-transparent outline-none ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
/>
                                  <button onClick={() => updateQty(item.id, 1)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-7 h-7 rounded-full flex items-center justify-center font-bold transition-colors ${isDarkMode ? 'text-teal-400 hover:bg-teal-500/20' : 'text-teal-600 hover:bg-teal-100'}`}>+</button>
                              </div>
                           </div>
                        );
                    })
                  )}
               </div>
            </div>


            <div className={`w-full md:w-[45%] flex flex-col h-auto md:h-full shrink-0 ${isDarkMode ? 'bg-[#060910]' : 'bg-white'}`}>
               <div className="flex-grow overflow-y-auto p-6 space-y-6 cart-pro-scrollbar">
                   <div className="space-y-4">
                        <h4 className={`font-bold text-sm mb-3 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>
                            <i className="fa-solid fa-id-card text-teal-500"></i> {t.cartInfo}
                        </h4>
                        <input type="text" placeholder={t.cartName} value={customerName} onChange={(e) => setCustomerName(e.target.value)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full p-3.5 border rounded-2xl text-sm font-bold outline-none transition-all shadow-inner ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20 text-white focus:border-teal-400 focus:bg-[#0f172a]' : 'bg-gray-50 border-gray-200 text-slate-800 focus:border-teal-500 focus:bg-white'}`} />
                        <input type="tel" placeholder={t.cartPhone} value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full p-3.5 border rounded-2xl text-sm font-bold outline-none transition-all shadow-inner ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20 text-white focus:border-teal-400 focus:bg-[#0f172a]' : 'bg-gray-50 border-gray-200 text-slate-800 focus:border-teal-500 focus:bg-white'}`} />
                        <input type="tel" placeholder={t.cartPhone2} value={customerPhone2} onChange={(e) => setCustomerPhone2(e.target.value)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full p-3.5 border rounded-2xl text-sm font-bold outline-none transition-all shadow-inner ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20 text-white focus:border-teal-400 focus:bg-[#0f172a]' : 'bg-gray-50 border-gray-200 text-slate-800 focus:border-teal-500 focus:bg-white'}`} />
                        
                        <div className="relative">
                            <select value={selectedGovId} onChange={e => setSelectedGovId(e.target.value)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full p-3.5 border rounded-2xl text-sm font-bold outline-none transition-all shadow-inner appearance-none cursor-pointer ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20 text-white focus:border-teal-400 focus:bg-[#0f172a]' : 'bg-gray-50 border-gray-200 text-slate-800 focus:border-teal-500 focus:bg-white'}`}>
                                <option value="" disabled>اختر المحافظة (التوصيل)</option>
                                {deliveryLocations.map(gov => (
                                <option key={gov.id} value={gov.id}>{gov.name} ({Number(gov.price).toLocaleString()} د.ع)</option>
                                ))}
                            </select>
                            <i className={`fa-solid fa-chevron-down absolute top-1/2 -translate-y-1/2 ${lang === 'en' ? 'right-4' : 'left-4'} pointer-events-none ${isDarkMode ? 'text-teal-500' : 'text-gray-400'}`}></i>
                        </div>

                        <textarea placeholder={t.cartAddress} value={detailedAddress} onChange={(e) => setDetailedAddress(e.target.value)} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-full p-3.5 border rounded-2xl text-sm font-bold outline-none transition-all shadow-inner min-h-[90px] resize-none ${isDarkMode ? 'bg-[#0b101a] border-teal-500/20 text-white focus:border-teal-400 focus:bg-[#0f172a]' : 'bg-gray-50 border-gray-200 text-slate-800 focus:border-teal-500 focus:bg-white'}`}></textarea>
                   </div>
               </div>


               <div className={`p-6 border-t ${isDarkMode ? 'bg-[#080d16] border-teal-500/20' : 'bg-white border-gray-200'} shrink-0 space-y-4 shadow-[0_-10px_30px_rgba(0,0,0,0.2)]`}>
                    
                    <div className={`flex justify-between items-center font-tech text-sm font-bold px-1 ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                        <span>المجموع الفرعي الأصلي:</span>
                        <span className={isDarkMode ? 'text-gray-100' : 'text-slate-800'}>{rawTotal.toLocaleString()} {t.currency}</span>
                    </div>

{totalCumulativeDiscount > 0 && (
                        <div className={`relative overflow-hidden flex flex-col gap-3 p-4 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-[#061811] border-[#10b981]/30' : 'bg-green-50 border-green-200'}`}>
                            <div className="absolute top-0 right-0 w-24 h-24 bg-[#10b981]/20 rounded-full blur-2xl pointer-events-none"></div>
                            
                            <h4 className={`text-sm font-black z-10 flex items-center gap-2 ${isDarkMode ? 'text-[#10b981]' : 'text-green-700'}`}>
                                <i className="fa-solid fa-tags"></i> تفاصيل توفيرك من هذا الطلب:
                            </h4>

                            <div className="flex flex-col gap-2 text-xs font-bold z-10">
                                {wholesaleSavings > 0 && (
                                    <div className={`flex justify-between items-center ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                                        <span>- خصم كميات الجملة:</span>
                                        <span className="text-green-500">{wholesaleSavings.toLocaleString()} {t.currency}</span>
                                    </div>
                                )}
                                
                                {autoDiscount > 0 && (
                                    <div className={`flex justify-between items-center ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                                        <span>- خصم تراكمي (500 لكل 10 آلاف):</span>
                                        <span className="text-green-500">{autoDiscount.toLocaleString()} {t.currency}</span>
                                    </div>
                                )}

                                {deliverySavings > 0 && (
                                    <div className={`flex justify-between items-center ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                                        <span>- أجور التوصيل المجاني:</span>
                                        <span className="text-green-500">{deliverySavings.toLocaleString()} {t.currency}</span>
                                    </div>
                                )}

                                <div className="pt-3 mt-1 border-t border-green-500/20 flex justify-between items-center font-black text-sm">
                                    <span className={isDarkMode ? 'text-[#10b981]' : 'text-green-700'}>مجموع توفيرك الكلي:</span>
                                    <span className="bg-[#10b981]/20 px-3 py-1.5 rounded-lg border border-[#10b981]/30 text-green-500 shadow-sm animate-pulse">
                                        {totalCumulativeDiscount.toLocaleString()} {t.currency}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className={`flex justify-between items-center font-tech text-sm font-bold px-1 ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                        <span>أجور النقل:</span>
                        <div className="flex flex-col items-end">
                            <span className={isDarkMode ? 'text-gray-100' : 'text-slate-800'}>
                                {rawTotal >= 100000 ? <span className="text-green-500 font-black">مجاني</span> : `${currentDeliveryFee.toLocaleString()} ${t.currency}`}
                            </span>
                            {selectedGovId && <span className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>{activeGov.time}</span>}
                        </div>
                    </div>

                    <div className={`flex justify-between items-center text-xl font-black pt-4 border-t px-1 ${isDarkMode ? 'text-white border-teal-500/10' : 'text-slate-800 border-gray-200'}`}>
                        <span>الإجمالي الكلي المطلوب:</span>
                        <span className={`font-mono text-2xl tracking-tight ${isDarkMode ? 'text-teal-400 drop-shadow-[0_0_10px_rgba(20,184,166,0.3)]' : 'text-teal-600'}`}>
                            {(subtotal + currentDeliveryFee).toLocaleString()} <span className="text-sm">د.ع</span>
                        </span>
                    </div>

                    <div className="flex gap-3 mt-6 pt-2">
                        <button type="button" onClick={() => { 
                            if(window.confirm(lang === 'ar' ? 'هل أنت متأكد من إلغاء الطلب وإفراغ السلة؟' : 'Are you sure you want to clear the cart?')) {
                                setCart([]); 
                                localStorage.removeItem('msa_store_cart');
                                localStorage.removeItem('msa_store_cart_time');
                                safeCloseModal(setIsCartOpen, false); 
                                playSynthSound(400, 'sawtooth', 0.2); 
                            }
                        }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`shrink-0 w-14 h-14 rounded-2xl font-extrabold transition-all shadow-md flex items-center justify-center ${isDarkMode ? 'bg-[#1a0f14] text-red-500 hover:bg-red-50 hover:text-white border border-red-500/30 hover:shadow-red-500/20' : 'bg-red-50 text-red-600 hover:bg-red-500 hover:text-white border border-red-200'}`} title={t.cancelOrder}>
                            <i className="fa-solid fa-trash-can text-xl"></i>
                        </button>
<button 
    type="button" 
    onClick={handleCheckout} 
    disabled={isCheckingOut} 
    onMouseEnter={handleMouseEnterInteractive} 
    onMouseLeave={handleMouseLeaveInteractive} 
    className={`flex-grow h-14 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-sm tracking-wider transition-all shadow-lg shadow-teal-500/20 flex items-center justify-center gap-3 hover:scale-[1.02] hover:shadow-teal-500/40 ${isCheckingOut ? 'opacity-70 cursor-not-allowed' : ''}`}
>
    {isCheckingOut ? (
        <>
            <i className="fas fa-spinner fa-spin text-xl"></i> جاري إرسال الطلب...
        </>
    ) : (
        <>
            <i className="fa-solid fa-square-check text-xl"></i> {t.cartCheckout}
        </>
    )}
</button>
                    </div>
               </div>
            </div>
        </div>
      </div>

      {isCartOpen && <div onClick={() => { safeCloseModal(setIsCartOpen, false); }} className={`fixed inset-0 z-[100] transition-opacity ${isDarkMode ? 'bg-slate-900/80 backdrop-blur-sm' : 'bg-slate-800/40 backdrop-blur-sm'}`}></div>}


      {selectedProduct && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-6 transition-opacity duration-300">
          <div 
            className={`absolute inset-0 backdrop-blur-sm ${isDarkMode ? 'bg-slate-900/90' : 'bg-slate-800/70'}`} 
            onClick={() => { safeCloseModal(setSelectedProduct, null); playSynthSound(400, 'sine', 0.1); }}
          ></div>
          
          <div className={`relative w-full max-w-5xl max-h-[95vh] overflow-y-auto md:overflow-hidden rounded-3xl shadow-2xl flex flex-col md:flex-row transform transition-transform duration-300 scale-100 border ${isDarkMode ? 'bg-[#0f172a] border-teal-500/30' : 'bg-white border-teal-200'}`}>
            <button 
              type="button"
              onClick={() => { safeCloseModal(setSelectedProduct, null); playSynthSound(400, 'sine', 0.1); }} 
              onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
              className={`absolute top-4 ${lang === 'en' ? 'left-4' : 'right-4'} z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-all ${isDarkMode ? 'bg-slate-900/60 border-teal-500/30 text-teal-400 hover:bg-teal-500 hover:text-slate-900' : 'bg-white border-gray-200 text-slate-50 hover:bg-teal-50 hover:text-teal-600 shadow-sm'}`}
            >
              <i className="fas fa-times text-sm sm:text-lg"></i>
            </button>

            <div className={`w-full md:w-5/12 p-1 sm:p-8 flex flex-col items-center justify-start sm:justify-center border-b md:border-b-0 md:border-${lang === 'en' ? 'r' : 'l'} flex-shrink-0 md:flex-shrink ${isDarkMode ? 'border-teal-500/20 bg-[#162033]' : 'border-gray-200 bg-slate-50'}`}>
              
              <div 
                  className={`w-full h-64 sm:h-80 md:h-[26rem] shrink-0 bg-white rounded-3xl p-4 sm:p-8 flex items-center justify-center relative overflow-hidden border-4 group cursor-pointer ${isDarkMode ? 'shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] border-slate-800' : 'shadow-inner border-white shadow-gray-200'}`}
                  onClick={() => {
                      let allImgs = [];
                      if (selectedProduct.images && selectedProduct.images.length > 0) {
                          allImgs = selectedProduct.images;
                      } else if (selectedProduct.img) {
                          allImgs = [selectedProduct.img];
                      }
                      if (allImgs.length > 0) {
                          safeOpenModal(setActiveGallery, { list: allImgs, index: activeImageIndex, title: selectedProduct.name });
                          playSynthSound(800, 'sine', 0.1);
                      }
                  }}
                  onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
              >
                  {selectedProduct.images?.length > 1 && (
                      <button 
                          onClick={(e) => { 
                              e.stopPropagation(); 
                              setActiveImageIndex(prev => prev === 0 ? selectedProduct.images.length - 1 : prev - 1); 
                              playSynthSound(1000, 'triangle', 0.05);
                          }} 
                          onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                          className="absolute left-2 sm:left-4 z-20 w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-slate-900/40 text-white flex items-center justify-center hover:bg-teal-500 hover:text-white transition-all backdrop-blur-md"
                      >
                          <i className="fas fa-chevron-left text-lg"></i>
                      </button>
                  )}

                  <img 
                      src={(selectedProduct.images && selectedProduct.images.length > 0) ? selectedProduct.images[activeImageIndex] : selectedProduct.img} 
                      loading="lazy"
                      decoding="async"
                      alt={selectedProduct.name} 
className={`object-contain h-full w-full mix-blend-multiply transition-transform duration-500 group-hover:scale-110`}
                  />
                  
                  {selectedProduct.images?.length > 1 && (
                      <button 
                          onClick={(e) => { 
                              e.stopPropagation(); 
                              setActiveImageIndex(prev => prev === selectedProduct.images.length - 1 ? 0 : prev + 1); 
                              playSynthSound(1000, 'triangle', 0.05);
                          }} 
                          onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                          className="absolute right-2 sm:right-4 z-0 w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-slate-900/40 text-white flex items-center justify-center hover:bg-teal-500 hover:text-white transition-all backdrop-blur-md"
                      >
                          <i className="fas fa-chevron-right text-lg"></i>
                      </button>
                  )}

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-teal-900/5 backdrop-blur-[1px] z-10 pointer-events-none rounded-2xl">
                      <i className="fa-solid fa-expand text-5xl text-teal-600 drop-shadow-xl"></i>
                  </div>

                  <div className={`absolute top-2 ${lang === 'en' ? 'right-2' : 'left-4'} px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-teal-50 text-teal-700 border border-teal-200 z-20 shadow-sm`}>
                      {selectedProduct.chip || 'NEW MCU'}
                  </div>
                  
                  {(parseInt(selectedProduct.stock)||0) <= 0 && selectedProduct.category !== 'مشاريع' && (
                     <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                        <span className="bg-red-600 text-white font-bold px-4 py-2 sm:px-6 sm:py-2 rounded border border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.5)] transform -rotate-12 text-sm sm:text-lg uppercase tracking-widest">
                          نافذ
                        </span>
                     </div>
                  )}
              </div>

              {selectedProduct.images && selectedProduct.images.length > 1 && (
                <div className="flex gap-2 sm:gap-3 mt-2 sm:mt-6 overflow-x-auto w-full pb-2 custom-scrollbar justify-center shrink-0">
                  {selectedProduct.images.map((img, idx) => {
                    if(!img || img.trim() === '') return null;
                    return (
                      <button 
                        type="button"
                        key={idx} 
                        onClick={() => { setActiveImageIndex(idx); playSynthSound(1000, 'triangle', 0.05); }}
                        onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                        className={`flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border-2 p-1 overflow-hidden transition-all duration-300 ${activeImageIndex === idx ? 'border-teal-500 scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100 hover:border-teal-300'}`}
                      >
                        <img src={img} loading="lazy" decoding="async" alt="" className="object-contain w-full h-full mix-blend-multiply" />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className={`w-full md:w-7/12 p-2 sm:p-8 flex flex-col justify-start h-auto md:h-auto flex-1 ${isDarkMode ? 'bg-[#162033]/50' : 'bg-white'}`}>
              
              <div className="mb-4 flex flex-col gap-4 flex-shrink-0">
                
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <h2 className={`text-xl sm:text-3xl font-black mb-2 break-words ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{selectedProduct.name}</h2>
                    <div className="flex gap-1 text-xs sm:text-sm text-yellow-500">

                    </div>
                  </div>

                  <div className={`flex flex-row items-center p-2 sm:p-3 rounded-xl border shadow-inner shrink-0 gap-3 ${isDarkMode ? 'bg-[#162033] border-teal-500/20' : 'bg-slate-50 border-gray-200'}`}>
                      <span className={`font-mono font-bold text-sm uppercase tracking-widest whitespace-nowrap ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
                          {t.price}
                      </span>
                      <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-2">
                              {selectedProduct.category === 'مشاريع' ? (
                                  <span className={`text-xl sm:text-2xl font-black font-mono tracking-tight leading-none text-green-500 drop-shadow-md`}>
                                      السعر حسب الاتفاق
                                  </span>
                              ) : (
                                  <>
                                      <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight leading-none ${(parseInt(selectedProduct.stock)||0) <= 0 ? 'text-red-400 opacity-60' : (isDarkMode ? 'text-teal-400 drop-shadow-[0_0_15px_rgba(20,184,166,0.3)]' : 'text-teal-600')}`}>
                                          {(() => {
                                              let effP = Number(selectedProduct.price) || 0;
                                              if (selectedProduct.enableWholesale) {
                                                  if (modalQty >= 20) effP = Math.max(0, effP - (Number(selectedProduct.discount20) || 500));
                                                  else if (modalQty >= 10) effP = Math.max(0, effP - (Number(selectedProduct.discount10) || 250));
                                              }
                                              return effP.toLocaleString();
                                          })()}
                                      </span>
                                      <span className={`border px-2 py-1 rounded-lg font-bold text-xs sm:text-sm whitespace-nowrap ${isDarkMode ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : 'bg-teal-50 border-teal-200 text-teal-700'}`}>
                                          {t.currency}
                                      </span>
                                  </>
                              )}
                          </div>
                          {selectedProduct.enableWholesale && selectedProduct.category !== 'مشاريع' && (
                             <span className="text-yellow-500 text-[9px] font-bold tracking-widest"><i className="fa-solid fa-tags"></i> تفعيل خصم الجملة للكميات</span>
                          )}
                      </div>
                  </div>
                </div>

                {selectedProduct.category !== 'مشاريع' && (() => {
                    const currentCartQty = cart.find(item => item.id === selectedProduct.id)?.qty || 0;
                    const availableStock = Math.max(0, (parseInt(selectedProduct.stock)||0) - currentCartQty);
                    
                    return (
                        <div className={`border p-4 rounded-xl shadow-inner flex flex-col sm:flex-row items-center justify-between gap-4 ${isDarkMode ? 'bg-[#162033] border-teal-500/20' : 'bg-slate-50 border-gray-200'}`}>
                            <div className="flex flex-col gap-1 w-full sm:w-auto">
                                <span className={`font-bold text-xs sm:text-sm flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
                                    <i className="fas fa-layer-group"></i> الكمية المطلوبة:
                                </span>
                                {modalQtyWarning && (
                                    <span className="text-red-500 text-xs font-bold animate-pulse">
                                        <i className="fas fa-exclamation-triangle"></i> {modalQtyWarning}
                                    </span>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <div className={`flex items-center gap-2 border rounded-xl px-2 py-1 ${availableStock <= 0 ? 'border-red-500/30 opacity-50' : (isDarkMode ? 'border-teal-500/30 bg-[#162033]' : 'border-gray-300 bg-white')}`}>
                                    <button 
                                        type="button" 
                                        disabled={availableStock <= 0}
                                        onClick={() => handleModalQtyChange(1, availableStock)} 
                                        onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                        className={`w-10 h-10 rounded-lg transition-colors font-bold text-xl flex items-center justify-center disabled:cursor-not-allowed ${isDarkMode ? 'bg-teal-500/20 text-teal-400 hover:bg-teal-500 hover:text-slate-900' : 'bg-teal-50 text-teal-600 hover:bg-teal-100'}`}
                                    >+</button>
                                    
<input 
    type="number" 
    value={availableStock <= 0 ? '0' : modalQty} 
    onChange={(e) => {
        if (availableStock <= 0) return;
        const valStr = e.target.value;
        

        if (valStr === '') {
            setModalQty('');
            setModalQtyWarning('');
            return;
        }
        
        const val = parseInt(valStr, 10);
        if (!isNaN(val)) {
            if (val > availableStock) {
                setModalQty(availableStock);  
                setModalQtyWarning('المنتج نفذ لحد هذه القيمة!');
            } else if (val < 1) {
                setModalQty(1);
                setModalQtyWarning('');
            } else {
                setModalQty(val);
                setModalQtyWarning('');
            }
        }
    }}
    onBlur={(e) => {
        // إعادة القيمة إلى 1 إذا ترك المستخدم الحقل فارغاً
        if (e.target.value === '' || isNaN(parseInt(e.target.value, 10)) || parseInt(e.target.value, 10) < 1) {
            setModalQty(1);
        }
    }}
    disabled={availableStock <= 0}
    className={`w-14 text-center bg-transparent font-mono font-bold text-xl outline-none ${isDarkMode ? 'text-white' : 'text-slate-800'}`} 
/>
                                    
                                    <button 
                                        type="button" 
                                        disabled={availableStock <= 0 || modalQty <= 1}
                                        onClick={() => handleModalQtyChange(-1, availableStock)} 
                                        onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                        className={`w-8 h-8 rounded-lg transition-colors font-bold text-xl flex items-center justify-center disabled:cursor-not-allowed ${isDarkMode ? 'bg-rose-500/20 text-rose-400 hover:text-rose-400 hover:text-slate-900' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                                    >-</button>
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {selectedProduct.category === 'مشاريع' ? (
                    <a 
                        href={`https://wa.me/9647760599953?text=${encodeURIComponent(`السلام عليكم ، أود الاستفسار عن المنتج : ${selectedProduct.name}`)}`}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={`relative overflow-hidden w-full py-3 sm:py-4 rounded-xl font-black text-lg sm:text-xl tracking-wide transition-all duration-300 flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-green-400 text-white hover:scale-[1.02] hover:shadow-lg hover:-translate-y-1 mt-4`}
                    >
                        <i className="fab fa-whatsapp text-2xl"></i> 
                        طلب واستفسار عبر الواتساب
                    </a>
                ) : (
                    <button 
                        type="button" 
                        disabled={(parseInt(selectedProduct.stock)||0) <= 0 || ((parseInt(selectedProduct.stock)||0) - (cart.find(item => item.id === selectedProduct.id)?.qty || 0)) <= 0}
                        onClick={(e) => { 
                            e.stopPropagation(); 
                            addToCart(selectedProduct.id, selectedProduct.name, selectedProduct.price, (selectedProduct.images && selectedProduct.images.length > 0) ? selectedProduct.images[0] : selectedProduct.img, selectedProduct.stock, modalQty, selectedProduct.enableWholesale, selectedProduct.discount10, selectedProduct.discount20); 
                            setModalQty(1);
                        }} 
                        onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                        className={`relative overflow-hidden w-full py-3 sm:py-4 rounded-xl font-black text-lg sm:text-xl tracking-wide transition-all duration-300 flex items-center justify-center gap-3 ${((parseInt(selectedProduct.stock)||0) - (cart.find(item => item.id === selectedProduct.id)?.qty || 0)) <= 0 ? 'bg-slate-300 text-gray-500 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-teal-500 to-emerald-400 text-white hover:scale-[1.02] hover:shadow-lg hover:-translate-y-1'}`}
                    >
                        <i className="fas fa-cart-plus text-2xl"></i> 
                        {((parseInt(selectedProduct.stock)||0) - (cart.find(item => item.id === selectedProduct.id)?.qty || 0)) <= 0 ? 'المنتج نافذ من المخزن' : t.addToCart}

                        {cart.find(item => item.id === selectedProduct.id)?.qty > 0 && (
                            <span className={`absolute left-4 text-xs sm:text-sm font-mono px-3 py-1.5 rounded-lg border shadow-lg flex items-center gap-1 animate-pulse ${isDarkMode ? 'bg-slate-900/90 text-teal-400 border-teal-500/50' : 'bg-white text-teal-600 border-white/50'}`}>
                                <i className="fas fa-check-circle"></i> الكمية: {cart.find(item => item.id === selectedProduct.id).qty}
                            </span>
                        )}
                    </button>
                )}

                <div className={`flex flex-wrap gap-2 sm:gap-4 border-b mt-4 pb-2 flex-shrink-0 justify-start ${isDarkMode ? 'border-teal-500/20' : 'border-gray-200'}`}>
                    <button onClick={() => setModalTab('compat')} className={`pb-2 px-1 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${modalTab === 'compat' ? (isDarkMode ? 'text-teal-400 border-b-2 border-teal-400' : 'text-teal-600 border-b-2 border-teal-600') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-500 hover:text-slate-800')}`}>
                        <i className="fa-solid fa-puzzle-piece ml-1"></i> متوافق مع
                    </button>
                    <button onClick={() => setModalTab('desc')} className={`pb-2 px-1 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${modalTab === 'desc' ? (isDarkMode ? 'text-teal-400 border-b-2 border-teal-400' : 'text-teal-600 border-b-2 border-teal-600') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-500 hover:text-slate-800')}`}>
                        <i className="fa-solid fa-circle-info ml-1"></i> الشرح والتفاصيل
                    </button>
                    <button onClick={() => setModalTab('code')} className={`pb-2 px-1 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${modalTab === 'code' ? (isDarkMode ? 'text-teal-400 border-b-2 border-teal-400' : 'text-teal-600 border-b-2 border-teal-600') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-500 hover:text-slate-800')}`}>
                        <i className="fa-solid fa-code ml-1"></i> الكود البرمجي
                    </button>
                    <button onClick={() => setModalTab('links')} className={`pb-2 px-1 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${modalTab === 'links' ? (isDarkMode ? 'text-teal-400 border-b-2 border-teal-400' : 'text-teal-600 border-b-2 border-teal-600') : (isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-500 hover:text-slate-800')}`}>
                        <i className="fa-solid fa-paperclip ml-1"></i> الملحقات
                    </button>
                </div>
              </div>
              
              <div className="flex-grow flex flex-col pt-2 pb-4 overflow-y-auto custom-scrollbar overscroll-contain max-h-[50vh]">
                  {modalTab === 'compat' && (
                      <div className="flex flex-col gap-6 p-1 h-fit">
                          
                          <div>
                              <h4 className={`font-bold text-xs sm:text-sm mb-3 flex items-center gap-2 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>
                                  <i className="fa-solid fa-puzzle-piece"></i> المنتجات المتوافقة تحديداً
                              </h4>
                              <div className="flex flex-wrap gap-3">
                                  {(() => {
                                      const compatIds = selectedProduct.compatProdIds || (selectedProduct.compatProdId ? [selectedProduct.compatProdId] : []);
                                      if (compatIds.length === 0) {
                                          return <div className="p-4 w-full border border-dashed border-gray-400/50 rounded-xl text-gray-500 text-sm text-center">لا توجد منتجات متوافقة مضافة حالياً.</div>;
                                      }
                                      return compatIds.map(id => {
                                          const compProd = products.find(p => p.id === id);
                                          if(!compProd) return null;
                                          return (
                                              <div 
                                                  key={id}
                                                  onClick={(e) => {
                                                      e.stopPropagation();
                                                      safeOpenModal(setSelectedProduct, compProd);
                                                      setActiveImageIndex(0);
                                                      setModalTab('compat');
                                                      setModalQty(1);
                                                      setModalQtyWarning('');
                                                  }}
                                                  onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                                  className={`cursor-pointer flex flex-col items-center border rounded-xl p-3 transition-all shadow-sm w-28 sm:w-32 shrink-0 group ${isDarkMode ? 'bg-slate-800/60 border-teal-500/20 hover:border-teal-400 hover:bg-slate-800' : 'bg-white border-gray-200 hover:border-teal-400 hover:shadow-md'}`}
                                                  title={`عرض ${compProd.name}`}
                                              >
                                                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-lg p-1 flex items-center justify-center overflow-hidden mb-2 border border-neutral-200">
                                                      <img src={compProd.images && compProd.images.length > 0 ? compProd.images[0] : compProd.img} loading="lazy" alt={compProd.name} className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300" />
                                                  </div>
                                                  <span className={`text-[10px] sm:text-xs font-bold text-center line-clamp-2 leading-tight ${isDarkMode ? 'text-teal-400' : 'text-slate-700'}`}>{compProd.name}</span>
                                              </div>
                                          );
                                      });
                                  })()}
                              </div>
                          </div>

                          <div className={`pt-4 border-t ${isDarkMode ? 'border-teal-500/20' : 'border-gray-200'}`}>
                              <h4 className={`font-bold text-xs sm:text-sm mb-3 flex items-center gap-2 ${isDarkMode ? 'text-teal-400' : 'text-teal-600'}`}>
                                  <i className="fa-solid fa-layer-group"></i> منتجات ذات صلة (نفس القائمة)
                              </h4>
                              <div className="flex flex-wrap gap-3">
                                  {(() => {
                                      const relatedProducts = products.filter(p => p.category && selectedProduct.category && p.category === selectedProduct.category && p.id !== selectedProduct.id).slice(0, 15);
                                      
                                      if (relatedProducts.length === 0) {
                                          return <div className="p-4 w-full border border-dashed border-gray-400/50 rounded-xl text-gray-500 text-sm text-center">لا توجد منتجات ذات صلة من نفس القائمة حالياً.</div>;
                                      }
                                      return relatedProducts.map(compProd => {
                                          return (
                                              <div 
                                                  key={compProd.id}
                                                  onClick={(e) => {
                                                      e.stopPropagation();
                                                      safeOpenModal(setSelectedProduct, compProd);
                                                      setActiveImageIndex(0);
                                                      setModalTab('compat');
                                                      setModalQty(1);
                                                      setModalQtyWarning('');
                                                  }}
                                                  onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                                  className={`cursor-pointer flex flex-col items-center border rounded-xl p-3 transition-all shadow-sm w-28 sm:w-32 shrink-0 group ${isDarkMode ? 'bg-slate-800/60 border-teal-500/20 hover:border-teal-400 hover:bg-slate-800' : 'bg-white border-gray-200 hover:border-teal-400 hover:shadow-md'}`}
                                                  title={`عرض ${compProd.name}`}
                                              >
                                                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-lg p-1 flex items-center justify-center overflow-hidden mb-2 border border-neutral-200 shadow-inner">
                                                      <img src={compProd.images && compProd.images.length > 0 ? compProd.images[0] : compProd.img} loading="lazy" alt={compProd.name} className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300" />
                                                  </div>
                                                  <span className={`text-[10px] sm:text-xs font-bold text-center line-clamp-2 leading-tight ${isDarkMode ? 'text-teal-400' : 'text-slate-700'}`}>{compProd.name}</span>
                                              </div>
                                          );
                                      });
                                  })()}
                              </div>
                          </div>

                      </div>
                  )}

                  {modalTab === 'desc' && (
                      <div className={`p-4 sm:p-5 rounded-xl text-xs sm:text-sm leading-relaxed border h-fit break-words whitespace-pre-wrap ${isDarkMode ? 'bg-slate-800/50 border-teal-500/10 text-gray-300' : 'bg-slate-50 border-gray-200 text-slate-700'}`}>
                          {selectedProduct.desc || t.noDesc}
                      </div>
                  )}

                  
{modalTab === 'code' && (
    <div className={`relative p-4 rounded-xl border overflow-x-auto text-left h-fit shadow-inner ${isDarkMode ? 'bg-[#162033] border-teal-500/20' : 'bg-gray-100 border-gray-300'}`} dir="ltr">
        
        {/* زر النسخ (ثابت ومستجيب للضغط) */}
        <button 
            onClick={(e) => {
                e.stopPropagation();
                const codeToCopy = selectedProduct.codeSnippet || '// لا يوجد كود برمجي متاح لهذه القطعة حالياً.\n// يمكنك إضافة الكود من لوحة الإدارة.';
                navigator.clipboard.writeText(codeToCopy).then(() => {
                    playSuccessBeep();
                    setIsCopied(true); // تفعيل علامة الصح
                    setTimeout(() => setIsCopied(false), 2000); // إعادتها لأيقونة النسخ بعد ثانيتين
                }).catch(() => {
                    playErrorBuzz();
                    showToast(lang === 'ar' ? 'فشل النسخ' : 'Copy failed');
                });
            }}
            className={`absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-lg border transition-all duration-300 ${isCopied ? 'bg-green-500/20 border-green-500 text-green-500 scale-110' : (isDarkMode ? 'bg-slate-800/80 border-teal-500/30 text-teal-400 hover:bg-teal-500 hover:text-slate-900' : 'bg-white border-gray-300 text-teal-600 hover:bg-teal-500 hover:text-white shadow-sm')}`}
            title="نسخ الكود"
        >
            <i className={isCopied ? "fa-solid fa-check" : "fa-regular fa-copy"}></i>
        </button>

        {/* الكود البرمجي */}
        <pre className={`font-mono text-xs sm:text-sm pt-4 ${isDarkMode ? 'text-teal-300' : 'text-slate-800'}`}>
            {selectedProduct.codeSnippet || '// لا يوجد كود برمجي متاح لهذه القطعة حالياً.\n// يمكنك إضافة الكود من لوحة الإدارة.'}
        </pre>
    </div>
)}


                  {modalTab === 'links' && (
                      <div className="flex flex-col gap-4 h-fit">
                          {selectedProduct.compatLink && (
                              <a href={selectedProduct.compatLink} target="_blank" rel="noreferrer" onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="flex items-center justify-between p-4 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl hover:bg-blue-500 hover:text-white transition-all shadow-sm group">
                                  <span className="font-bold text-sm"><i className="fa-solid fa-link ml-2"></i> مادة تتوافق معه (رابط خارجي)</span>
                                  <i className="fa-solid fa-arrow-up-right-from-square group-hover:scale-110 transition-transform"></i>
                              </a>
                          )}
                          
                          {selectedProduct.libLink && (
                              <a href={selectedProduct.libLink} target="_blank" rel="noreferrer" onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="flex items-center justify-between p-4 bg-orange-50 text-orange-600 border border-orange-200 rounded-xl hover:bg-orange-500 hover:text-white transition-all shadow-sm group">
                                  <span className="font-bold text-sm"><i className="fa-solid fa-book-bookmark ml-2"></i> تحميل مكتبة الحساس / القطعة</span>
                                  <i className="fa-solid fa-arrow-up-right-from-square group-hover:scale-110 transition-transform"></i>
                              </a>
                          )}

                          {(!selectedProduct.compatLink && !selectedProduct.libLink) && (
                              <div className="p-4 border border-dashed border-gray-400/50 rounded-xl text-gray-500 text-sm text-center">لا توجد ملحقات خارجية أو مكتبات مضافة حالياً.</div>
                          )}
                      </div>
                  )}
              </div>

            </div>
          </div>
        </div>
      )}

      {isProjectsModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-6 transition-opacity duration-300">
           <div className={`absolute inset-0 backdrop-blur-sm ${isDarkMode ? 'bg-slate-900/90' : 'bg-slate-800/70'}`} onClick={() => { safeCloseModal(setIsProjectsModalOpen, false); }}></div>
           <div className={`relative w-full max-w-6xl h-[90vh] flex flex-col border rounded-3xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-[#0f172a] border-teal-500/30' : 'bg-slate-50 border-teal-200'}`}>
               <div className={`flex justify-between items-center p-5 border-b ${isDarkMode ? 'border-teal-500/20 bg-slate-800/50' : 'border-gray-200 bg-white'}`}>
                  <h2 className={`text-2xl font-black flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                     <i className="fa-solid fa-diagram-project text-blue-500"></i> معرض المشاريع المنجزة
                  </h2>
                  <button onClick={() => { safeCloseModal(setIsProjectsModalOpen, false); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className={`w-10 h-10 rounded-full border transition-all flex justify-center items-center ${isDarkMode ? 'border-teal-500/30 bg-slate-900/60 text-teal-400 hover:bg-red-500 hover:text-white hover:border-red-500' : 'border-gray-200 bg-white text-gray-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200'}`}>
                     <i className="fa-solid fa-xmark text-xl"></i>
                  </button>
               </div>
               
               <div className="flex-grow p-6 overflow-y-auto custom-scrollbar">
                  {projectsList.length === 0 ? (
                     <div className="flex flex-col items-center justify-center h-full text-center">
                        <i className={`fa-solid fa-folder-open text-6xl mb-4 ${isDarkMode ? 'text-teal-500/20' : 'text-slate-300'}`}></i>
                        <h3 className={`text-xl font-bold ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>جاري تحميل المشاريع...</h3>
                        <p className="text-gray-500 mt-2 text-sm">سيتم عرض المشاريع المنجزة هنا قريباً.</p>
                     </div>
                  ) : (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projectsList.map((proj) => (
                           <div key={proj.id} className={`border rounded-2xl p-5 transition-all flex flex-col h-full group overflow-hidden relative shadow-lg ${isDarkMode ? 'bg-slate-800/40 border-teal-500/20 hover:border-teal-500/50' : 'bg-white border-gray-200 hover:border-teal-300'}`}>
                              {proj.img && (
                                <div 
                                    className={`w-full h-48 mb-4 overflow-hidden rounded-xl border relative cursor-pointer group/img bg-white shrink-0 ${isDarkMode ? 'border-teal-500/30' : 'border-gray-200'}`} 
                                    onClick={() => {
                                        let allImgs = [];
                                        if (proj.img) allImgs.push(proj.img);
                                        if (proj.images && Array.isArray(proj.images)) {
                                            allImgs = [...allImgs, ...proj.images];
                                        }
                                        if (allImgs.length > 0) {
                                            safeOpenModal(setActiveGallery, { list: allImgs, index: 0, title: proj.name });
                                            playSynthSound(800, 'sine', 0.1);
                                        }
                                    }}
                                    onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                >
                                  <img src={proj.img} decoding="async" alt={proj.name} loading="lazy" className="w-full h-full object-contain mix-blend-multiply group-hover/img:scale-110 transition-transform duration-700 p-2" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-transparent opacity-60 pointer-events-none"></div>
                                  
                                  {proj.images && proj.images.length > 0 && (
                                      <div className="absolute top-2 left-2 bg-slate-900/80 text-white font-mono text-xs px-2 py-1 rounded-md border border-white/10 backdrop-blur-md z-10">
                                          <i className="fa-regular fa-images"></i> +{proj.images.length}
                                      </div>
                                  )}

                                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 bg-teal-900/20 backdrop-blur-[2px]">
                                     <i className="fa-solid fa-expand text-4xl text-white drop-shadow-xl"></i>
                                  </div>
                                </div>
                              )}
                              <div className="mb-4">
                                 <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-200 inline-block mb-3">
                                    {proj.category || 'عام'}
                                 </span>
                                 <h3 className={`text-xl font-black mb-2 break-words ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{proj.name}</h3>
                                 <p className={`text-sm leading-relaxed line-clamp-4 break-words ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>{proj.desc}</p>
                              </div>
                              <div className={`mt-auto pt-4 border-t flex justify-between items-center opacity-50 group-hover:opacity-100 transition-opacity ${isDarkMode ? 'border-teal-500/10' : 'border-gray-100'}`}>
                                 <span className="text-xs text-teal-600 font-mono"><i className="fa-solid fa-check-circle"></i> مكتمل</span>
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
           </div>
        </div>
      )}

      {isMyOrdersOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-6 transition-opacity duration-300">
          <div 
            className={`absolute inset-0 backdrop-blur-sm ${isDarkMode ? 'bg-slate-900/90' : 'bg-slate-800/70'}`} 
            onClick={() => safeCloseModal(setIsMyOrdersOpen, false)}
          ></div>

          <div className={`relative w-full max-w-4xl h-[85vh] flex flex-col border rounded-3xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-[#0f172a] border-teal-500/30' : 'bg-slate-50 border-teal-200'}`}>
            
            <div className={`flex justify-between items-center p-5 border-b ${isDarkMode ? 'border-teal-500/20 bg-slate-800/50' : 'border-gray-200 bg-white'}`}>
              <h2 className={`text-xl sm:text-2xl font-black flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                <i className="fa-solid fa-bag-shopping text-emerald-500"></i> {t.myOrders} ({myOrders.length})
              </h2>
              <button 
                onClick={() => safeCloseModal(setIsMyOrdersOpen, false)} 
                onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                className={`w-10 h-10 rounded-full border transition-all flex justify-center items-center ${isDarkMode ? 'border-teal-500/30 bg-slate-900/60 text-teal-400 hover:bg-red-500 hover:text-white' : 'border-gray-200 bg-white text-gray-500 hover:bg-red-50 hover:text-red-600'}`}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>

            <div className="flex-grow p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-4">
              {myOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <i className={`fa-solid fa-receipt text-6xl mb-4 ${isDarkMode ? 'text-teal-500/20' : 'text-slate-300'}`}></i>
                  <h3 className={`text-lg font-bold ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>لا توجد طلبات مسجلة حتى الآن</h3>
                  <p className="text-gray-500 mt-2 text-xs">ستظهر قائمة مشترياتك هنا تلقائياً بعد تأكيد أي طلب.</p>
                </div>
              ) : (
                myOrders.map((order) => (
                  <div key={order.id} className={`border rounded-2xl p-4 sm:p-5 shadow-md ${isDarkMode ? 'bg-slate-800/50 border-teal-500/20' : 'bg-white border-gray-200'}`}>
                    
                    <div className={`flex flex-wrap justify-between items-center gap-2 pb-3 mb-3 border-b ${isDarkMode ? 'border-teal-500/10' : 'border-gray-100'}`}>
                      <div>
                        <span className="font-mono text-xs font-bold bg-teal-500/10 text-teal-500 px-2.5 py-1 rounded-lg border border-teal-500/20">
                          #{order.id?.slice(-6).toUpperCase()}
                        </span>
                        <span className={`text-xs mr-3 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>
                          {new Date(order.timestamp).toLocaleString('ar-IQ')}
                        </span>
                      </div>
                      <div className="text-sm font-black font-mono text-emerald-500">
                        الإجمالي: {order.totalAmount?.toLocaleString()} {t.currency}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {(order.items || []).map((item, idx) => (
                        <div key={idx} className={`flex items-center justify-between p-2 rounded-xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-700/50' : 'bg-slate-50 border-gray-100'}`}>
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={item.image} alt={item.name} className="w-10 h-10 bg-white rounded-lg p-1 object-contain mix-blend-multiply shrink-0" />
                            <div className="min-w-0">
                              <p className={`text-xs sm:text-sm font-bold truncate ${isDarkMode ? 'text-gray-200' : 'text-slate-800'}`}>{item.name}</p>
                              <p className="text-[11px] font-mono text-teal-500">
                                {item.price?.toLocaleString()} {t.currency} × {item.qty}
                              </p>
                            </div>
                          </div>
                          <span className={`font-mono text-xs font-bold shrink-0 ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>
                            {(item.price * item.qty).toLocaleString()} {t.currency}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className={`mt-3 pt-2 border-t flex flex-wrap justify-between items-center text-[11px] ${isDarkMode ? 'border-teal-500/10 text-gray-400' : 'border-gray-100 text-slate-500'}`}>
                      <span><i className="fa-solid fa-location-dot ml-1 text-teal-500"></i> {order.location}</span>
                      <span>أجور التوصيل: {order.deliveryFee === 0 ? 'مجاني' : `${order.deliveryFee?.toLocaleString()} ${t.currency}`}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

      {activeGallery && (
        <div className="fixed inset-0 z-[9999999] bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-xl transition-opacity duration-300">
            <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-50 bg-gradient-to-b from-black/90 to-transparent">
                <h3 className="text-white font-bold text-lg sm:text-xl drop-shadow-md truncate max-w-[80%] pr-2">{activeGallery.title}</h3>
                <button onClick={() => { safeCloseModal(setActiveGallery, null); playSynthSound(400, 'sine', 0.1); }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="text-white hover:text-red-500 transition-colors bg-white/10 p-2 sm:p-3 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center backdrop-blur-md hover:bg-red-500/20 flex-shrink-0">
                    <i className="fas fa-times text-xl sm:text-2xl"></i>
                </button>
            </div>

            <div className="relative w-full max-w-6xl h-[60vh] sm:h-[70vh] flex items-center justify-center mb-4 mt-12 sm:mt-16">
                {activeGallery.list.length > 1 && (
                    <button onClick={(e) => {
                        e.stopPropagation();
                        setActiveGallery(prev => ({...prev, index: prev.index === 0 ? prev.list.length - 1 : prev.index - 1}));
                        playSynthSound(1000, 'triangle', 0.05);
                    }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="absolute left-2 sm:left-10 z-10 w-10 h-10 sm:w-16 sm:h-16 flex items-center justify-center bg-black/50 text-white rounded-full border border-teal-500/30 hover:bg-teal-50 hover:text-black transition-all hover:scale-110">
                        <i className="fas fa-chevron-left text-lg sm:text-2xl"></i>
                    </button>
                )}

                <div className="w-full h-full bg-white rounded-xl sm:rounded-3xl p-4 sm:p-8 flex items-center justify-center border-4 border-slate-800 shadow-[0_0_50px_rgba(20,184,166,0.15)] relative">
                   <img 
                       src={activeGallery.list[activeGallery.index]} 
                       className="max-w-full max-h-full object-contain mix-blend-multiply transition-all duration-500" 
                       alt={`View ${activeGallery.index + 1}`} 
                   />
                </div>

                {activeGallery.list.length > 1 && (
                    <button onClick={(e) => {
                        e.stopPropagation();
                        setActiveGallery(prev => ({...prev, index: prev.index === prev.list.length - 1 ? 0 : prev.index + 1}));
                        playSynthSound(1000, 'triangle', 0.05);
                    }} onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive} className="absolute right-2 sm:right-10 z-10 w-10 h-10 sm:w-16 sm:h-16 flex items-center justify-center bg-black/50 text-white rounded-full border border-teal-500/30 hover:bg-teal-500 hover:text-black transition-all hover:scale-110">
                        <i className="fas fa-chevron-right text-lg sm:text-2xl"></i>
                    </button>
                )}
            </div>

            {activeGallery.list.length > 1 && (
                <div className="w-full max-w-4xl bg-slate-900/80 p-3 sm:p-4 rounded-3xl border border-teal-500/30 backdrop-blur-md flex flex-col items-center shadow-2xl shrink-0">
                    <span className="text-teal-400 font-mono text-[10px] sm:text-xs font-bold mb-2 sm:mb-3 tracking-widest">
                        IMAGE {activeGallery.index + 1} OF {activeGallery.list.length}
                    </span>
                    <div className="flex gap-2 sm:gap-4 overflow-x-auto custom-scrollbar w-full px-2 pb-2 justify-start sm:justify-center items-center">
                        {activeGallery.list.map((img, idx) => (
                            <button 
                                key={idx}
                                onClick={() => {
                                    setActiveGallery(prev => ({...prev, index: idx}));
                                    playSynthSound(1200, 'triangle', 0.05);
                                }}
                                onMouseEnter={handleMouseEnterInteractive} onMouseLeave={handleMouseLeaveInteractive}
                                className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all duration-300 p-1 ${activeGallery.index === idx ? 'border-teal-400 scale-105 sm:scale-110 shadow-[0_0_20px_rgba(20,184,166,0.4)]' : 'border-transparent opacity-50 hover:opacity-100 hover:border-teal-500/50'}`}
                            >
                                <img src={img} className="w-full h-full object-contain mix-blend-multiply" alt={`thumb ${idx}`} />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
      )}

    </div>
  );
}

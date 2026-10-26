import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, Calendar, Plus, Search,
  Edit, Trash2, CheckCircle2, AlertCircle, Printer, Download, Eye, X, ArrowUpRight, ShieldCheck, Filter, MapPin, FileText, Settings, Menu, Gift, BookOpen, Mail, QrCode, BarChart2, ChevronRight, LogOut, Leaf, Truck,
  Copy, Check, Percent
} from 'lucide-react';
import { products as initialProductsData } from '../data/products';
import { coupons as initialCouponsData } from '../data/coupons';
import { stores as initialStoresData } from '../data/stores';
import { blogs as initialBlogsData } from '../data/blogs';
import { services as initialServicesData } from '../data/gardenServices';
import { navigationData as initialNavData } from '../data/navigation';
import { categories as initialCategoriesData } from '../data/categories';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/axios';
import AdminOrdersManagement from '../components/admin/AdminOrdersManagement';
import AdminQRCodesManagement from '../components/admin/AdminQRCodesManagement';
import AdminSalesReports from '../components/admin/AdminSalesReports';
import AdminIndiaPostDashboard from '../components/admin/AdminIndiaPostDashboard';
import AdminGiftsManagement from '../components/admin/AdminGiftsManagement';
import OrderInvoiceModal from '../components/ui/OrderInvoiceModal';
import { getSiteChargesSettings, saveSiteChargesSettings, getProductEffectiveCharges } from '../utils/siteSettings';
import { autoTranslateProduct, findCatalogTranslation } from '../utils/translator';

const initialOffersData = [
  { id: 1, tag: 'BUY ANY', title: '4 @ ₹799', subtitle: 'WITH GROPOT', img: '/images/bundle_offer_1.png', link: '/collections/fertilizers' },
  { id: 2, tag: 'BUY ANY', title: '4 @ ₹999', subtitle: 'WITH KRISH POT', img: '/images/bundle_offer_2.png', link: '/collections/fertilizers' },
  { id: 3, tag: 'BUY ANY', title: '4 @ ₹1199', subtitle: 'WITH LAGOS POT', img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&h=600&fit=crop', link: '/collections/fertilizers' }
];

const initialCareGuidesData = [
  { id: 1, title: 'Fiddle Leaf Fig Care Manual', description: 'Everything you need to know about watering, light, and humidity for your Fiddle Leaf Fig.', fileUrl: '/docs/Fiddle_Leaf_Fig_Care.pdf' },
  { id: 2, title: 'Indoor Succulent Guide', description: 'Expert advice on preventing root rot and ensuring your succulents thrive indoors.', fileUrl: '/docs/Succulent_Guide.pdf' }
];

const initialPoliciesData = [
  { id: 1, title: 'Shipping Policy', description: 'Detailed information regarding our shipping rates, methods, and expected delivery timelines.', fileUrl: '/docs/Shipping_Policy.pdf' },
  { id: 2, title: 'Refund Policy', description: 'Comprehensive guide to our 30-day money-back guarantee, return procedures, and refund eligibility.', fileUrl: '/docs/Refund_Policy.pdf' }
];

const initialOrdersData = [
  { id: '1', orderId: 'Sunttekagro-89412', name: 'Rameshwar Kumar', phone: '9876543210', itemsCount: 3, totalAmount: 1447, paymentMethod: 'UPI', status: 'PLACED', date: '2026-07-28', address: '102 Green Enclave, M.G. Road, Pune' },
  { id: '2', orderId: 'Sunttekagro-74819', name: 'Priya Sharma', phone: '9823019283', itemsCount: 2, totalAmount: 898, paymentMethod: 'CARD', status: 'PACKING', date: '2026-07-27', address: '45 Lotus Heights, Bandra West, Mumbai' },
  { id: '3', orderId: 'Sunttekagro-61294', name: 'Ankit Patel', phone: '9123849201', itemsCount: 1, totalAmount: 449, paymentMethod: 'COD', status: 'SHIPPED', date: '2026-07-26', address: '12 Rose Villa, Connaught Place, New Delhi' },
  { id: '4', orderId: 'Sunttekagro-50182', name: 'Sneha Deshmukh', phone: '9765412309', itemsCount: 4, totalAmount: 2190, paymentMethod: 'UPI', status: 'DELIVERED', date: '2026-07-25', address: '88 Orchid Towers, Indiranagar, Bangalore' },
];

const initialCustomersData = [
  { id: 'c1', name: 'Rameshwar Kumar', email: 'rameshwar@example.com', phone: '9876543210', ordersCount: 4, totalSpent: 4890, status: 'VIP' },
  { id: 'c2', name: 'Priya Sharma', email: 'priya@example.com', phone: '9823019283', ordersCount: 2, totalSpent: 1890, status: 'Active' },
  { id: 'c3', name: 'Ankit Patel', email: 'ankit@example.com', phone: '9123849201', ordersCount: 1, totalSpent: 449, status: 'Active' },
  { id: 'c4', name: 'Sneha Deshmukh', email: 'sneha@example.com', phone: '9765412309', ordersCount: 3, totalSpent: 3590, status: 'VIP' },
];

const initialDoctorBookings = [
  { id: 'b1', name: 'Rohan Mehta', phone: '9812039481', issue: 'Yellowing leaves on Peace Lily', slot: 'Today 5:30 PM' },
  { id: 'b2', name: 'Kavita Roy', phone: '9920192831', issue: 'White spots on Monstera soil', slot: 'Tomorrow 11:00 AM' },
];

const ImageUploader = ({ value, onChange, placeholder = 'Image URL (or upload local)', allowVideo = false }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (!isImage && (!allowVideo || !isVideo)) {
        alert(allowVideo ? 'Please select an image or video file' : 'Please select an image file');
        return;
      }

      const reader = new FileReader();
      
      if (isVideo) {
        if (file.size > 50000000) {
          alert('Video file is too large! Please keep it under 50MB.');
          return;
        }
        reader.onloadend = () => {
          onChange(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onloadend = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const maxSize = 800;
            
            if (width > maxSize || height > maxSize) {
              if (width > height) {
                height = Math.round((height * maxSize) / width);
                width = maxSize;
              } else {
                width = Math.round((width * maxSize) / height);
                height = maxSize;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            onChange(dataUrl);
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      }
    }
  };

  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <input 
        type="text" 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        style={{ flex: 1, padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} 
        placeholder={placeholder} 
      />
      <button 
        type="button" 
        onClick={() => fileInputRef.current?.click()}
        style={{ padding: '8px 12px', background: '#f8fafc', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.85rem', fontWeight: 600 }}
      >
        Upload File
      </button>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept={allowVideo ? "image/*,video/mp4,video/webm" : "image/*"} 
        style={{ display: 'none' }} 
      />
    </div>
  );
};

const CustomSelect = ({ value, onChange, options, placeholder = "Select..." }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  
  const selectedLabel = options.find(o => o.value === value)?.label || value || placeholder;
  const filteredOptions = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()));
  const showAddNew = search.trim() !== '' && !options.some(o => o.label.toLowerCase() === search.trim().toLowerCase());

  return (
    <div style={{ position: 'relative' }} tabIndex={0} onBlur={(e) => { 
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setOpen(false); 
            setSearch('');
        }
    }}>
      <div 
        onClick={() => setOpen(true)}
        style={{ width: '100%', height: 38, padding: '0 12px', border: open ? '1px solid var(--green-primary)' : '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'text', outline: 'none' }}
      >
        {open ? (
          <input 
            type="text" 
            autoFocus
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search or add new..." 
            style={{ border: 'none', outline: 'none', boxShadow: 'none', padding: 0, margin: 0, width: '100%', fontSize: '0.85rem', background: 'transparent', color: 'inherit' }}
            className="custom-select-search-input"
          />
        ) : (
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedLabel}</span>
        )}
        <div onClick={(e) => { e.stopPropagation(); setOpen(!open); setSearch(''); }} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', display: 'flex', color: '#64748b', cursor: 'pointer', padding: 4 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </div>
      </div>
      {open && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', zIndex: 1700, maxHeight: 220, overflowY: 'auto' }}>
          {filteredOptions.length > 0 ? filteredOptions.map(opt => (
            <div 
              key={opt.value} 
              onClick={() => { onChange({ target: { value: opt.value } }); setOpen(false); setSearch(''); }} 
              style={{ padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', background: value === opt.value ? '#f1f5f9' : '#fff', color: '#0f172a' }} 
              onMouseEnter={e => e.target.style.background = '#f8fafc'} 
              onMouseLeave={e => e.target.style.background = value === opt.value ? '#f1f5f9' : '#fff'}
            >
              {opt.label}
            </div>
          )) : !showAddNew && (
            <div style={{ padding: '8px 12px', fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
              No matches found
            </div>
          )}
          {showAddNew && (
            <div 
              onClick={() => { 
                onChange({ target: { value: search.trim() } }); 
                setOpen(false); 
                setSearch(''); 
              }} 
              style={{ padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', background: '#f0fdf4', color: '#166534', borderTop: '1px solid #dcfce7', fontWeight: 600 }}
              onMouseEnter={e => e.target.style.background = '#dcfce7'} 
              onMouseLeave={e => e.target.style.background = '#f0fdf4'}
            >
              + Create "{search.trim()}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AdminPage = () => {
  const { showToast } = useToast();
  const { logout, user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const validTabs = [
    'overview', 'reports', 'products', 'qrcodes', 'orders', 'india-post',
    'customers', 'coupons', 'stores', 'blogs', 'offers', 'messages',
    'subscribers', 'navigation', 'settings', 'care_guides', 'policies', 'categories'
  ];

  // Initialize active tab from URL query param or localStorage so page refresh stays on current page
  const [activeTab, setActiveTab] = useState(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab && validTabs.includes(urlTab)) return urlTab;
    try {
      const savedTab = localStorage.getItem('sunttek_admin_active_tab');
      if (savedTab && validTabs.includes(savedTab)) return savedTab;
    } catch (e) {}
    return 'overview';
  });

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
    try {
      localStorage.setItem('sunttek_admin_active_tab', tabId);
    } catch (e) {}
  };

  // Sync state if URL search params change (e.g. back/forward browser navigation)
  useEffect(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab && validTabs.includes(urlTab) && urlTab !== activeTab) {
      setActiveTab(urlTab);
      try {
        localStorage.setItem('sunttek_admin_active_tab', urlTab);
      } catch (e) {}
    } else if (!urlTab && activeTab) {
      setSearchParams({ tab: activeTab }, { replace: true });
    }
  }, [searchParams]);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [ordersList, setOrdersList] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  const [subscribersList, setSubscribersList] = useState([]);

  const fetchOrders = async () => {
    try {
      const data = await apiFetch('/orders');
      setOrdersList(data || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      showToast('API Error: ' + err.message, 'error');
    }
  };

  const fetchCustomers = async () => {
    try {
      const data = await apiFetch('/users/admin/customers');
      setCustomersList(data || []);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
      showToast('API Error: ' + err.message, 'error');
    }
  };

  const fetchSubscribers = async () => {
    try {
      const data = await apiFetch('/subscribers');
      setSubscribersList(data || []);
    } catch (err) {
      console.error('Failed to fetch subscribers:', err);
    }
  };

  const fetchStores = async () => {
    try {
      const data = await apiFetch('/stores');
      if (Array.isArray(data) && data.length > 0) {
        setStoresList(data);
      }
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    }
  };

  const fetchCoupons = async () => {
    try {
      const data = await apiFetch('/coupons');
      if (Array.isArray(data)) {
        saveCouponsList(data);
        return data;
      }
    } catch (err) {
      console.warn('Failed to fetch coupons from backend API, using local storage:', err);
    }
  };

  const fetchOffers = async () => {
    try {
      const data = await apiFetch('/offers');
      if (Array.isArray(data)) {
        saveOffersList(data);
        return data;
      }
    } catch (err) {
      console.warn('Failed to fetch offers from backend API, using local storage:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchOrders();
      fetchCustomers();
      fetchSubscribers();
      fetchStores();
      fetchCoupons();
      fetchOffers();
    }
  }, [user]);

  // Persist orders/customers is now handled by the backend API.

  // State Management with LocalStorage Persistence
  const [productsList, setProductsList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map(p => ({
          ...p,
          subtitle: p.subtitle === 'Stunning fertilizer for your space' ? '' : (p.subtitle || '')
        }));
      }
      return initialProductsData;
    } catch (err) {
      return initialProductsData;
    }
  });

  // Persist products list changes to localStorage
  const saveProductsList = (newList) => {
    setProductsList(newList);
    try {
      localStorage.setItem('Sunttekagro_admin_products', JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save products to localStorage', err);
    }
  };

  const [couponsList, setCouponsList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_coupons');
      return saved ? JSON.parse(saved) : initialCouponsData;
    } catch { return initialCouponsData; }
  });
  const saveCouponsList = (newList) => {
    setCouponsList(newList);
    try {
      localStorage.setItem('Sunttekagro_admin_coupons', JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save coupons', err);
    }
  };
  const [storesList, setStoresList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_stores');
      if (saved) return JSON.parse(saved);
    } catch {}
    
    if (initialStoresData && !Array.isArray(initialStoresData)) {
       const flattened = [];
       Object.entries(initialStoresData).forEach(([cityKey, cityStores]) => {
          cityStores.forEach(s => flattened.push({ ...s, city: cityKey.charAt(0).toUpperCase() + cityKey.slice(1), id: String(Math.random()) }));
       });
       return flattened;
    }
    return initialStoresData || [];
  });
  const [blogsList, setBlogsList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_blogs');
      return saved ? JSON.parse(saved) : initialBlogsData;
    } catch { return initialBlogsData; }
  });
  const [servicesList, setServicesList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_services');
      return saved ? JSON.parse(saved) : initialServicesData;
    } catch { return initialServicesData; }
  });
  const [offersList, setOffersList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_offers');
      return saved ? JSON.parse(saved) : initialOffersData;
    } catch { return initialOffersData; }
  });
  const saveOffersList = (newList) => {
    setOffersList(newList);
    try {
      localStorage.setItem('Sunttekagro_admin_offers', JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save offers', err);
    }
  };
  const [careGuidesList, setCareGuidesList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_care_guides');
      return saved ? JSON.parse(saved) : initialCareGuidesData;
    } catch { return initialCareGuidesData; }
  });
  const [policiesList, setPoliciesList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_policies');
      return saved ? JSON.parse(saved) : initialPoliciesData;
    } catch { return initialPoliciesData; }
  });
  const [categoriesList, setCategoriesList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_categories');
      return saved ? JSON.parse(saved) : initialCategoriesData;
    } catch { return initialCategoriesData; }
  });
  const saveCategoriesList = (newList) => {
    setCategoriesList(newList);
    try {
      localStorage.setItem('Sunttekagro_admin_categories', JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save categories', err);
    }
  };
  const [messagesList, setMessagesList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_messages');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [navList, setNavList] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_navigation');
      if (saved) {
        let parsed = JSON.parse(saved);
        if (!parsed.some(item => item.label === 'Fertilizers')) {
          parsed = [{ label: 'Fertilizers', href: '/collections/fertilizers' }, ...parsed];
          localStorage.setItem('Sunttekagro_admin_navigation', JSON.stringify(parsed));
        }
        return parsed;
      }
      return initialNavData;
    } catch { return initialNavData; }
  });

  const saveNavList = (newList) => {
    setNavList(newList);
    try {
      localStorage.setItem('Sunttekagro_admin_navigation', JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save nav to localStorage', err);
    }
  };
  const [announcementText, setAnnouncementText] = useState(() => {
    return localStorage.getItem('Sunttekagro_admin_announcement') || 'Free Shipping on Orders Above ₹250';
  });

  const [chargesSettings, setChargesSettings] = useState(() => getSiteChargesSettings());

  const [heroSettings, setHeroSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_hero');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.imageUrl || parsed.imageUrl !== '/images/hero_main.jpg') {
          parsed.imageUrl = '/images/hero_main.jpg';
        }
        if (!parsed.mobileImageUrl || parsed.mobileImageUrl.includes('hero_main.jpg')) {
          parsed.mobileImageUrl = '/pro_img/Untitled%20design%20(2).png';
        }
        if (!parsed.mainTitle || parsed.mainTitle === 'NATURE\nTO YOUR HOME') {
          parsed.smallTitle = 'Nourishing';
          parsed.mainTitle = 'SOIL HEALTH\nFOR HIGHER YIELDS';
          parsed.description = 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.';
        }
        return parsed;
      }
      return {
        smallTitle: 'Nourishing',
        mainTitle: 'SOIL HEALTH\nFOR HIGHER YIELDS',
        description: 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.',
        buttonText: 'SHOP NOW',
        imageUrl: '/images/hero_main.jpg',
        mobileImageUrl: '/pro_img/Untitled%20design%20(2).png'
      };
    } catch {
      return {
        smallTitle: 'Nourishing',
        mainTitle: 'SOIL HEALTH\nFOR HIGHER YIELDS',
        description: 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.',
        buttonText: 'SHOP NOW',
        imageUrl: '/images/hero_main.jpg',
        mobileImageUrl: '/pro_img/Untitled%20design%20(2).png'
      };
    }
  });

  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    const loadServerSettings = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data?.settings) {
            if (data.settings.announcementText) {
              setAnnouncementText(data.settings.announcementText);
              localStorage.setItem('Sunttekagro_admin_announcement', data.settings.announcementText);
            }
            if (data.settings.heroSettings) {
              setHeroSettings(prev => ({ ...prev, ...data.settings.heroSettings }));
              localStorage.setItem('Sunttekagro_admin_hero', JSON.stringify(data.settings.heroSettings));
            }
            if (data.settings.chargesSettings) {
              setChargesSettings(prev => ({ ...prev, ...data.settings.chargesSettings }));
              saveSiteChargesSettings(data.settings.chargesSettings);
            }
          }
        }
      } catch (err) {
        console.warn('Could not load server settings:', err.message);
      }
    };
    loadServerSettings();
  }, []);

  const [giftsCount, setGiftsCount] = useState(0);

  useEffect(() => {
    const fetchGiftsCount = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/gifts`);
        if (res.ok) {
          const data = await res.json();
          setGiftsCount((data.gifts || []).length);
        }
      } catch {}
    };
    fetchGiftsCount();
    window.addEventListener('gifts_updated', fetchGiftsCount);
    return () => window.removeEventListener('gifts_updated', fetchGiftsCount);
  }, []);

  const [editingNav, setEditingNav] = useState(null);
  const [newTopMenu, setNewTopMenu] = useState({ label: '', href: '', megaMenu: false });

  const handleAddTopMenu = (e) => {
    e.preventDefault();
    if (!newTopMenu.label || !newTopMenu.href) return;
    const item = { ...newTopMenu, columns: newTopMenu.megaMenu ? [] : undefined };
    saveNavList([...navList, item]);
    setNewTopMenu({ label: '', href: '', megaMenu: false });
    showToast(`Added new menu item!`, 'cart');
  };

  const handleRemoveTopMenu = (idx) => {
    const arr = [...navList];
    arr.splice(idx, 1);
    saveNavList(arr);
    showToast(`Removed menu item!`, 'cart');
  };

  const handleSaveNavEdit = () => {
    const arr = [...navList];
    arr[editingNav.idx] = editingNav.item;
    saveNavList(arr);
    setEditingNav(null);
    showToast(`Navigation saved!`, 'cart');
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modals
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [addCouponOpen, setAddCouponOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [addBlogOpen, setAddBlogOpen] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [addOfferOpen, setAddOfferOpen] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [addCareGuideOpen, setAddCareGuideOpen] = useState(false);
  const [editingCareGuideId, setEditingCareGuideId] = useState(null);
  const [addPolicyOpen, setAddPolicyOpen] = useState(false);
  const [editingPolicyId, setEditingPolicyId] = useState(null);
  const [editCategoryOpen, setEditCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', slug: '', image: '', fallbackImg: '' });
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // New Product Form State
  const emptyProductState = {
    name: '',
    subtitle: '',
    category: 'fertilizers',
    price: '',
    mrp: '',
    priority: 0,
    rewardPoints: 0,
    courierType: 'included',
    courierCharge: '',
    image: '',
    gallery: [],
    badge: 'New',
    isComingSoon: false,
    description: '',
    careWater: 'Apply according to crop requirement',
    careLight: 'Store in cool dry place',
    careTemp: 'Normal Room Temp',
    careHumidity: 'Moderate to high',
    customVariants: [{ size: '', price: '', mrp: '' }],
    extraCharges: {
      shippingFee: '',
      freeShippingThreshold: '',
      handlingFee: '',
      gstRate: '',
      gstType: 'default',
      isCodAvailable: 'default'
    },
    translations: {
      mr: { name: '', subtitle: '', description: '' },
      hi: { name: '', subtitle: '', description: '' },
      kn: { name: '', subtitle: '', description: '' }
    }
  };

  const [newProduct, setNewProduct] = useState(emptyProductState);
  const [prodLangTab, setProdLangTab] = useState('en'); // 'en' | 'mr' | 'hi' | 'kn'
  const [isAutoTranslating, setIsAutoTranslating] = useState(false);

  // Coupon Form State
  const emptyCouponState = {
    code: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    discountPercent: 10,
    minSpend: 999,
    applyTo: 'ALL',
    productIds: [],
    maxUses: '',
    description: '',
    isActive: true
  };

  const [newCoupon, setNewCoupon] = useState(emptyCouponState);
  const [couponProductSearch, setCouponProductSearch] = useState('');
  const [copiedCouponCode, setCopiedCouponCode] = useState('');

  // New Store Form
  const [newStore, setNewStore] = useState({ city: '', name: '', address: '', phone: '', mapsUrl: '', hours: '10:00 AM – 9:00 PM', image: '' });

  // New Blog Form
  const [newBlog, setNewBlog] = useState({ title: '', category: 'Fertilizer Care', excerpt: '', image: '', readTime: '5 min read' });

  // New Service Form
  const [newService, setNewService] = useState({ name: '', desc: '', features: '', price: '', image: '', icon: '🌿' });
  const emptyOfferState = {
    tag: 'BUY ANY',
    title: '',
    subtitle: '',
    img: '',
    link: '/collections/fertilizers',
    priority: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  };
  const [newOffer, setNewOffer] = useState(emptyOfferState);
  const [offerProductSearch, setOfferProductSearch] = useState('');
  const [newCareGuide, setNewCareGuide] = useState({ title: '', description: '', fileUrl: '' });
  const [newPolicy, setNewPolicy] = useState({ title: '', description: '', fileUrl: '' });

  const [saveProgress, setSaveProgress] = useState({
    isOpen: false,
    status: 'idle', // 'saving' | 'success' | 'error'
    message: '',
    error: ''
  });

  // Load products from DB on component mount and refetch after updates
  const fetchProducts = async () => {
    try {
      const data = await apiFetch('/products');
      if (Array.isArray(data)) {
        const cleaned = data.map(p => ({
          ...p,
          subtitle: p.subtitle === 'Stunning fertilizer for your space' ? '' : (p.subtitle || '')
        }));
        saveProductsList(cleaned);
        return cleaned;
      }
    } catch (err) {
      console.warn('API sync fallback to local storage:', err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Actions
  const handleToggleStock = (id) => {
    const updated = productsList.map(p => p.id === id ? { ...p, badge: p.badge === 'Sold Out' ? 'Bestseller' : 'Sold Out' } : p);
    saveProductsList(updated);
    showToast('Product stock toggled!', 'cart');
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('API delete error fallback:', err.message);
    }
    const updated = productsList.filter(p => p.id !== id);
    saveProductsList(updated);
    showToast('Product deleted from inventory & DB', 'cart');
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrdersList(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    showToast(`Order ${orderId} updated to ${newStatus}`, 'cart');
  };

  const handleAutoTranslateProduct = async () => {
    if (!newProduct.name || !newProduct.name.trim()) {
      showToast('⚠️ Please enter an English Product Name first.', 'error');
      return;
    }
    setIsAutoTranslating(true);
    showToast('🌐 Generating translations for Marathi, Hindi & Kannada...', 'cart');
    try {
      const generated = await autoTranslateProduct({
        name: newProduct.name,
        subtitle: newProduct.subtitle,
        description: newProduct.description
      });
      setNewProduct(prev => ({
        ...prev,
        translations: {
          mr: { ...prev.translations?.mr, ...generated.mr },
          hi: { ...prev.translations?.hi, ...generated.hi },
          kn: { ...prev.translations?.kn, ...generated.kn }
        }
      }));
      showToast('✨ Successfully generated Marathi, Hindi & Kannada translations!', 'cart');
    } catch (err) {
      console.error('Auto translation error:', err);
      showToast('Auto translation error. Please try again.', 'error');
    } finally {
      setIsAutoTranslating(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    setSaveProgress({
      isOpen: true,
      status: 'saving',
      message: editingProductId ? `Updating "${newProduct.name}" in database...` : `Saving "${newProduct.name}" to database...`,
      error: ''
    });

    const priceNum = parseFloat(newProduct.price);
    const mrpNum = parseFloat(newProduct.mrp) || Math.round(priceNum * 1.3);
    const priorityNum = parseInt(newProduct.priority, 10) || 0;
    let cleanSlug = newProduct.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || `product-${Date.now()}`;
    if (productsList.some(p => p.slug === cleanSlug && p.id !== editingProductId)) {
      cleanSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
    }
    const defaultImage = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&h=600&fit=crop';
    const imageUrl = newProduct.image.trim() || defaultImage;

    const additionalGallery = (newProduct.gallery || []).filter(url => typeof url === 'string' && url.trim() !== '');
    const finalGallery = [imageUrl, ...additionalGallery];
    const isComingSoonFlag = newProduct.isComingSoon || newProduct.badge === 'Coming Soon';

    const pExtra = newProduct.extraCharges || {};
    const extraCharges = {
      shippingFee: (pExtra.shippingFee !== '' && pExtra.shippingFee !== undefined && pExtra.shippingFee !== null) ? parseFloat(pExtra.shippingFee) : '',
      freeShippingThreshold: (pExtra.freeShippingThreshold !== '' && pExtra.freeShippingThreshold !== undefined && pExtra.freeShippingThreshold !== null) ? parseFloat(pExtra.freeShippingThreshold) : '',
      handlingFee: (pExtra.handlingFee !== '' && pExtra.handlingFee !== undefined && pExtra.handlingFee !== null) ? parseFloat(pExtra.handlingFee) : '',
      gstRate: (pExtra.gstRate !== '' && pExtra.gstRate !== undefined && pExtra.gstRate !== null) ? parseFloat(pExtra.gstRate) : '',
      gstType: pExtra.gstType || 'default',
      isCodAvailable: pExtra.isCodAvailable || 'default'
    };

    const courierType = extraCharges.shippingFee === 0 ? 'included' : (extraCharges.shippingFee > 0 ? 'extra' : (newProduct.courierType === 'extra' ? 'extra' : 'included'));
    const courierCharge = extraCharges.shippingFee > 0 ? extraCharges.shippingFee : (parseFloat(newProduct.courierCharge) || 0);
    const cleanSubtitle = (typeof newProduct.subtitle === 'string' && newProduct.subtitle.trim()) ? newProduct.subtitle.trim() : '';

    const created = {
      slug: cleanSlug,
      name: newProduct.name.trim(),
      subtitle: cleanSubtitle,
      price: priceNum,
      mrp: mrpNum,
      priority: priorityNum,
      rewardPoints: parseInt(newProduct.rewardPoints, 10) || 0,
      courierType: courierType,
      courierCharge: courierCharge,
      extraCharges: extraCharges,
      category: newProduct.category || 'fertilizers',
      badge: isComingSoonFlag ? 'Coming Soon' : (newProduct.badge === 'None' ? '' : newProduct.badge),
      isComingSoon: isComingSoonFlag,
      image: imageUrl,
      gallery: finalGallery,
      description: newProduct.description.trim() || `${newProduct.name} is a vibrant and healthy fertilizer suitable for home and office spaces.`,
      rating: 5.0,
      reviews: 1,
      inStock: true,
      tags: [newProduct.category, 'indoor', 'greenery'],
      translations: newProduct.translations || null,
      careGuide: {
        water: newProduct.careWater || 'Water weekly',
        light: newProduct.careLight || 'Bright indirect light',
        temperature: newProduct.careTemp || '18-30°C',
        humidity: newProduct.careHumidity || 'Moderate',
        courierType: courierType,
        courierCharge: courierCharge,
        extraCharges: extraCharges,
        translations: newProduct.translations || null
      },
      variants: newProduct.customVariants?.filter(v => v.size.trim() !== '').length > 0 
        ? (() => {
            const validVariants = newProduct.customVariants.filter(v => v.size.trim() !== '');
            const isSingle = validVariants.length === 1;
            return validVariants.map((v, idx) => ({ 
              id: Date.now() + idx, 
              size: v.size.trim(), 
              price: isSingle ? priceNum : (parseFloat(v.price) || priceNum),
              mrp: isSingle ? mrpNum : (parseFloat(v.mrp) || (parseFloat(v.price) ? Math.round(parseFloat(v.price) * 1.5) : (mrpNum || priceNum)))
            }));
          })()
        : [
            { id: Date.now() + 1, size: 'Default', price: priceNum, mrp: mrpNum }
          ],
      frontendUrl: window.location.origin
    };

    try {
      if (editingProductId) {
        await apiFetch(`/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(created)
        });
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: JSON.stringify(created)
        });
      }

      // Automatically add new category to navigation if new
      const categoryName = newProduct.category.trim();
      if (categoryName) {
        const isExistingNav = navList[0]?.columns?.[0]?.links.some(l => l.name.toLowerCase() === categoryName.toLowerCase());
        if (!isExistingNav) {
          const updatedNav = [...navList];
          if (updatedNav[0]?.columns?.[0]?.links) {
             const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
             updatedNav[0].columns[0].links.push({
               name: categoryName,
               href: `/collections/${slug}`
             });
             saveNavList(updatedNav);
          }
        }
      }

      // Re-fetch fresh list directly from database API so state matches database 100%
      await fetchProducts();

      setSaveProgress({
        isOpen: true,
        status: 'success',
        message: editingProductId 
          ? `Product "${created.name}" updated successfully in database!` 
          : `Product "${created.name}" created and saved to database!`,
        error: ''
      });

      showToast(editingProductId ? `Product "${created.name}" updated!` : `Product "${created.name}" saved!`, 'cart');

      setTimeout(() => {
        setSaveProgress({ isOpen: false, status: 'idle', message: '', error: '' });
        setAddProductOpen(false);
        setEditingProductId(null);
        setNewProduct(emptyProductState);
      }, 1000);

    } catch (err) {
      console.error('Database update error:', err);
      setSaveProgress({
        isOpen: true,
        status: 'error',
        message: 'Database Update Error',
        error: err.message || 'Failed to update database.'
      });
      showToast(`Error: ${err.message}`, 'error');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!newCoupon.code) {
      showToast('Please enter a coupon code', 'error');
      return;
    }

    const cleanCode = newCoupon.code.trim().toUpperCase();
    const typeNorm = newCoupon.discountType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';
    const val = parseFloat(newCoupon.discountValue !== undefined ? newCoupon.discountValue : newCoupon.discountPercent);

    if (isNaN(val) || val <= 0) {
      showToast('Please enter a valid positive discount value', 'error');
      return;
    }

    if (typeNorm === 'PERCENTAGE' && val > 100) {
      showToast('Percentage discount cannot exceed 100%', 'error');
      return;
    }

    if (newCoupon.applyTo === 'SPECIFIC' && (!newCoupon.productIds || newCoupon.productIds.length === 0)) {
      showToast('Please select at least one product for specific product coupon', 'error');
      return;
    }

    const payload = {
      code: cleanCode,
      discountType: typeNorm,
      discountValue: val,
      discountPercent: typeNorm === 'PERCENTAGE' ? val : 0,
      minSpend: Math.max(0, parseFloat(newCoupon.minSpend) || 0),
      applyTo: newCoupon.applyTo || 'ALL',
      productIds: newCoupon.applyTo === 'SPECIFIC' ? (newCoupon.productIds || []) : [],
      maxUses: newCoupon.maxUses ? parseInt(newCoupon.maxUses, 10) : null,
      description: newCoupon.description?.trim() || (typeNorm === 'PERCENTAGE' ? `${val}% OFF on orders above ₹${newCoupon.minSpend || 0}` : `₹${val} OFF on orders above ₹${newCoupon.minSpend || 0}`),
      isActive: newCoupon.isActive !== undefined ? Boolean(newCoupon.isActive) : true
    };

    try {
      if (editingCouponId) {
        let updatedCoupon;
        try {
          updatedCoupon = await apiFetch(`/coupons/${editingCouponId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } catch (apiErr) {
          console.warn('Backend coupon update fallback to local:', apiErr);
          const existing = couponsList.find(c => c.code === editingCouponId || c.id === editingCouponId);
          updatedCoupon = { ...existing, ...payload };
        }

        const updated = couponsList.map(c => (c.code === editingCouponId || c.id === editingCouponId) ? updatedCoupon : c);
        saveCouponsList(updated);
        showToast(`🎟️ Coupon "${updatedCoupon.code}" updated successfully!`, 'cart');
      } else {
        let createdCoupon;
        try {
          createdCoupon = await apiFetch('/coupons', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } catch (apiErr) {
          console.warn('Backend coupon create fallback to local:', apiErr);
          createdCoupon = { ...payload, id: `loc_${Date.now()}`, usedCount: 0 };
        }

        const updated = [createdCoupon, ...couponsList];
        saveCouponsList(updated);
        showToast(`🎟️ Coupon "${createdCoupon.code}" created successfully!`, 'cart');
      }

      setAddCouponOpen(false);
      setEditingCouponId(null);
      setNewCoupon(emptyCouponState);
      setCouponProductSearch('');
    } catch (err) {
      showToast(err.message || 'Failed to save coupon', 'error');
    }
  };

  const handleEditCoupon = (coupon) => {
    const discType = coupon.discountType || (coupon.type === 'fixed' ? 'FIXED' : 'PERCENTAGE');
    const discVal = coupon.discountValue !== undefined ? coupon.discountValue : (coupon.discountPercent || 10);
    setNewCoupon({
      code: coupon.code,
      discountType: discType,
      discountValue: discVal,
      discountPercent: discVal,
      minSpend: coupon.minSpend !== undefined ? coupon.minSpend : 999,
      applyTo: coupon.applyTo || 'ALL',
      productIds: Array.isArray(coupon.productIds) ? coupon.productIds : [],
      maxUses: coupon.maxUses !== null && coupon.maxUses !== undefined ? coupon.maxUses : '',
      description: coupon.description || '',
      isActive: coupon.isActive !== undefined ? coupon.isActive : true
    });
    setEditingCouponId(coupon.id || coupon.code);
    setCouponProductSearch('');
    setAddCouponOpen(true);
  };

  const handleDeleteCoupon = async (codeOrId) => {
    if (window.confirm(`Delete coupon ${codeOrId}?`)) {
      try {
        await apiFetch(`/coupons/${codeOrId}`, { method: 'DELETE' });
      } catch (err) {
        console.warn('Failed to delete coupon on server:', err);
      }
      const updated = couponsList.filter(c => c.code !== codeOrId && c.id !== codeOrId);
      saveCouponsList(updated);
      showToast(`🗑️ Coupon deleted!`, 'cart');
    }
  };

  const handleToggleCouponStatus = async (coupon) => {
    const nextStatus = coupon.isActive === false ? true : false;
    try {
      await apiFetch(`/coupons/${coupon.id || coupon.code}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: nextStatus })
      });
    } catch (err) {
      console.warn('Failed to toggle coupon status on server:', err);
    }
    const updated = couponsList.map(c => 
      (c.id === coupon.id || c.code === coupon.code) ? { ...c, isActive: nextStatus } : c
    );
    saveCouponsList(updated);
    showToast(`Coupon "${coupon.code}" is now ${nextStatus ? 'ACTIVE' : 'PAUSED'}`, 'cart');
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    if (!newStore.name) return;
    
    let updated;
    if (editingStoreId) {
      try {
        const updatedStore = await apiFetch(`/stores/${editingStoreId}`, {
          method: 'PUT',
          body: JSON.stringify(newStore)
        });
        updated = storesList.map(s => s.id === editingStoreId ? updatedStore : s);
      } catch {
        updated = storesList.map(s => s.id === editingStoreId ? { ...newStore, id: editingStoreId } : s);
      }
      showToast(`📍 Store ${newStore.name} updated!`, 'cart');
    } else {
      let created;
      try {
        created = await apiFetch('/stores', {
          method: 'POST',
          body: JSON.stringify(newStore)
        });
      } catch {
        created = { ...newStore, id: String(Date.now()) };
      }
      updated = [created, ...storesList];
      showToast(`📍 Store ${created.name} created!`, 'cart');
    }
    
    setStoresList(updated);
    try { localStorage.setItem('Sunttekagro_admin_stores', JSON.stringify(updated)); } catch {}
    setAddStoreOpen(false);
    setEditingStoreId(null);
    setNewStore({ city: 'Sangli', name: '', address: '', phone: '', mapsUrl: '', hours: '10:00 AM – 9:00 PM', image: '' });
  };

  const handleEditStore = (store) => {
    setNewStore(store);
    setEditingStoreId(store.id);
    setAddStoreOpen(true);
  };

  const handleDeleteStore = async (id) => {
    if (window.confirm('Delete store?')) {
      try {
        await apiFetch(`/stores/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.error('Failed to delete store via API:', err);
      }
      const updated = storesList.filter(s => s.id !== id);
      setStoresList(updated);
      try { localStorage.setItem('Sunttekagro_admin_stores', JSON.stringify(updated)); } catch {}
      showToast('🗑️ Store deleted!', 'cart');
    }
  };

  const handleCreateBlog = (e) => {
    e.preventDefault();
    if (!newBlog.title) return;
    
    let updated;
    if (editingBlogId) {
      updated = blogsList.map(b => b.id === editingBlogId ? { ...newBlog, id: editingBlogId, slug: newBlog.slug || b.slug, date: b.date } : b);
      showToast(`📝 Blog "${newBlog.title}" updated!`, 'cart');
    } else {
      const slug = newBlog.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const created = { 
        ...newBlog, 
        id: String(Date.now()), 
        slug, 
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
      updated = [created, ...blogsList];
      showToast(`📝 Blog "${created.title}" published!`, 'cart');
    }
    
    setBlogsList(updated);
    try { localStorage.setItem('Sunttekagro_admin_blogs', JSON.stringify(updated)); window.dispatchEvent(new CustomEvent('blogs_updated')); } catch {}
    setAddBlogOpen(false);
    setEditingBlogId(null);
    setNewBlog({ title: '', category: 'Fertilizer Care', excerpt: '', image: '', readTime: '5 min read' });
  };

  const handleEditBlog = (blog) => {
    setNewBlog(blog);
    setEditingBlogId(blog.id);
    setAddBlogOpen(true);
  };

  const handleDeleteBlog = (id) => {
    if (window.confirm('Delete blog article?')) {
      const updated = blogsList.filter(b => b.id !== id);
      setBlogsList(updated);
      try { localStorage.setItem('Sunttekagro_admin_blogs', JSON.stringify(updated)); window.dispatchEvent(new CustomEvent('blogs_updated')); } catch {}
      showToast('🗑️ Blog deleted!', 'cart');
    }
  };

  const handleCreateService = (e) => {
    e.preventDefault();
    if (!newService.name) return;
    
    let updated;
    if (editingServiceId) {
      updated = servicesList.map(s => s.id === editingServiceId ? { 
        ...newService, 
        id: editingServiceId,
        features: Array.isArray(newService.features) ? newService.features : newService.features.split(',').map(f => f.trim())
      } : s);
      showToast(`🌿 Service "${newService.name}" updated!`, 'cart');
    } else {
      const created = {
        ...newService,
        id: String(Date.now()),
        features: Array.isArray(newService.features) ? newService.features : newService.features.split(',').map(f => f.trim())
      };
      updated = [created, ...servicesList];
      showToast(`🌿 Service "${created.name}" created!`, 'cart');
    }
    
    setServicesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_services', JSON.stringify(updated)); } catch {}
    setAddServiceOpen(false);
    setEditingServiceId(null);
    setNewService({ name: '', desc: '', features: '', price: '', image: '', icon: '🌿' });
  };

  const handleEditService = (service) => {
    setNewService({ ...service, features: Array.isArray(service.features) ? service.features.join(', ') : service.features });
    setEditingServiceId(service.id);
    setAddServiceOpen(true);
  };

  const handleDeleteService = (id) => {
    const updated = servicesList.filter(s => s.id !== id);
    setServicesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_services', JSON.stringify(updated)); } catch {}
    showToast(`🗑️ Service deleted!`, 'cart');
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    if (!newOffer.title?.trim()) {
      showToast('Offer title is required', 'error');
      return;
    }

    const isBogo = newOffer.discountType === 'BOGO' || newOffer.discountType === 'BUY_X_GET_Y';
    const typeNorm = isBogo ? 'BOGO' : (newOffer.discountType === 'FIXED' ? 'FIXED' : 'PERCENTAGE');
    const buyQtyNum = Math.max(1, parseInt(newOffer.buyQty, 10) || 1);
    const getQtyNum = Math.max(1, parseInt(newOffer.getQty, 10) || 1);

    let val = 0;
    if (!isBogo) {
      val = parseFloat(newOffer.discountValue);
      if (isNaN(val) || val <= 0) {
        showToast('Please enter a positive discount value', 'error');
        return;
      }
      if (typeNorm === 'PERCENTAGE' && val > 100) {
        showToast('Percentage discount cannot exceed 100%', 'error');
        return;
      }
    }

    if (newOffer.applyTo === 'SPECIFIC' && (!newOffer.productIds || newOffer.productIds.length === 0)) {
      showToast('Please select at least one product for specific-product offer', 'error');
      return;
    }

    const payload = {
      tag: newOffer.tag?.trim() || (isBogo ? `BUY ${buyQtyNum} GET ${getQtyNum} FREE` : 'SPECIAL OFFER'),
      title: newOffer.title.trim(),
      subtitle: newOffer.subtitle?.trim() || '',
      img: newOffer.img || '',
      link: newOffer.link?.trim() || '/collections/fertilizers',
      priority: newOffer.priority !== '' && newOffer.priority !== undefined ? Math.max(0, parseInt(newOffer.priority, 10) || 0) : 0,
      discountType: typeNorm,
      discountValue: val,
      buyQty: buyQtyNum,
      getQty: getQtyNum,
      applyTo: newOffer.applyTo === 'SPECIFIC' ? 'SPECIFIC' : 'ALL',
      productIds: newOffer.applyTo === 'SPECIFIC' ? (newOffer.productIds || []) : [],
      minSpend: Math.max(0, parseFloat(newOffer.minSpend) || 0),
      isActive: newOffer.isActive !== undefined ? Boolean(newOffer.isActive) : true
    };

    try {
      if (editingOfferId) {
        let updatedOffer;
        try {
          updatedOffer = await apiFetch(`/offers/${editingOfferId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } catch (apiErr) {
          console.warn('Backend offer update fallback to local:', apiErr);
          const existing = offersList.find(o => o.id === editingOfferId);
          updatedOffer = { ...existing, ...payload };
        }

        const updated = offersList.map(o => o.id === editingOfferId ? updatedOffer : o);
        saveOffersList(updated);
        showToast(`🎁 Offer "${updatedOffer.title}" updated successfully!`, 'cart');
      } else {
        let createdOffer;
        try {
          createdOffer = await apiFetch('/offers', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } catch (apiErr) {
          console.warn('Backend offer create fallback to local:', apiErr);
          createdOffer = { ...payload, id: `off_${Date.now()}` };
        }

        const updated = [createdOffer, ...offersList];
        saveOffersList(updated);
        showToast(`🎁 Offer "${createdOffer.title}" created successfully!`, 'cart');
      }

      setAddOfferOpen(false);
      setEditingOfferId(null);
      setNewOffer(emptyOfferState);
      setOfferProductSearch('');
    } catch (err) {
      showToast(err.message || 'Failed to save offer', 'error');
    }
  };

  const handleEditOffer = (offer) => {
    const rawType = (offer.discountType || 'PERCENTAGE').toUpperCase();
    let discType = 'PERCENTAGE';
    if (rawType === 'FIXED') discType = 'FIXED';
    else if (rawType === 'BOGO' || rawType === 'BUY_X_GET_Y') discType = 'BOGO';

    const discVal = offer.discountValue !== undefined ? offer.discountValue : 10;

    // Resolve exact BOGO numbers from buyQty/getQty or tag/title
    let bQty = parseInt(offer.buyQty, 10);
    let gQty = parseInt(offer.getQty, 10);
    const tagMatch = `${offer.tag || ''} ${offer.title || ''}`.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
    if (tagMatch) {
      if (!bQty || !gQty || (bQty === 1 && gQty === 1 && (parseInt(tagMatch[1], 10) !== 1 || parseInt(tagMatch[2], 10) !== 1))) {
        bQty = parseInt(tagMatch[1], 10);
        gQty = parseInt(tagMatch[2], 10);
      }
    }
    const buyQty = Math.max(1, bQty || 1);
    const getQty = Math.max(1, gQty || 1);

    setNewOffer({
      tag: offer.tag || '',
      title: offer.title || '',
      subtitle: offer.subtitle || '',
      img: offer.img || '',
      link: offer.link || '',
      priority: (offer.priority !== undefined && offer.priority !== null && offer.priority > 0) ? offer.priority : '',
      discountType: discType,
      discountValue: discVal,
      buyQty,
      getQty,
      applyTo: offer.applyTo === 'SPECIFIC' ? 'SPECIFIC' : 'ALL',
      productIds: Array.isArray(offer.productIds) ? offer.productIds : [],
      minSpend: offer.minSpend !== undefined ? offer.minSpend : 0,
      isActive: offer.isActive !== undefined ? offer.isActive : true
    });
    setEditingOfferId(offer.id);
    setOfferProductSearch('');
    setAddOfferOpen(true);
  };

  const handleDeleteOffer = async (id) => {
    if (window.confirm('Delete this promotional offer?')) {
      try {
        await apiFetch(`/offers/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.warn('Failed to delete offer on server:', err);
      }
      const updated = offersList.filter(o => o.id !== id);
      saveOffersList(updated);
      showToast(`🗑️ Offer deleted!`, 'cart');
    }
  };

  const handleToggleOfferStatus = async (offer) => {
    const nextStatus = offer.isActive === false ? true : false;
    try {
      await apiFetch(`/offers/${offer.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: nextStatus })
      });
    } catch (err) {
      console.warn('Failed to toggle offer status on server:', err);
    }
    const updated = offersList.map(o => o.id === offer.id ? { ...o, isActive: nextStatus } : o);
    saveOffersList(updated);
    showToast(`Offer "${offer.title}" is now ${nextStatus ? 'ACTIVE' : 'PAUSED'}`, 'cart');
  };

  const handleCareGuideFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2500000) {
        showToast('File is too large! Please select a file under 2.5MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCareGuide({ ...newCareGuide, fileUrl: reader.result });
        showToast('File attached successfully!', 'cart');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCareGuide = (e) => {
    e.preventDefault();
    if (!newCareGuide.title || !newCareGuide.fileUrl) return;
    let updated;
    if (editingCareGuideId) {
      updated = careGuidesList.map(c => c.id === editingCareGuideId ? { ...newCareGuide, id: editingCareGuideId } : c);
      showToast(`📖 Care Guide "${newCareGuide.title}" updated!`, 'cart');
    } else {
      const created = { ...newCareGuide, id: Date.now() };
      updated = [created, ...careGuidesList];
      showToast(`📖 Care Guide "${created.title}" created!`, 'cart');
    }
    setCareGuidesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_care_guides', JSON.stringify(updated)); } catch {}
    setAddCareGuideOpen(false);
    setEditingCareGuideId(null);
    setNewCareGuide({ title: '', description: '', fileUrl: '' });
  };

  const handleEditCareGuide = (guide) => {
    setNewCareGuide(guide);
    setEditingCareGuideId(guide.id);
    setAddCareGuideOpen(true);
  };

  const handleDeleteCareGuide = (id) => {
    const updated = careGuidesList.filter(c => c.id !== id);
    setCareGuidesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_care_guides', JSON.stringify(updated)); } catch {}
    showToast(`🗑️ Care Guide deleted!`, 'cart');
  };

  const handlePolicyFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2500000) {
        showToast('File is too large! Please select a file under 2.5MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPolicy({ ...newPolicy, fileUrl: reader.result, fileName: file.name });
        showToast('File attached successfully!', 'cart');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePolicy = (e) => {
    e.preventDefault();
    if (!newPolicy.title || !newPolicy.fileUrl) return;
    let updated;
    if (editingPolicyId) {
      updated = policiesList.map(p => p.id === editingPolicyId ? { ...newPolicy, id: editingPolicyId } : p);
      showToast(`📄 Policy "${newPolicy.title}" updated!`, 'cart');
    } else {
      const created = { ...newPolicy, id: Date.now() };
      updated = [created, ...policiesList];
      showToast(`📄 Policy "${created.title}" created!`, 'cart');
    }
    setPoliciesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_policies', JSON.stringify(updated)); } catch {}
    setAddPolicyOpen(false);
    setEditingPolicyId(null);
    setNewPolicy({ title: '', description: '', fileUrl: '' });
  };

  const handleEditPolicy = (policy) => {
    setNewPolicy(policy);
    setEditingPolicyId(policy.id);
    setAddPolicyOpen(true);
  };

  const handleDeletePolicy = (id) => {
    const updated = policiesList.filter(p => p.id !== id);
    setPoliciesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_policies', JSON.stringify(updated)); } catch {}
    showToast(`🗑️ Policy deleted!`, 'cart');
  };

  const handleMarkMessageRead = (id) => {
    const updated = messagesList.map(m => m.id === id ? { ...m, status: 'READ' } : m);
    setMessagesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_messages', JSON.stringify(updated)); } catch {}
  };

  const handleDeleteMessage = (id) => {
    const updated = messagesList.filter(m => m.id !== id);
    setMessagesList(updated);
    try { localStorage.setItem('Sunttekagro_admin_messages', JSON.stringify(updated)); } catch {}
    showToast(`🗑️ Message deleted!`, 'cart');
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try { 
      localStorage.setItem('Sunttekagro_admin_announcement', announcementText); 
      localStorage.setItem('Sunttekagro_admin_hero', JSON.stringify(heroSettings));
      saveSiteChargesSettings(chargesSettings);
      window.dispatchEvent(new Event('settings_updated'));

      try {
        await fetch(`${import.meta.env.VITE_API_URL || '/api'}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            announcementText,
            heroSettings,
            chargesSettings
          })
        });
      } catch (apiErr) {
        console.warn('Backend API save warning:', apiErr.message);
      }
      showToast(`⚙️ All Settings & Tax/Charges saved!`, 'success');
    } catch {
      showToast(`Error saving settings`, 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveAnnouncement = async () => {
    setIsSavingSettings(true);
    try {
      localStorage.setItem('Sunttekagro_admin_announcement', announcementText);
      window.dispatchEvent(new Event('settings_updated'));

      try {
        await fetch(`${import.meta.env.VITE_API_URL || '/api'}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            announcementText
          })
        });
      } catch (apiErr) {
        console.warn('Backend API save warning:', apiErr.message);
      }
      showToast(`✅ Announcement banner updated!`, 'success');
    } catch {
      showToast(`Error saving announcement`, 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleExportCSV = () => {
    if (activeTab === 'customers') {
      const csvContent = "data:text/csv;charset=utf-8,"
        + "Customer,Email,Phone,Orders,Total Spent,Tier\n"
        + customersList.map(c => `"${c.name || ''}","${c.email || ''}","${c.phone && c.phone !== 'N/A' ? c.phone : ''}",${c.ordersCount || 0},${c.totalSpent || 0},"${c.status || 'Active'}"`).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Sunttekagro_Customers_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      showToast('📊 Customers CSV Downloaded!', 'cart');
      return;
    }
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Order ID,Customer,Amount,Payment,Status,Date\n"
      + ordersList.map(o => `${o.orderId},${o.shippingAddress?.name || o.user?.name || 'Customer'},${o.totalAmount},${o.paymentMethod},${o.status},${o.createdAt ? new Date(o.createdAt).toLocaleDateString() : o.date}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Sunttekagro_Sales_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    showToast('📊 Sales Report CSV Downloaded!', 'cart');
  };

  const totalRevenue = ordersList.reduce((acc, o) => acc + o.totalAmount, 0);
  const filteredProducts = productsList.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  }).sort((a, b) => {
    const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
    const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
    if (prioA !== prioB) return prioA - prioB;
    return 0;
  });

  return (
    <>
    <div className="admin-layout" style={{ display: 'flex', height: '100vh', background: '#F4F7F6', fontFamily: 'var(--font-sans)', overflow: 'hidden' }}>
      
      {/* ═══ SIDEBAR ═══ */}
      <aside className={`admin-sidebar ${isMobileSidebarOpen ? 'open' : ''}`} style={{ width: 260, maxWidth: '85vw', background: '#FFFFFF', borderRight: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', zIndex: 1000, flexShrink: 0 }}>
        
        {/* Brand / Logo Header */}
        <div style={{ height: 64, padding: '0 18px', background: '#FFFFFF', borderBottom: '1px solid #EEF2F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }} onClick={() => setIsMobileSidebarOpen(false)}>
            <img src="/logo.png" alt="Sunttekagro" style={{ height: 32, width: 'auto', objectFit: 'contain' }} />
          </Link>
          <button className="mobile-close-btn" onClick={() => setIsMobileSidebarOpen(false)} style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={18} color="#334155" />
          </button>
        </div>

        {/* Links Navigation */}
        <div style={{ padding: '14px 16px 6px 16px', fontSize: '0.68rem', fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', background: '#FFFFFF' }}>
          Main Menu
        </div>
        
        <nav style={{ padding: '0 8px 12px 8px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3, background: '#FFFFFF' }}>
          {[
            { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard size={16} />, count: null },
            { id: 'reports', label: 'Sales Analytics', icon: <BarChart2 size={16} />, count: null },
            { id: 'products', label: 'Products', icon: <ShoppingBag size={16} />, count: productsList.length },
            { id: 'qrcodes', label: 'Product QR Codes', icon: <QrCode size={16} />, count: productsList.length },
            { id: 'orders', label: 'Orders', icon: <Package size={16} />, count: ordersList.length },
            { id: 'india-post', label: 'India Post Logistics', icon: <Truck size={16} />, count: ordersList.filter(o => o.courierName?.includes('India Post') || (o.trackingNumber && o.trackingNumber.endsWith('IN'))).length || null },
            { id: 'customers', label: 'Customers', icon: <Users size={16} />, count: customersList.length },
            { id: 'coupons', label: 'Coupons', icon: <Tag size={16} />, count: couponsList.length },
            { id: 'stores', label: 'Stores', icon: <MapPin size={16} />, count: storesList.length },
            { id: 'blogs', label: 'Blogs', icon: <FileText size={16} />, count: blogsList.length },
            { id: 'offers', label: 'Offers', icon: <Percent size={16} />, count: offersList.length },
            { id: 'gifts', label: 'Gifts', icon: <Gift size={16} />, count: giftsCount },
            { id: 'messages', label: 'Inquiries', icon: <Mail size={16} />, count: messagesList.filter(m => m.status === 'UNREAD').length || null },
            { id: 'subscribers', label: 'Subscribers', icon: <Mail size={16} />, count: subscribersList.length },
            { id: 'navigation', label: 'Navigation', icon: <Menu size={16} />, count: navList.length },
            { id: 'settings', label: 'Settings', icon: <Settings size={16} />, count: null },
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { handleTabChange(tab.id); setIsMobileSidebarOpen(false); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 10px',
                  borderRadius: 8,
                  border: isActive ? '1px solid #A7F3D0' : '1px solid transparent',
                  background: isActive ? '#ECFDF5' : 'transparent',
                  color: isActive ? '#065F46' : '#475569',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  width: '100%',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  boxShadow: isActive ? '0 1px 3px rgba(16, 185, 129, 0.08)' : 'none'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#F1F5F9';
                    e.currentTarget.style.color = '#0F172A';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <div style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    background: isActive ? '#D1FAE5' : '#F1F5F9',
                    color: isActive ? '#059669' : '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {tab.icon}
                  </div>
                  <span>{tab.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {tab.count !== null && (
                    <span style={{
                      background: isActive ? '#A7F3D0' : '#F1F5F9',
                      color: isActive ? '#065F46' : '#64748B',
                      padding: '1px 6px',
                      borderRadius: 10,
                      fontSize: '0.67rem',
                      fontWeight: 700
                    }}>
                      {tab.count}
                    </span>
                  )}
                  <ChevronRight size={13} color={isActive ? '#10B981' : '#CBD5E1'} />
                </div>
              </button>
            );
          })}
        </nav>
        
        {/* Footer actions */}
        <div style={{ padding: '10px 12px', borderTop: '1px solid #EEF2F6', display: 'flex', flexDirection: 'column', gap: 6, background: '#FFFFFF', flexShrink: 0 }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: '#F8FAFC',
              color: '#334155',
              textDecoration: 'none',
              padding: '7px 10px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: '0.78rem',
              border: '1px solid #E2E8F0',
              transition: 'background 0.2s'
            }}
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <ArrowUpRight size={14} /> Exit to Live Store
          </Link>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: '#FEF2F2',
              color: '#991B1B',
              border: '1px solid #FECACA',
              padding: '7px 10px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: '0.78rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE */}
      {isMobileSidebarOpen && (
        <div 
          className="admin-sidebar-overlay" 
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* ═══ MAIN CONTENT AREA ═══ */}
      <main className="admin-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', position: 'relative' }}>
        
        {/* Top Header */}
        <header className="admin-header" style={{ background: '#FFF', height: 72, borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', flexShrink: 0, zIndex: 5, boxShadow: '0 2px 12px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button className="mobile-menu-btn" onClick={() => setIsMobileSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', textTransform: 'capitalize', margin: 0, letterSpacing: '-0.01em' }}>
                {activeTab === 'overview' ? 'Dashboard Overview' : activeTab === 'reports' ? 'Sales Reports & Analytics' : `${activeTab.replace('-', ' ')} Management`}
              </h2>
              <span className="header-subtitle" style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 500 }}>Manage your store's live data efficiently</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-secondary btn-sm" style={{ padding: '8px 16px', gap: 6, fontSize: '0.8rem', borderRadius: 8, border: '1px solid var(--border-light)', background: '#FFF', color: 'var(--text-dark)' }} onClick={handleExportCSV}>
              <Download size={16} /> Export CSV
            </button>
            {(activeTab === 'products' || activeTab === 'overview') && (
                <button className="btn btn-primary btn-sm" style={{ padding: '8px 16px', gap: 6, fontSize: '0.8rem', borderRadius: 8, boxShadow: '0 4px 12px rgba(232,97,44,0.2)' }} onClick={() => setAddProductOpen(true)}>
                  <Plus size={16} /> Add Product
                </button>
              )}
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '32px', paddingBottom: 80 }}>

          {/* High-Density KPI Cards (Only on Overview) */}
          {activeTab === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
                <div 
                  onClick={() => handleTabChange('reports')}
                  style={{ background: '#fff', padding: '20px', borderRadius: 16, border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', transition: 'transform 0.15s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                  title="Click to view Sales Analytics"
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em', marginBottom: 4 }}>Total Revenue</span>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--green-primary)', lineHeight: 1.2 }}>₹{totalRevenue.toLocaleString()}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--green-secondary)', fontWeight: 700 }}>+18.4% MoM</span>
                  </div>
                  <div style={{ background: 'var(--green-pale)', padding: 14, borderRadius: 12, color: 'var(--green-primary)' }}><ShoppingBag size={24} /></div>
                </div>

                <div 
                  onClick={() => handleTabChange('orders')}
                  style={{ background: '#fff', padding: '20px', borderRadius: 16, border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', transition: 'transform 0.15s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                  title="Click to manage Orders"
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em', marginBottom: 4 }}>Total Orders</span>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-dark)', lineHeight: 1.2 }}>{ordersList.length}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 600 }}>{ordersList.filter(o => o.status === 'PLACED').length} Pending</span>
                  </div>
                  <div style={{ background: 'var(--off-white)', padding: 14, borderRadius: 12, color: 'var(--text-dark)' }}><Package size={24} /></div>
                </div>

                <div 
                  onClick={() => handleTabChange('products')}
                  style={{ background: '#fff', padding: '20px', borderRadius: 16, border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', transition: 'transform 0.15s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                  title="Click to manage Products"
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em', marginBottom: 4 }}>Active Products</span>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-dark)', lineHeight: 1.2 }}>{productsList.length}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--green-secondary)', fontWeight: 700 }}>Live Catalog</span>
                  </div>
                  <div style={{ background: 'var(--green-pale)', padding: 14, borderRadius: 12, color: 'var(--green-primary)' }}><LayoutDashboard size={24} /></div>
                </div>

                <div 
                  onClick={() => handleTabChange('customers')}
                  style={{ background: '#fff', padding: '20px', borderRadius: 16, border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', transition: 'transform 0.15s ease' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                  title="Click to view Customers"
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em', marginBottom: 4 }}>Customers</span>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-dark)', lineHeight: 1.2 }}>{customersList.length}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--green-primary)', fontWeight: 700 }}>Registered</span>
                  </div>
                  <div style={{ background: 'var(--off-white)', padding: 14, borderRadius: 12, color: 'var(--text-dark)' }}><Users size={24} /></div>
                </div>
              </div>
            </>
          )}

          {/* Tab 1: Dashboard Overview List */}
          {activeTab === 'overview' && (
            <div style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid var(--border-light)', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: 16 }}>
                ⚡ Recent Orders Requiring Fulfillment
              </h2>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 12px' }}>Order ID</th>
                    <th style={{ padding: '8px 12px' }}>Customer</th>
                    <th style={{ padding: '8px 12px' }}>Amount</th>
                    <th style={{ padding: '8px 12px' }}>Payment</th>
                    <th style={{ padding: '8px 12px' }}>Status</th>
                    <th style={{ padding: '8px 12px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map(o => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: 'var(--green-primary)' }}>{o.orderId}</td>
                      <td style={{ padding: '8px 12px' }}>{o.shippingAddress?.name || o.user?.name || 'Customer'} <span style={{ color: 'var(--text-light)', fontSize: '0.72rem' }}>({o.shippingAddress?.phone || o.user?.phone || 'N/A'})</span></td>
                      <td style={{ padding: '8px 12px', fontWeight: 700 }}>₹{o.totalAmount}</td>
                      <td style={{ padding: '8px 12px' }}><span style={{ background: 'var(--off-white)', padding: '2px 6px', borderRadius: 4, fontWeight: 600, fontSize: '0.7rem' }}>{o.paymentMethod}</span></td>
                      <td style={{ padding: '8px 12px' }}>
                        <span style={{ background: o.status === 'DELIVERED' ? 'var(--green-pale)' : '#FFF3CC', color: o.status === 'DELIVERED' ? 'var(--green-primary)' : '#B8860B', padding: '2px 8px', borderRadius: 10, fontSize: '0.7rem', fontWeight: 700 }}>
                          {o.status}
                        </span>
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: '0.72rem' }} onClick={() => setSelectedInvoice(o)}>
                          <Printer size={12} /> Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <AdminOrdersManagement ordersList={ordersList} fetchOrders={fetchOrders} />
        )}

        {activeTab === 'india-post' && (
          <AdminIndiaPostDashboard ordersList={ordersList} fetchOrders={fetchOrders} />
        )}

        {activeTab === 'reports' && (
          <AdminSalesReports ordersList={ordersList} products={productsList} />
        )}

          {/* Tab: QR Codes */}
          {activeTab === 'qrcodes' && (
            <AdminQRCodesManagement productsList={productsList} setProductsList={saveProductsList} />
          )}

        {/* Tab 2: Compact Product Inventory */}
        {activeTab === 'products' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            {/* Filter Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, flex: 1, maxWidth: 480 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    type="text"
                    placeholder="Search product..."
                    className="form-input"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: 32, height: 34, fontSize: '0.78rem' }}
                  />
                  <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-light)' }} />
                </div>
                <select
                  className="form-input"
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  style={{ width: 140, height: 34, fontSize: '0.78rem', padding: '0 8px' }}
                >
                  <option value="all">All Categories</option>
                  <option value="indoor-fertilizers">Fertilizers</option>
                  <option value="air-purifying-fertilizers">Air Purifying</option>
                  <option value="beginner-friendly-fertilizers">Beginner Friendly</option>
                </select>
              </div>

              <button className="btn btn-primary btn-sm" style={{ padding: '6px 12px', fontSize: '0.76rem', gap: 4 }} onClick={() => setAddProductOpen(true)}>
                <Plus size={14} /> Add Product
              </button>
            </div>

            {/* High-Density Compact Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 10px' }}>Img</th>
                    <th style={{ padding: '8px 10px' }}>Product Title</th>
                    <th style={{ padding: '8px 10px' }}>Category</th>
                    <th style={{ padding: '8px 10px' }}>Priority</th>
                    <th style={{ padding: '8px 10px' }}>Price</th>
                    <th style={{ padding: '8px 10px' }}>Stock Status</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '6px 10px' }}>
                        <img src={p.image} alt={p.name} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 6, background: 'var(--green-pale)' }} />
                      </td>
                      <td style={{ padding: '6px 10px', fontWeight: 600 }}>
                        <Link to={`/products/${p.slug}`} style={{ color: 'var(--text-dark)', textDecoration: 'none' }}>{p.name}</Link>
                        {getProductEffectiveCharges(p, chargesSettings).isCustom && (
                          <span style={{ display: 'inline-block', marginLeft: 6, fontSize: '0.64rem', fontWeight: 700, background: '#E0F2FE', color: '#0369A1', padding: '1px 5px', borderRadius: 4 }} title="Has product-specific Order Extra Charges">
                            🏷️ Custom Charges
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '6px 10px' }}><span style={{ background: 'var(--off-white)', padding: '2px 6px', borderRadius: 4, fontSize: '0.7rem' }}>{p.category}</span></td>
                      <td style={{ padding: '6px 10px' }}>
                        <span style={{ background: '#FFF3E0', color: '#E65100', padding: '2px 8px', borderRadius: 4, fontSize: '0.74rem', fontWeight: 800 }}>
                          ⭐ {p.priority ?? 0}
                        </span>
                      </td>
                      <td style={{ padding: '6px 10px', fontWeight: 700, color: 'var(--green-primary)' }}>
                        <div>₹{p.price}</div>
                      </td>
                      <td style={{ padding: '6px 10px' }}>
                        <button
                          onClick={() => handleToggleStock(p.id)}
                          style={{
                            padding: '2px 8px',
                            borderRadius: 10,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            border: 'none',
                            background: p.badge === 'Sold Out' ? '#FFE8E8' : 'var(--green-pale)',
                            color: p.badge === 'Sold Out' ? 'var(--accent-red)' : 'var(--green-primary)',
                            cursor: 'pointer'
                          }}
                        >
                          {p.badge === 'Sold Out' ? 'Out of Stock' : 'In Stock'}
                        </button>
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button onClick={() => {
                          setEditingProductId(p.id);
                          let careObj = p.careGuide;
                          if (typeof careObj === 'string') {
                            try { careObj = JSON.parse(careObj); } catch (err) {}
                          }
                          let transObj = p.translations;
                          if (typeof transObj === 'string') {
                            try { transObj = JSON.parse(transObj); } catch (err) {}
                          }
                          const pCharges = p.extraCharges || careObj?.extraCharges || {};
                          const pTrans = transObj || careObj?.translations || {};

                          const catMr = findCatalogTranslation(p.name, 'mr') || findCatalogTranslation(p.slug, 'mr');
                          const catHi = findCatalogTranslation(p.name, 'hi') || findCatalogTranslation(p.slug, 'hi');
                          const catKn = findCatalogTranslation(p.name, 'kn') || findCatalogTranslation(p.slug, 'kn');

                          const getValidName = (customName, fallbackName) => {
                            if (!customName || typeof customName !== 'string' || !customName.trim()) return fallbackName || '';
                            const trimmed = customName.trim();
                            if (trimmed.toLowerCase() === String(p.name || '').trim().toLowerCase()) return fallbackName || '';
                            return trimmed;
                          };

                          setNewProduct({
                            name: p.name || '',
                            subtitle: p.subtitle || '',
                            category: p.category || 'fertilizers',
                            price: p.price || '',
                            mrp: p.mrp || '',
                            priority: p.priority !== undefined && p.priority !== null ? p.priority : 0,
                            rewardPoints: p.rewardPoints || 0,
                            courierType: p.courierType || careObj?.courierType || 'included',
                            courierCharge: (p.courierCharge && parseFloat(p.courierCharge) > 0) ? p.courierCharge : (careObj?.courierCharge && parseFloat(careObj.courierCharge) > 0 ? careObj.courierCharge : ''),
                            image: p.image || '',
                            gallery: p.gallery && p.gallery.length > 1 ? p.gallery.slice(1) : [],
                            badge: p.badge || 'None',
                            isComingSoon: p.isComingSoon || p.badge === 'Coming Soon',
                            description: p.description || '',
                            careWater: careObj?.water || 'Water weekly',
                            careLight: careObj?.light || 'Bright indirect light',
                            careTemp: careObj?.temperature || '18-30°C',
                            careHumidity: careObj?.humidity || 'Moderate',
                            customVariants: p.variants && p.variants.length > 0 ? p.variants.map(v => ({ size: v.size, price: v.price || '', mrp: v.mrp || '' })) : [{ size: '', price: '', mrp: '' }],
                            extraCharges: {
                              shippingFee: pCharges.shippingFee !== undefined && pCharges.shippingFee !== null ? pCharges.shippingFee : (p.courierCharge || careObj?.courierCharge || ''),
                              freeShippingThreshold: pCharges.freeShippingThreshold !== undefined && pCharges.freeShippingThreshold !== null ? pCharges.freeShippingThreshold : '',
                              handlingFee: pCharges.handlingFee !== undefined && pCharges.handlingFee !== null ? pCharges.handlingFee : '',
                              gstRate: pCharges.gstRate !== undefined && pCharges.gstRate !== null ? pCharges.gstRate : '',
                              gstType: pCharges.gstType || 'default',
                              isCodAvailable: pCharges.isCodAvailable !== undefined ? String(pCharges.isCodAvailable) : 'default'
                            },
                            translations: {
                              mr: { 
                                name: getValidName(pTrans.mr?.name, catMr?.name), 
                                subtitle: pTrans.mr?.subtitle || catMr?.subtitle || '', 
                                description: pTrans.mr?.description || '' 
                              },
                              hi: { 
                                name: getValidName(pTrans.hi?.name, catHi?.name), 
                                subtitle: pTrans.hi?.subtitle || catHi?.subtitle || '', 
                                description: pTrans.hi?.description || '' 
                              },
                              kn: { 
                                name: getValidName(pTrans.kn?.name, catKn?.name), 
                                subtitle: pTrans.kn?.subtitle || catKn?.subtitle || '', 
                                description: pTrans.kn?.description || '' 
                              }
                            }
                          });
                          setProdLangTab('en');
                          setAddProductOpen(true);
                        }} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', cursor: 'pointer', padding: 4, marginRight: 8 }} title="Edit Product">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDeleteProduct(p.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }} title="Delete Product">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Compact Orders Fulfillment */}
        {activeTab === 'orders' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 14 }}>
              📦 Order Fulfillment & Logistics Status Updates
            </h2>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 10px' }}>Order ID</th>
                    <th style={{ padding: '8px 10px' }}>Customer & Address</th>
                    <th style={{ padding: '8px 10px' }}>Amount</th>
                    <th style={{ padding: '8px 10px' }}>Status Update</th>
                    <th style={{ padding: '8px 10px' }}>Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map(o => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--green-primary)' }}>{o.orderId}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <span style={{ fontWeight: 600, display: 'block' }}>{o.shippingAddress?.name || o.user?.name || 'Customer'}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>{o.shippingAddress?.street ? `${o.shippingAddress.city}, ${o.shippingAddress.state}` : (o.address || 'N/A')}</span>
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 700 }}>₹{o.totalAmount}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <select
                          value={o.status}
                          onChange={e => handleUpdateOrderStatus(o.orderId, e.target.value)}
                          style={{ padding: '4px 8px', borderRadius: 6, fontSize: '0.74rem', fontWeight: 700, border: '1px solid var(--border)', background: '#fff', cursor: 'pointer' }}
                        >
                          <option value="PLACED">PLACED</option>
                          <option value="PACKING">PACKING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                        </select>
                      </td>
                      <td style={{ padding: '8px 10px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: '0.72rem' }} onClick={() => setSelectedInvoice(o)}>
                          <Printer size={12} /> Print
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Customers CRM */}
        {activeTab === 'customers' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 14 }}>Customer Loyalty Base</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 10px' }}>Customer</th>
                    <th style={{ padding: '8px 10px' }}>Email</th>
                    <th style={{ padding: '8px 10px' }}>Phone Number</th>
                    <th style={{ padding: '8px 10px' }}>Orders</th>
                    <th style={{ padding: '8px 10px' }}>Total Spent</th>
                    <th style={{ padding: '8px 10px' }}>Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {customersList.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 700 }}>{c.name}</td>
                      <td style={{ padding: '8px 10px' }}>{c.email}</td>
                      <td style={{ padding: '8px 10px', fontWeight: 600, color: '#334155' }}>
                        {c.phone && c.phone !== 'N/A' ? (
                          <a href={`tel:${c.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {c.phone}
                          </a>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: '8px 10px' }}>{c.ordersCount} orders</td>
                      <td style={{ padding: '8px 10px', fontWeight: 800, color: 'var(--green-primary)' }}>₹{c.totalSpent}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <span style={{ background: c.status === 'VIP' ? '#FFF3CC' : 'var(--green-pale)', color: c.status === 'VIP' ? '#B8860B' : 'var(--green-primary)', padding: '2px 8px', borderRadius: 10, fontSize: '0.68rem', fontWeight: 700 }}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {customersList.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-light)' }}>
                        No customers found yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4.5: Newsletter Subscribers */}
        {activeTab === 'subscribers' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 14 }}>Newsletter Subscribers</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 10px' }}>Email Address</th>
                    <th style={{ padding: '8px 10px' }}>Subscribed On</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribersList.map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 600 }}>{s.email}</td>
                      <td style={{ padding: '8px 10px' }}>{new Date(s.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {subscribersList.length === 0 && (
                    <tr>
                      <td colSpan="2" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)' }}>No subscribers yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Coupons */}
        {activeTab === 'coupons' && (
          <div style={{ background: '#fff', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>🎟️ Promo Codes & Discounts</h2>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-medium)', margin: '3px 0 0' }}>
                  Manage store-wide discounts and product-specific promotional vouchers ({couponsList.length} total)
                </p>
              </div>
              <button
                className="btn btn-primary btn-sm"
                style={{ padding: '6px 14px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={() => {
                  setNewCoupon(emptyCouponState);
                  setEditingCouponId(null);
                  setCouponProductSearch('');
                  setAddCouponOpen(true);
                }}
              >
                <Plus size={14} /> Create Promo Code
              </button>
            </div>

            {couponsList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-medium)' }}>
                <Tag size={36} color="var(--border-light)" style={{ marginBottom: 10 }} />
                <p style={{ fontWeight: 600, margin: 0 }}>No promo codes found</p>
                <p style={{ fontSize: '0.8rem', marginTop: 4 }}>Click "Create Promo Code" to add your first discount code.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
                {couponsList.map((c, i) => {
                  const isFixed = c.discountType === 'FIXED';
                  const discDisplay = isFixed
                    ? `₹${c.discountValue || c.discountPercent} FLAT OFF`
                    : `${c.discountValue || c.discountPercent}% OFF`;
                  const isSpecific = c.applyTo === 'SPECIFIC';
                  const prodCount = Array.isArray(c.productIds) ? c.productIds.length : 0;
                  const isActive = c.isActive !== false;

                  return (
                    <div
                      key={c.id || c.code || i}
                      style={{
                        border: isActive ? '1.5px dashed #16a34a' : '1.5px dashed #cbd5e1',
                        background: isActive ? '#f0fdf4' : '#f8fafc',
                        padding: 14,
                        borderRadius: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                        position: 'relative'
                      }}
                    >
                      {/* Top Bar: Code + Status Badge */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: 900, color: isActive ? '#15803d' : '#64748b', letterSpacing: '0.5px' }}>
                              {c.code}
                            </span>
                            <button
                              type="button"
                              title="Copy code"
                              onClick={() => {
                                navigator.clipboard?.writeText(c.code);
                                setCopiedCouponCode(c.code);
                                showToast(`Copied ${c.code} to clipboard!`, 'cart');
                                setTimeout(() => setCopiedCouponCode(''), 2000);
                              }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--text-medium)', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {copiedCouponCode === c.code ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                            </button>
                          </div>
                          <p style={{ fontSize: '0.76rem', color: 'var(--text-dark)', margin: '3px 0 0', fontWeight: 500 }}>
                            {c.description || (isFixed ? `Flat ₹${c.discountValue || c.discountPercent} off` : `${c.discountValue || c.discountPercent}% off`)}
                          </p>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => handleToggleCouponStatus(c)}
                            title={isActive ? 'Click to Pause' : 'Click to Activate'}
                            style={{
                              background: isActive ? '#dcfce7' : '#f1f5f9',
                              color: isActive ? '#166534' : '#64748b',
                              border: `1px solid ${isActive ? '#86efac' : '#cbd5e1'}`,
                              fontSize: '0.66rem',
                              fontWeight: 800,
                              padding: '3px 8px',
                              borderRadius: 12,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: isActive ? '#22c55e' : '#94a3b8' }} />
                            {isActive ? 'ACTIVE' : 'PAUSED'}
                          </button>
                        </div>
                      </div>

                      {/* Middle: Badges Row */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        {/* Discount Badge */}
                        <span style={{
                          background: isFixed ? '#fef3c7' : '#dbeafe',
                          color: isFixed ? '#92400e' : '#1e40af',
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 6
                        }}>
                          {discDisplay}
                        </span>

                        {/* Apply To Badge */}
                        <span style={{
                          background: isSpecific ? '#ede9fe' : '#e0f2fe',
                          color: isSpecific ? '#6d28d9' : '#0369a1',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 6
                        }}>
                          {isSpecific ? `🎯 Specific Products (${prodCount})` : '🌐 All Products'}
                        </span>

                        {/* Min Spend */}
                        <span style={{
                          background: '#f1f5f9',
                          color: '#475569',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: 6
                        }}>
                          Min ₹{c.minSpend || 0}
                        </span>
                      </div>

                      {/* Specific Products List if any */}
                      {isSpecific && prodCount > 0 && (
                        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '6px 8px' }}>
                          <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-medium)', textTransform: 'uppercase' }}>
                            Eligible Products:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                            {c.productIds.slice(0, 3).map((pid, idx) => {
                              const found = productsList.find(p => String(p.id) === String(pid) || p.slug === pid);
                              const name = found ? found.name : `ID: ${pid}`;
                              return (
                                <span
                                  key={idx}
                                  style={{
                                    background: '#f8fafc',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: 4,
                                    padding: '1px 6px',
                                    fontSize: '0.67rem',
                                    color: '#334155',
                                    maxWidth: 140,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}
                                  title={found?.name || pid}
                                >
                                  {name}
                                </span>
                              );
                            })}
                            {prodCount > 3 && (
                              <span style={{ fontSize: '0.67rem', color: 'var(--text-medium)', alignSelf: 'center', fontWeight: 600 }}>
                                +{prodCount - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Bottom: Usage Stats & Action Buttons */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-medium)', fontWeight: 600 }}>
                          Used: <b style={{ color: '#0f172a' }}>{c.usedCount || 0}</b> / {c.maxUses ? c.maxUses : '∞'}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleEditCoupon(c)}
                            title="Edit coupon"
                            style={{
                              background: '#fff',
                              border: '1px solid var(--border-light)',
                              color: 'var(--text-dark)',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: 6,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4
                            }}
                          >
                            <Edit size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c.id || c.code)}
                            title="Delete coupon"
                            style={{
                              background: '#fff',
                              border: '1px solid #fecaca',
                              color: '#dc2626',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: 6,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4
                            }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab: Offers */}
        {activeTab === 'offers' && (
          <div style={{ background: '#fff', padding: 20, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                  🎁 Promotional Offers & Discounts ({offersList.length})
                </h2>
                <p style={{ margin: '3px 0 0 0', fontSize: '0.76rem', color: 'var(--text-medium)' }}>
                  Manage store-wide or product-specific promotional offers shown at checkout and banner pages.
                </p>
              </div>
              <button
                className="btn btn-primary btn-sm"
                style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
                onClick={() => {
                  setNewOffer(emptyOfferState);
                  setEditingOfferId(null);
                  setOfferProductSearch('');
                  setAddOfferOpen(true);
                }}
              >
                <Plus size={14} /> Create Offer
              </button>
            </div>

            {offersList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed #cbd5e1', borderRadius: 8 }}>
                <Gift size={36} color="#94a3b8" style={{ marginBottom: 8 }} />
                <p style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>No promotional offers created yet</p>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Click "+ Create Offer" to create your first percentage or fixed rupee discount offer.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 14 }}>
                {[...offersList].sort((a, b) => {
                  const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
                  const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
                  if (prioA !== prioB) return prioA - prioB;
                  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                }).map((offer) => {
                  const isSpecific = offer.applyTo === 'SPECIFIC';
                  const active = offer.isActive !== false;
                  const isBogo = offer.discountType === 'BOGO' || offer.discountType === 'BUY_X_GET_Y';

                  // Resolve exact BOGO numbers from buyQty/getQty or tag/title
                  let bQty = parseInt(offer.buyQty, 10);
                  let gQty = parseInt(offer.getQty, 10);
                  const tagMatch = `${offer.tag || ''} ${offer.title || ''}`.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
                  if (tagMatch) {
                    if (!bQty || !gQty || (bQty === 1 && gQty === 1 && (parseInt(tagMatch[1], 10) !== 1 || parseInt(tagMatch[2], 10) !== 1))) {
                      bQty = parseInt(tagMatch[1], 10);
                      gQty = parseInt(tagMatch[2], 10);
                    }
                  }
                  bQty = Math.max(1, bQty || 1);
                  gQty = Math.max(1, gQty || 1);

                  const discountLabel = isBogo
                    ? `Buy ${bQty} Get ${gQty} FREE`
                    : offer.discountType === 'FIXED' 
                      ? `₹${offer.discountValue} FLAT OFF` 
                      : `${offer.discountValue}% OFF`;

                  // Find selected product names
                  const selectedProducts = isSpecific && Array.isArray(offer.productIds)
                    ? productsList.filter(p => offer.productIds.some(id => String(id) === String(p.id)))
                    : [];

                  return (
                    <div
                      key={offer.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        padding: 14,
                        borderRadius: 10,
                        background: active ? '#ffffff' : '#f8fafc',
                        opacity: active ? 1 : 0.82,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <img
                          src={offer.img || '/images/bundle_offer_1.png'}
                          alt={offer.title}
                          style={{ width: 68, height: 68, objectFit: 'contain', borderRadius: 8, background: '#ffffff', border: '1px solid #e2e8f0', padding: 2, flexShrink: 0 }}
                          onError={(e) => { e.target.src = '/images/bundle_offer_1.png'; }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}>
                            {offer.priority > 0 && (
                              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#6d28d9', background: '#ede9fe', border: '1px solid #c4b5fd', padding: '1px 6px', borderRadius: 4 }}>
                                🥇 Rank #{offer.priority}
                              </span>
                            )}
                            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--green-primary)', background: '#ecfdf5', padding: '1px 6px', borderRadius: 4, letterSpacing: '0.04em' }}>
                              {offer.tag || (isBogo ? `BUY ${bQty} GET ${gQty} FREE` : 'OFFER')}
                            </span>
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: isBogo ? '#047857' : (offer.discountType === 'FIXED' ? '#0369a1' : '#15803d'),
                              background: isBogo ? '#ecfdf5' : (offer.discountType === 'FIXED' ? '#e0f2fe' : '#dcfce7'),
                              border: isBogo ? '1px solid #a7f3d0' : 'none',
                              padding: '1px 7px',
                              borderRadius: 4
                            }}>
                              {isBogo ? '🎁 ' : '🏷️ '}{discountLabel}
                            </span>
                          </div>

                          <h4 style={{ margin: '2px 0', fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                            {offer.title}
                          </h4>
                          {offer.subtitle && (
                            <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-medium)' }}>
                              {offer.subtitle}
                            </p>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <button
                            title="Edit Offer"
                            onClick={() => handleEditOffer(offer)}
                            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, color: 'var(--text-medium)', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            title="Delete Offer"
                            onClick={() => handleDeleteOffer(offer.id)}
                            style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: 6, color: 'var(--accent-red)', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Offer Config Details */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.72rem', paddingTop: 6, borderTop: '1px solid #f1f5f9', alignItems: 'center' }}>
                        {/* Scope */}
                        <span style={{
                          background: isSpecific ? '#fef3c7' : '#f1f5f9',
                          color: isSpecific ? '#92400e' : '#475569',
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: 4
                        }}>
                          {isSpecific ? `🎯 Specific Products (${offer.productIds?.length || 0})` : '🌐 All Products'}
                        </span>

                        {/* Min Spend */}
                        {offer.minSpend > 0 ? (
                          <span style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', fontWeight: 500, padding: '2px 7px', borderRadius: 4 }}>
                            Min Spend: ₹{offer.minSpend}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>No Min Spend</span>
                        )}

                        {/* Status Toggle Button */}
                        <div style={{ marginLeft: 'auto' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleOfferStatus(offer)}
                            style={{
                              border: 'none',
                              cursor: 'pointer',
                              borderRadius: 20,
                              padding: '3px 9px',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              background: active ? '#dcfce7' : '#f1f5f9',
                              color: active ? '#166534' : '#64748b'
                            }}
                          >
                            {active ? '● Active' : '⏸ Paused'}
                          </button>
                        </div>
                      </div>

                      {/* If Specific: Show list of selected products */}
                      {isSpecific && (
                        <div style={{ background: '#fafafa', padding: '6px 8px', borderRadius: 6, border: '1px solid #f1f5f9' }}>
                          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                            Applicable Products ({selectedProducts.length}):
                          </div>
                          {selectedProducts.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 60, overflowY: 'auto' }}>
                              {selectedProducts.map(p => (
                                <span
                                  key={p.id}
                                  style={{
                                    fontSize: '0.66rem',
                                    background: '#fff',
                                    border: '1px solid #e2e8f0',
                                    color: '#334155',
                                    padding: '1px 6px',
                                    borderRadius: 4,
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {p.name.substring(0, 22)}{p.name.length > 22 ? '...' : ''}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.68rem', color: '#dc2626' }}>
                              ⚠️ No matching products found (IDs: {(offer.productIds || []).join(', ')})
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab: Gifts */}
        {activeTab === 'gifts' && (
          <AdminGiftsManagement productsList={productsList} />
        )}

        {/* Tab: Care Guides */}
        {activeTab === 'care_guides' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>📖 Fertilizer Care Guides</h2>
              <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.74rem' }} onClick={() => { setNewCareGuide({ title: '', description: '', fileUrl: '' }); setEditingCareGuideId(null); setAddCareGuideOpen(true); }}>
                <Plus size={13} /> Add Guide
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {careGuidesList.map((guide, i) => (
                <div key={i} style={{ border: '1px solid var(--border-light)', padding: 12, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, background: 'var(--green-pale)', color: 'var(--green-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={24} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700 }}>{guide.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-medium)', lineHeight: 1.4 }}>{guide.description}</p>
                    <a href={guide.fileUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem', color: 'var(--green-primary)', fontWeight: 700, display: 'inline-block', marginTop: 4 }}>View File →</a>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <button onClick={() => handleEditCareGuide(guide)} style={{ background: 'none', border: 'none', color: 'var(--text-medium)', cursor: 'pointer', padding: 4 }}>
                      <Edit size={14} />
                    </button>
                    <button onClick={() => handleDeleteCareGuide(guide.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Policies */}
        {activeTab === 'policies' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>📄 Store Policies</h2>
              <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.74rem' }} onClick={() => { setNewPolicy({ title: '', description: '', fileUrl: '' }); setEditingPolicyId(null); setAddPolicyOpen(true); }}>
                <Plus size={13} /> Add Policy
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {policiesList.map((policy, i) => (
                <div key={i} style={{ border: '1px solid var(--border-light)', padding: 12, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, background: 'var(--green-pale)', color: 'var(--green-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={24} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700 }}>{policy.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-medium)', lineHeight: 1.4 }}>{policy.description}</p>
                    <a href={policy.fileUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem', color: 'var(--green-primary)', fontWeight: 700, display: 'inline-block', marginTop: 4 }}>View File →</a>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <button onClick={() => handleEditPolicy(policy)} style={{ background: 'none', border: 'none', color: 'var(--text-medium)', cursor: 'pointer', padding: 4 }}>
                      <Edit size={14} />
                    </button>
                    <button onClick={() => handleDeletePolicy(policy.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Messages */}
        {activeTab === 'messages' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>📬 Customer Inquiries</h2>
            </div>
            
            {messagesList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', background: '#F8FAFC', borderRadius: 8, border: '1px dashed #CBD5E1' }}>
                <Mail size={32} color="#94A3B8" style={{ marginBottom: 12 }} />
                <p style={{ margin: 0, color: '#64748B', fontWeight: 500 }}>No inquiries right now.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messagesList.map(msg => (
                  <div key={msg.id} style={{ border: '1px solid var(--border-light)', padding: 16, borderRadius: 8, background: msg.status === 'UNREAD' ? '#F0FDF4' : '#fff', position: 'relative' }}>
                    {msg.status === 'UNREAD' && <div style={{ position: 'absolute', top: 16, right: 16, width: 8, height: 8, background: 'var(--accent-red)', borderRadius: '50%' }} />}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700 }}>{msg.name}</h4>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-medium)' }}>{msg.email} · {msg.date}</p>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {msg.status === 'UNREAD' && (
                          <button onClick={() => handleMarkMessageRead(msg.id)} style={{ background: 'none', border: '1px solid var(--green-primary)', color: 'var(--green-primary)', fontSize: '0.7rem', padding: '2px 8px', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>Mark as Read</button>
                        )}
                        <button onClick={() => handleDeleteMessage(msg.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    {msg.subject && <p style={{ margin: '8px 0 4px 0', fontSize: '0.85rem', fontWeight: 600, color: '#1E293B' }}>Subject: {msg.subject}</p>}
                    <div style={{ background: 'rgba(0,0,0,0.02)', padding: 12, borderRadius: 6, marginTop: 8 }}>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{msg.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Clinic */}
        {activeTab === 'clinic' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 14 }}>Doctor Green Video Consultations</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 10px' }}>Patient</th>
                    <th style={{ padding: '8px 10px' }}>Phone</th>
                    <th style={{ padding: '8px 10px' }}>Fertilizer Issue</th>
                    <th style={{ padding: '8px 10px' }}>Slot</th>
                    <th style={{ padding: '8px 10px' }}>Call</th>
                  </tr>
                </thead>
                <tbody>
                  {initialDoctorBookings.map(b => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 700 }}>{b.name}</td>
                      <td style={{ padding: '8px 10px' }}>{b.phone}</td>
                      <td style={{ padding: '8px 10px' }}>{b.issue}</td>
                      <td style={{ padding: '8px 10px' }}><span style={{ background: 'var(--off-white)', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>{b.slot}</span></td>
                      <td style={{ padding: '8px 10px' }}>
                        <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ padding: '3px 8px', fontSize: '0.72rem' }}>
                          Start Meet
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 7: Stores */}
        {activeTab === 'stores' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>📍 Store Locations</h2>
              <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.72rem', gap: 4 }} onClick={() => setAddStoreOpen(true)}>
                <Plus size={14} /> Add Store
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 12px' }}>City</th>
                    <th style={{ padding: '8px 12px' }}>Store Name</th>
                    <th style={{ padding: '8px 12px' }}>Address</th>
                    <th style={{ padding: '8px 12px' }}>Phone</th>
                    <th style={{ padding: '8px 12px' }}>Hours</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {storesList.map(store => (
                    <tr key={store.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>{store.city}</td>
                      <td style={{ padding: '10px 12px' }}>{store.name}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-light)' }}>{store.address}</td>
                      <td style={{ padding: '10px 12px' }}>{store.phone}</td>
                      <td style={{ padding: '10px 12px' }}>{store.hours}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                        <button onClick={() => handleEditStore(store)} style={{ background: 'none', border: 'none', color: 'var(--text-medium)', cursor: 'pointer', padding: 4 }}>
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDeleteStore(store.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 8: Blogs */}
        {activeTab === 'blogs' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>📝 Blog & Articles</h2>
              <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.72rem', gap: 4 }} onClick={() => setAddBlogOpen(true)}>
                <Plus size={14} /> Publish Article
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 12px' }}>Article Title</th>
                    <th style={{ padding: '8px 12px' }}>Category</th>
                    <th style={{ padding: '8px 12px' }}>Date</th>
                    <th style={{ padding: '8px 12px' }}>Read Time</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogsList.map(blog => (
                    <tr key={blog.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-dark)' }}>{blog.title}</td>
                      <td style={{ padding: '10px 12px' }}>{blog.category}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-light)' }}>{blog.date}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-light)' }}>{blog.readTime}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                        <button onClick={() => handleEditBlog(blog)} style={{ background: 'none', border: 'none', color: 'var(--text-medium)', cursor: 'pointer', padding: 4 }}>
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDeleteBlog(blog.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 8.5: Garden Services */}
        {activeTab === 'services' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>🌿 Garden Services</h2>
              <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.72rem', gap: 4 }} onClick={() => setAddServiceOpen(true)}>
                <Plus size={14} /> Add Service
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                    <th style={{ padding: '8px 12px' }}>Icon</th>
                    <th style={{ padding: '8px 12px' }}>Service Name</th>
                    <th style={{ padding: '8px 12px' }}>Price</th>
                    <th style={{ padding: '8px 12px' }}>Features</th>
                    <th style={{ padding: '8px 12px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {servicesList.map(service => (
                    <tr key={service.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontSize: '1.2rem' }}>{service.icon}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-dark)' }}>{service.name}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--green-primary)', fontWeight: 700 }}>{service.price}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-light)' }}>{service.features.slice(0,2).join(', ')}...</td>
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button onClick={() => handleEditService(service)} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', cursor: 'pointer', padding: 4 }}>
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDeleteService(service.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 9: Settings */}
        {activeTab === 'settings' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)', maxWidth: 600 }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12 }}>⚙️ Site Settings</h2>
            
            <div style={{ marginBottom: 20, background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>Global Announcement Banner</label>
                <button 
                  type="button"
                  onClick={handleSaveAnnouncement}
                  disabled={isSavingSettings}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    background: '#10523C',
                    color: '#FFF',
                    borderRadius: 6,
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    cursor: isSavingSettings ? 'not-allowed' : 'pointer',
                    boxShadow: '0 1px 3px rgba(16,82,60,0.2)'
                  }}
                >
                  {isSavingSettings ? 'Saving...' : '💾 Save Announcement'}
                </button>
              </div>
              <textarea 
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                style={{ width: '100%', padding: '10px', border: '1px solid var(--border-light)', borderRadius: 8, fontSize: '0.85rem', minHeight: 60, fontFamily: 'inherit', background: '#FFF' }}
                placeholder="Enter announcement text (e.g. Free Shipping on Orders Above ₹250)"
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, flexWrap: 'wrap', gap: 6 }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-light)', margin: 0 }}>This text is displayed at the very top of the website on every page.</p>
                <span style={{ fontSize: '0.72rem', color: '#10523C', fontWeight: 600, background: '#E8F5E9', padding: '2px 8px', borderRadius: 4 }}>
                  Active: {announcementText || 'Empty'}
                </span>
              </div>
            </div>

            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12, marginTop: 24, borderBottom: '1px solid var(--border-light)', paddingBottom: 8 }}>🖼️ Hero Banner Settings</h3>
            
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Background Image URL</label>
              <ImageUploader value={heroSettings.imageUrl || ''} onChange={val => setHeroSettings({...heroSettings, imageUrl: val})} placeholder="/images/hero_img.png" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Small Title</label>
                <input type="text" value={heroSettings.smallTitle} onChange={e => setHeroSettings({...heroSettings, smallTitle: e.target.value})} style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Button Text</label>
                <input type="text" value={heroSettings.buttonText} onChange={e => setHeroSettings({...heroSettings, buttonText: e.target.value})} style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6 }} />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Main Title</label>
              <textarea value={heroSettings.mainTitle} onChange={e => setHeroSettings({...heroSettings, mainTitle: e.target.value})} style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, minHeight: 60, fontFamily: 'inherit' }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Description</label>
              <textarea value={heroSettings.description} onChange={e => setHeroSettings({...heroSettings, description: e.target.value})} style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, minHeight: 60, fontFamily: 'inherit' }} />
            </div>

            {/* Tax & Extra Charges Section */}
            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12, marginTop: 24, borderBottom: '1px solid var(--border-light)', paddingBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🏷️ GST Tax & Order Extra Charges</span>
            </h3>

            <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    GST Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={chargesSettings.gstRate}
                    onChange={e => setChargesSettings({ ...chargesSettings, gstRate: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600 }}
                    placeholder="e.g. 5 or 18"
                  />
                  <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Standard 5% or 18% GST for agro/fertilizer goods.</p>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    GST Application Mode
                  </label>
                  <select
                    value={chargesSettings.gstType}
                    onChange={e => setChargesSettings({ ...chargesSettings, gstType: e.target.value })}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#FFFFFF' }}
                  >
                    <option value="exclusive">GST Extra (Added to bill subtotal)</option>
                    <option value="inclusive">GST Included (Already inside price)</option>
                  </select>
                  <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Select whether GST adds on top of cart.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Standard Delivery Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesSettings.shippingFee}
                    onChange={e => setChargesSettings({ ...chargesSettings, shippingFee: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600 }}
                    placeholder="e.g. 50"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Free Delivery Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesSettings.freeShippingThreshold}
                    onChange={e => setChargesSettings({ ...chargesSettings, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600 }}
                    placeholder="e.g. 250"
                  />
                  <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Orders at or above this amount get Free Delivery.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Packaging / Handling Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesSettings.handlingFee}
                    onChange={e => setChargesSettings({ ...chargesSettings, handlingFee: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600 }}
                    placeholder="e.g. 20 (or 0 for none)"
                  />
                  <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Extra handling/packaging charge per order.</p>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 8 }}>
                    Cash on Delivery (COD)
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer', marginTop: 6 }}>
                    <input
                      type="checkbox"
                      checked={chargesSettings.isCodAvailable}
                      onChange={e => setChargesSettings({ ...chargesSettings, isCodAvailable: e.target.checked })}
                      style={{ width: 16, height: 16, cursor: 'pointer' }}
                    />
                    <span style={{ fontWeight: 600, color: '#1E293B' }}>Enable Cash on Delivery</span>
                  </label>
                </div>
              </div>
            </div>
            
            <button className="btn btn-primary" onClick={handleSaveSettings}>Save All Settings</button>
          </div>
        )}

        {/* Tab 10: Navigation Menu */}
        {activeTab === 'navigation' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            {!editingNav ? (
              <>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12 }}>🧭 Top Menu Builder</h2>
                
                <form onSubmit={handleAddTopMenu} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20, padding: 12, background: 'var(--off-white)', borderRadius: 8 }}>
                  <input type="text" className="form-input" placeholder="Label (e.g. Offers)" value={newTopMenu.label} onChange={e => setNewTopMenu({...newTopMenu, label: e.target.value})} style={{ flex: 1, height: 34, fontSize: '0.8rem' }} required />
                  <input type="text" className="form-input" placeholder="URL (e.g. /pages/offers)" value={newTopMenu.href} onChange={e => setNewTopMenu({...newTopMenu, href: e.target.value})} style={{ flex: 1, height: 34, fontSize: '0.8rem' }} required />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 600 }}>
                    <input type="checkbox" checked={newTopMenu.megaMenu} onChange={e => setNewTopMenu({...newTopMenu, megaMenu: e.target.checked})} /> Mega Menu?
                  </label>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '6px 12px' }}>Add Menu Item</button>
                </form>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                    <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
                      <th style={{ padding: '8px 12px' }}>Menu Label</th>
                      <th style={{ padding: '8px 12px' }}>Target URL</th>
                      <th style={{ padding: '8px 12px' }}>Type</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {navList.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{item.label}</td>
                        <td style={{ padding: '10px 12px', color: 'var(--text-light)' }}>{item.href}</td>
                        <td style={{ padding: '10px 12px' }}>
                          {item.megaMenu ? (
                            <span style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>Mega Menu ({item.columns?.length || 0} cols)</span>
                          ) : (
                            <span style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>Direct Link</span>
                          )}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            {item.megaMenu && (
                              <button className="btn btn-secondary btn-sm" onClick={() => setEditingNav({ idx, item: JSON.parse(JSON.stringify(item)) })}>
                                <Edit size={14} /> Edit Submenu
                              </button>
                            )}
                            <button className="btn btn-sm" style={{ background: '#FEE2E2', color: '#EF4444', border: 'none', borderRadius: 6, padding: '4px 8px' }} onClick={() => handleRemoveTopMenu(idx)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ) : (
              <div style={{ width: '100%', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Managing Mega Menu: <span style={{ color: 'var(--green-primary)' }}>{editingNav.item.label}</span></h2>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn btn-secondary" onClick={() => setEditingNav(null)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSaveNavEdit}>Save Mega Menu</button>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => {
                    const updated = { ...editingNav.item };
                    if (!updated.columns) updated.columns = [];
                    updated.columns.push({ title: 'New Column', links: [] });
                    setEditingNav({ ...editingNav, item: updated });
                  }}>+ Add Column</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                  {editingNav.item.columns?.map((col, colIdx) => (
                    <div key={colIdx} style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 12, background: '#FAFAFA' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <input type="text" value={col.title} onChange={e => {
                          const updated = { ...editingNav.item };
                          updated.columns[colIdx].title = e.target.value;
                          setEditingNav({ ...editingNav, item: updated });
                        }} style={{ fontWeight: 700, fontSize: '0.85rem', padding: 4, border: '1px solid #ccc', borderRadius: 4, width: '100%' }} />
                        <button style={{ marginLeft: 8, color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => {
                          const updated = { ...editingNav.item };
                          updated.columns.splice(colIdx, 1);
                          setEditingNav({ ...editingNav, item: updated });
                        }}><Trash2 size={14}/></button>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
                        {col.links.map((link, linkIdx) => (
                          <div key={linkIdx} style={{ display: 'flex', gap: 4 }}>
                            <input type="text" placeholder="Name" value={link.name} onChange={e => {
                              const updated = { ...editingNav.item };
                              updated.columns[colIdx].links[linkIdx].name = e.target.value;
                              setEditingNav({ ...editingNav, item: updated });
                            }} style={{ flex: 1, fontSize: '0.75rem', padding: '4px', border: '1px solid #ccc', borderRadius: 4 }} />
                            <input type="text" placeholder="URL" value={link.href} onChange={e => {
                              const updated = { ...editingNav.item };
                              updated.columns[colIdx].links[linkIdx].href = e.target.value;
                              setEditingNav({ ...editingNav, item: updated });
                            }} style={{ flex: 1, fontSize: '0.75rem', padding: '4px', border: '1px solid #ccc', borderRadius: 4 }} />
                            <button style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => {
                              const updated = { ...editingNav.item };
                              updated.columns[colIdx].links.splice(linkIdx, 1);
                              setEditingNav({ ...editingNav, item: updated });
                            }}><X size={14}/></button>
                          </div>
                        ))}
                        <button className="btn btn-secondary btn-sm" style={{ marginTop: 8, fontSize: '0.75rem', padding: '4px' }} onClick={() => {
                          const updated = { ...editingNav.item };
                          updated.columns[colIdx].links.push({ name: '', href: '' });
                          setEditingNav({ ...editingNav, item: updated });
                        }}>+ Add Link</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab X: Categories */}
        {activeTab === 'categories' && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Category Management</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setAddCategoryOpen(true)}>
                <Plus size={16} /> Add Category
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-light)', borderBottom: '1px solid var(--border-light)' }}>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)' }}>Image</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)' }}>Category Name</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categoriesList.map(cat => (
                    <tr key={cat.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <img src={cat.image} alt={cat.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', background: '#f1f5f9' }} onError={e => e.target.src = cat.fallbackImg} />
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 500 }}>{cat.name}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button onClick={() => { setEditingCategory(cat); setEditCategoryOpen(true); }} style={{ background: 'transparent', border: 'none', color: 'var(--green-primary)', cursor: 'pointer', padding: 4 }}>
                          <Edit size={16} />
                        </button>
                        <button onClick={() => {
                          if (window.confirm(`Delete category ${cat.name}?`)) {
                            saveCategoriesList(categoriesList.filter(c => c.id !== cat.id));
                            showToast('Category deleted', 'cart');
                          }
                        }} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 4, marginLeft: 8 }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        </div>
      </main>
    </div>


      {/* Edit Category Modal */}
      {editCategoryOpen && editingCategory && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={(e) => { if (e.target === e.currentTarget) setEditCategoryOpen(false); }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '24px', maxWidth: 500, width: '100%', position: 'relative' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 16px 0', color: '#0f172a' }}>Edit Category: {editingCategory.name}</h2>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 8 }}>Image URL</label>
              <ImageUploader value={editingCategory.image} onChange={val => setEditingCategory({...editingCategory, image: val})} />
              {editingCategory.image && (
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                  <img src={editingCategory.image} alt="Preview" style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button onClick={() => setEditCategoryOpen(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => {
                const updatedList = categoriesList.map(c => c.id === editingCategory.id ? editingCategory : c);
                saveCategoriesList(updatedList);
                setEditCategoryOpen(false);
                showToast('Category updated!', 'cart');
              }} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: 'var(--green-primary)', color: '#fff', cursor: 'pointer' }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {addCategoryOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={(e) => { if (e.target === e.currentTarget) setAddCategoryOpen(false); }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '24px', maxWidth: 500, width: '100%', position: 'relative' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 16px 0', color: '#0f172a' }}>Add New Category</h2>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 8 }}>Category Name</label>
              <input type="text" value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-')})} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} placeholder="e.g. Rare Fertilizers" />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 8 }}>Slug (URL path)</label>
              <input type="text" value={newCategory.slug} onChange={e => setNewCategory({...newCategory, slug: e.target.value})} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} placeholder="e.g. rare-fertilizers" />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 8 }}>Image URL</label>
              <ImageUploader value={newCategory.image} onChange={val => setNewCategory({...newCategory, image: val})} placeholder="https://..." />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button onClick={() => setAddCategoryOpen(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => {
                if (!newCategory.name || !newCategory.slug || !newCategory.image) {
                  showToast('Please fill all fields', 'alert');
                  return;
                }
                const id = Math.max(0, ...categoriesList.map(c => c.id || 0)) + 1;
                saveCategoriesList([...categoriesList, { ...newCategory, id }]);
                setNewCategory({ name: '', slug: '', image: '', fallbackImg: '' });
                setAddCategoryOpen(false);
                showToast('Category added!', 'cart');
              }} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: 'var(--green-primary)', color: '#fff', cursor: 'pointer' }}>Add Category</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {addProductOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#ffffff', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.05)', maxWidth: 680, width: '100%', position: 'relative', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>{editingProductId ? 'Edit Product' : 'Add Product'}</h2>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{editingProductId ? 'Modify existing product details' : 'Create a new item in your inventory'}</span>
              </div>
              <button onClick={() => { setAddProductOpen(false); setEditingProductId(null); setNewProduct(emptyProductState); }} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', transition: 'all 0.2s' }}>
                <X size={16} />
              </button>
            </div>

            {/* Form Body */}
            <div style={{ padding: '24px', overflowY: 'auto' }}>
              <form onSubmit={handleCreateProduct}>
                
                {/* Multi-Language Selector & Auto-Translate Bar */}
                <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: '14px 16px', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginRight: 4 }}>Language:</span>
                      {[
                        { code: 'en', flag: '🇬🇧', label: 'English (Default)' },
                        { code: 'mr', flag: '🇮🇳', label: 'मराठी' },
                        { code: 'hi', flag: '🇮🇳', label: 'हिंदी' },
                        { code: 'kn', flag: '🇮🇳', label: 'ಕನ್ನಡ' },
                      ].map(lang => {
                        const isActive = prodLangTab === lang.code;
                        const hasContent = lang.code === 'en' 
                          ? !!(newProduct.name?.trim()) 
                          : !!(newProduct.translations?.[lang.code]?.name?.trim());

                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => setProdLangTab(lang.code)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '6px 12px',
                              borderRadius: 6,
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: isActive ? '1.5px solid var(--green-primary)' : '1px solid #CBD5E1',
                              background: isActive ? 'var(--green-primary)' : '#FFFFFF',
                              color: isActive ? '#FFFFFF' : '#334155',
                              transition: 'all 0.15s'
                            }}
                          >
                            <span>{lang.flag}</span>
                            <span>{lang.label}</span>
                            {hasContent && <span style={{ width: 6, height: 6, borderRadius: '50%', background: isActive ? '#A7F3D0' : '#10B981' }} />}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleAutoTranslateProduct}
                      disabled={isAutoTranslating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '7px 14px',
                        borderRadius: 6,
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: isAutoTranslating ? 'not-allowed' : 'pointer',
                        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.25)',
                        opacity: isAutoTranslating ? 0.7 : 1
                      }}
                      title="Automatically translate English product name, subtitle & description into Marathi, Hindi, and Kannada"
                    >
                      {isAutoTranslating ? (
                        <>
                          <span className="spinner-small" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                          <span>Auto-Translating...</span>
                        </>
                      ) : (
                        <span>✨ Auto-Translate to All Languages</span>
                      )}
                    </button>
                  </div>

                  {prodLangTab !== 'en' && (
                    <div style={{ marginTop: 10, fontSize: '0.75rem', color: '#047857', background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>ℹ️</span>
                      <span>
                        Currently editing in <strong>{prodLangTab === 'mr' ? 'मराठी (Marathi)' : prodLangTab === 'hi' ? 'हिंदी (Hindi)' : 'ಕನ್ನಡ (Kannada)'}</strong>. Leave empty to automatically fall back to English.
                      </span>
                    </div>
                  )}
                </div>

                {/* 1. Basic Info */}
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: 8, marginBottom: 16 }}>
                    Basic Information {prodLangTab !== 'en' && <span style={{ color: '#059669', fontSize: '0.8rem' }}>({prodLangTab.toUpperCase()})</span>}
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>
                        Product Name {prodLangTab === 'en' ? <span style={{ color: '#ef4444' }}>*</span> : <span style={{ color: '#059669', fontWeight: 700 }}>({prodLangTab.toUpperCase()})</span>}
                      </label>
                      <input 
                        type="text" 
                        placeholder={prodLangTab === 'en' ? "e.g. Sunttek Organic Fertilizer" : (newProduct.name ? `e.g. ${newProduct.name}` : "Enter translated name")} 
                        value={prodLangTab === 'en' ? newProduct.name : (newProduct.translations?.[prodLangTab]?.name || '')} 
                        onChange={e => {
                          const val = e.target.value;
                          if (prodLangTab === 'en') {
                            setNewProduct({ ...newProduct, name: val });
                          } else {
                            setNewProduct({
                              ...newProduct,
                              translations: {
                                ...newProduct.translations,
                                [prodLangTab]: {
                                  ...newProduct.translations?.[prodLangTab],
                                  name: val
                                }
                              }
                            });
                          }
                        }} 
                        required={prodLangTab === 'en'} 
                        style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none', transition: 'border-color 0.2s' }} 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>
                        Subtitle / Tagline {prodLangTab === 'en' ? <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span> : <span style={{ color: '#059669', fontWeight: 700 }}>({prodLangTab.toUpperCase()})</span>}
                      </label>
                      <input 
                        type="text" 
                        placeholder={prodLangTab === 'en' ? "Leave blank if not needed" : (newProduct.subtitle ? `e.g. ${newProduct.subtitle}` : "Enter translated subtitle")} 
                        value={prodLangTab === 'en' ? (newProduct.subtitle || '') : (newProduct.translations?.[prodLangTab]?.subtitle || '')} 
                        onChange={e => {
                          const val = e.target.value;
                          if (prodLangTab === 'en') {
                            setNewProduct({ ...newProduct, subtitle: val });
                          } else {
                            setNewProduct({
                              ...newProduct,
                              translations: {
                                ...newProduct.translations,
                                [prodLangTab]: {
                                  ...newProduct.translations?.[prodLangTab],
                                  subtitle: val
                                }
                              }
                            });
                          }
                        }} 
                        style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none', transition: 'border-color 0.2s' }} 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Category <span style={{ color: '#ef4444' }}>*</span></label>
                      <CustomSelect 
                        value={newProduct.category} 
                        onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} 
                        options={[
                          { value: 'fertilizers', label: 'Fertilizers' },
                          { value: 'seeds', label: 'Seeds' },
                          { value: 'garden-tools', label: 'Garden Tools' },
                          { value: 'new-arrivals', label: 'New Arrivals' },
                          { value: 'beginner-friendly', label: 'Beginner-Friendly' },
                        ]} 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Badge Tag</label>
                      <CustomSelect 
                        value={newProduct.badge} 
                        onChange={e => {
                          const val = e.target.value;
                          setNewProduct({ 
                            ...newProduct, 
                            badge: val,
                            isComingSoon: val === 'Coming Soon' ? true : newProduct.isComingSoon
                          });
                        }} 
                        options={[
                          { value: 'Coming Soon', label: 'Coming Soon 🚀' },
                          { value: 'New', label: 'New Arrival' },
                          { value: 'Bestseller', label: 'Bestseller' },
                          { value: 'Top Rated', label: 'Top Rated' },
                          { value: 'Trending', label: 'Trending' },
                          { value: 'Sold Out', label: 'Sold Out' },
                          { value: 'None', label: 'None' },
                        ]} 
                      />
                    </div>

                    <div style={{ gridColumn: 'span 2', marginTop: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: '#C2410C', background: '#FFF7ED', padding: '10px 14px', borderRadius: 8, border: '1px solid #FFEDD5' }}>
                        <input 
                          type="checkbox" 
                          checked={newProduct.isComingSoon || newProduct.badge === 'Coming Soon'} 
                          onChange={e => {
                            const checked = e.target.checked;
                            setNewProduct({
                              ...newProduct,
                              isComingSoon: checked,
                              badge: checked ? 'Coming Soon' : (newProduct.badge === 'Coming Soon' ? 'None' : newProduct.badge)
                            });
                          }}
                          style={{ width: 18, height: 18, accentColor: '#FF6A00' }} 
                        />
                        <span>🚀 Mark Product as "Coming Soon" (Disables ordering & cart options)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 2. Pricing & Media */}
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: 8, marginBottom: 16 }}>Pricing & Media</h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Price (₹) <span style={{ color: '#ef4444' }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 12, top: 10, fontSize: '0.85rem', color: '#64748b' }}>₹</span>
                        <input type="number" placeholder="499" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} required style={{ width: '100%', height: 38, padding: '0 12px 0 28px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>MRP (₹)</label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 12, top: 10, fontSize: '0.85rem', color: '#64748b' }}>₹</span>
                        <input type="number" placeholder="699" value={newProduct.mrp} onChange={e => setNewProduct({ ...newProduct, mrp: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px 0 28px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Priority Rank (1 = 1st, 2 = 2nd...)</label>
                      <input type="number" placeholder="e.g. 1 for 1st" value={newProduct.priority} onChange={e => setNewProduct({ ...newProduct, priority: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none', fontWeight: 700 }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Reward Pts</label>
                      <input type="number" placeholder="0" value={newProduct.rewardPoints} onChange={e => setNewProduct({ ...newProduct, rewardPoints: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Sizes & Custom Pricing</label>
                    {(newProduct.customVariants || [{size:'', price:'', mrp:''}]).map((variant, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                        <input 
                          type="text" 
                          placeholder="Size (e.g. 200g)" 
                          value={variant.size} 
                          onChange={e => {
                            const newArr = [...(newProduct.customVariants || [{size:'', price:'', mrp:''}])];
                            newArr[idx] = { ...newArr[idx], size: e.target.value };
                            setNewProduct({ ...newProduct, customVariants: newArr });
                          }} 
                          style={{ flex: 1.5, height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                        />
                        <div style={{ position: 'relative', flex: 1 }}>
                          <span style={{ position: 'absolute', left: 12, top: 10, fontSize: '0.85rem', color: '#64748b' }}>₹</span>
                          <input 
                            type="number" 
                            placeholder="Price" 
                            value={variant.price} 
                            onChange={e => {
                              const newArr = [...(newProduct.customVariants || [{size:'', price:'', mrp:''}])];
                              newArr[idx] = { ...newArr[idx], price: e.target.value };
                              setNewProduct({ ...newProduct, customVariants: newArr });
                            }} 
                            style={{ width: '100%', height: 38, padding: '0 12px 0 28px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                          />
                        </div>
                        <div style={{ position: 'relative', flex: 1 }}>
                          <span style={{ position: 'absolute', left: 12, top: 10, fontSize: '0.85rem', color: '#64748b' }}>₹</span>
                          <input 
                            type="number" 
                            placeholder="MRP" 
                            value={variant.mrp || ''} 
                            onChange={e => {
                              const newArr = [...(newProduct.customVariants || [{size:'', price:'', mrp:''}])];
                              newArr[idx] = { ...newArr[idx], mrp: e.target.value };
                              setNewProduct({ ...newProduct, customVariants: newArr });
                            }} 
                            style={{ width: '100%', height: 38, padding: '0 12px 0 28px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }} 
                          />
                        </div>
                        <button type="button" onClick={() => {
                          const newArr = (newProduct.customVariants || [{size:'', price:'', mrp:''}]).filter((_, i) => i !== idx);
                          setNewProduct({ ...newProduct, customVariants: newArr.length > 0 ? newArr : [{size: '', price: '', mrp: ''}] });
                        }} style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#ef4444', borderRadius: '6px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Remove Size">
                           <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => setNewProduct({ ...newProduct, customVariants: [...(newProduct.customVariants || [{size:'', price:'', mrp:''}]), { size: '', price: '', mrp: '' }] })} style={{ background: '#f1f5f9', border: '1px dashed #cbd5e1', color: '#475569', borderRadius: '6px', padding: '8px 12px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center' }}>+ Add Size Variant</button>
                  </div>

                  {/* Order Extra Charges (Product Specific) Section */}
                  <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, padding: 16, marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: 10, marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.1rem' }}>🏷️</span>
                        <div>
                          <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', margin: 0, display: 'block' }}>
                            Order Extra Charges (Product Specific)
                          </label>
                          <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                            First Priority: If configured here, these rates apply. If left empty, Settings values apply automatically.
                          </span>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: 4 }}>
                        Custom Rates
                      </span>
                    </div>

                    {/* Delivery Fee & Free Shipping Threshold */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Standard Delivery Fee (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={newProduct.extraCharges?.shippingFee ?? ''}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, shippingFee: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#fff' }}
                          placeholder={`Default (₹${chargesSettings.shippingFee})`}
                        />
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Leave empty for default ₹{chargesSettings.shippingFee} (or 0 for Free Delivery).</p>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Free Delivery Threshold (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={newProduct.extraCharges?.freeShippingThreshold ?? ''}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, freeShippingThreshold: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#fff' }}
                          placeholder={`Default (₹${chargesSettings.freeShippingThreshold})`}
                        />
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Leave empty for default ₹{chargesSettings.freeShippingThreshold}.</p>
                      </div>
                    </div>

                    {/* Packaging / Handling Fee & COD */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Packaging / Handling Fee (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={newProduct.extraCharges?.handlingFee ?? ''}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, handlingFee: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#fff' }}
                          placeholder={`Default (₹${chargesSettings.handlingFee || 0})`}
                        />
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Leave empty for default ₹{chargesSettings.handlingFee || 0}.</p>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Cash on Delivery (COD)
                        </label>
                        <select
                          value={newProduct.extraCharges?.isCodAvailable ?? 'default'}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, isCodAvailable: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#FFFFFF' }}
                        >
                          <option value="default">Default from Settings ({chargesSettings.isCodAvailable ? 'Enabled' : 'Disabled'})</option>
                          <option value="true">Enable COD for this product</option>
                          <option value="false">Disable COD for this product</option>
                        </select>
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Can disable COD for heavy or fragile items.</p>
                      </div>
                    </div>

                    {/* GST Rate (%) & GST Mode */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          GST Rate (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={newProduct.extraCharges?.gstRate ?? ''}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, gstRate: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#fff' }}
                          placeholder={`Default (${chargesSettings.gstRate}%)`}
                        />
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Leave empty for default {chargesSettings.gstRate}% GST.</p>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          GST Application Mode
                        </label>
                        <select
                          value={newProduct.extraCharges?.gstType ?? 'default'}
                          onChange={e => setNewProduct({
                            ...newProduct,
                            extraCharges: { ...newProduct.extraCharges, gstType: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.85rem', fontWeight: 600, background: '#FFFFFF' }}
                        >
                          <option value="default">Default from Settings ({chargesSettings.gstType === 'exclusive' ? 'GST Extra' : 'GST Included'})</option>
                          <option value="exclusive">GST Extra (Added to bill subtotal)</option>
                          <option value="inclusive">GST Included (Already inside price)</option>
                        </select>
                        <p style={{ fontSize: '0.68rem', color: '#64748B', marginTop: 3 }}>Choose whether GST adds on top or is inside price.</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Cover Image URL</label>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                      <ImageUploader value={newProduct.image} onChange={val => setNewProduct({ ...newProduct, image: val })} placeholder="https://images.unsplash.com/..." />
                      {newProduct.image && (
                        <div style={{ width: 38, height: 38, borderRadius: '6px', border: '1px solid #cbd5e1', overflow: 'hidden', flexShrink: 0 }}>
                          <img src={newProduct.image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                        </div>
                      )}
                    </div>
                    
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>Additional Gallery Images / Videos (Optional)</label>
                    {(newProduct.gallery || []).map((url, idx) => {
                      const isVid = url && (url.startsWith('data:video') || url.endsWith('.mp4') || url.endsWith('.webm'));
                      return (
                        <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                          <ImageUploader 
                            value={url} 
                            allowVideo={true}
                            onChange={val => {
                              const newGallery = [...newProduct.gallery];
                              newGallery[idx] = val;
                              setNewProduct({ ...newProduct, gallery: newGallery });
                            }} 
                            placeholder={`Gallery Media ${idx + 1}`} 
                          />
                          {url && (
                            <div style={{ width: 38, height: 38, borderRadius: '6px', border: '1px solid #cbd5e1', overflow: 'hidden', flexShrink: 0 }}>
                              {isVid ? (
                                <video src={url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted loop playsInline />
                              ) : (
                                <img src={url} alt={`Preview ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                              )}
                            </div>
                          )}
                          <button type="button" onClick={() => {
                            const newGallery = newProduct.gallery.filter((_, i) => i !== idx);
                            setNewProduct({ ...newProduct, gallery: newGallery });
                          }} style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#ef4444', borderRadius: '6px', padding: '6px 10px', fontSize: '0.75rem', cursor: 'pointer' }}>Remove</button>
                        </div>
                      );
                    })}
                    <button type="button" onClick={() => setNewProduct({ ...newProduct, gallery: [...(newProduct.gallery || []), ''] })} style={{ background: '#f1f5f9', border: '1px dashed #cbd5e1', color: '#475569', borderRadius: '6px', padding: '8px 12px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center' }}>+ Add Gallery Media</button>
                  </div>
                </div>

                {/* 3. Description */}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 8, marginBottom: 16 }}>
                    <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', margin: 0 }}>
                      Product Description {prodLangTab !== 'en' && <span style={{ color: '#059669', fontSize: '0.8rem', marginLeft: 6 }}>({prodLangTab.toUpperCase()})</span>}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                      Language: <strong>{prodLangTab === 'en' ? 'English' : prodLangTab === 'mr' ? 'मराठी' : prodLangTab === 'hi' ? 'हिंदी' : 'ಕನ್ನಡ'}</strong>
                    </span>
                  </div>
                  <div>
                    <textarea 
                      rows="3" 
                      placeholder={prodLangTab === 'en' ? "Describe fertilizer foliage, benefits, indoor environment tips..." : (newProduct.description ? `Translate description (English: ${newProduct.description.slice(0, 40)}...)` : "Enter translated description...")} 
                      value={prodLangTab === 'en' ? newProduct.description : (newProduct.translations?.[prodLangTab]?.description || '')} 
                      onChange={e => {
                        const val = e.target.value;
                        if (prodLangTab === 'en') {
                          setNewProduct({ ...newProduct, description: val });
                        } else {
                          setNewProduct({
                            ...newProduct,
                            translations: {
                              ...newProduct.translations,
                              [prodLangTab]: {
                                ...newProduct.translations?.[prodLangTab],
                                description: val
                              }
                            }
                          });
                        }
                      }} 
                      style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none', resize: 'vertical', minHeight: '80px', fontFamily: 'inherit' }} 
                    />
                  </div>
                </div>

                {/* 4. Fertilizer Care Guide */}
                <div style={{ marginBottom: 32 }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: 8, marginBottom: 16 }}>Fertilizer Care Instructions</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>💧 Watering</label>
                      <input type="text" placeholder="e.g. Water once a week" value={newProduct.careWater} onChange={e => setNewProduct({ ...newProduct, careWater: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>☀️ Sunlight</label>
                      <input type="text" placeholder="e.g. Bright indirect light" value={newProduct.careLight} onChange={e => setNewProduct({ ...newProduct, careLight: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>🌡️ Temp</label>
                      <input type="text" placeholder="e.g. 18°C - 30°C" value={newProduct.careTemp} onChange={e => setNewProduct({ ...newProduct, careTemp: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: 6 }}>💨 Humidity</label>
                      <input type="text" placeholder="e.g. High humidity" value={newProduct.careHumidity} onChange={e => setNewProduct({ ...newProduct, careHumidity: e.target.value })} style={{ width: '100%', height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', color: '#0f172a', outline: 'none' }} />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div style={{ display: 'flex', gap: 12, borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                  <button 
                    type="button" 
                    disabled={saveProgress.isOpen && saveProgress.status === 'saving'}
                    onClick={() => { setAddProductOpen(false); setEditingProductId(null); setNewProduct(emptyProductState); }} 
                    style={{ flex: 1, padding: '10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#475569', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={saveProgress.isOpen && saveProgress.status === 'saving'}
                    style={{ 
                      flex: 2, 
                      padding: '10px', 
                      background: 'var(--green-primary)', 
                      border: 'none', 
                      borderRadius: '6px', 
                      color: '#fff', 
                      fontWeight: 600, 
                      cursor: (saveProgress.isOpen && saveProgress.status === 'saving') ? 'not-allowed' : 'pointer', 
                      transition: 'all 0.2s',
                      opacity: (saveProgress.isOpen && saveProgress.status === 'saving') ? 0.7 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8
                    }}
                  >
                    {saveProgress.isOpen && saveProgress.status === 'saving' ? (
                      <>
                        <span className="spinner-small" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }}></span>
                        <span>Saving to Database...</span>
                      </>
                    ) : (
                      editingProductId ? 'Update Product' : 'Save Product'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Database Save / Update Progress Dialog */}
      {saveProgress.isOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(6px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '32px 28px',
            maxWidth: 440,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 24px 48px rgba(0,0,0,0.25)',
            border: '1px solid #E2E8F0',
            animation: 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {saveProgress.status === 'saving' && (
              <div>
                <div style={{
                  width: 58,
                  height: 58,
                  margin: '0 auto 20px',
                  borderRadius: '50%',
                  border: '4px solid #E2E8F0',
                  borderTopColor: '#059669',
                  animation: 'spin 0.8s linear infinite'
                }} />
                <h3 style={{ margin: '0 0 10px', fontSize: '1.25rem', color: '#0F172A', fontWeight: 800 }}>
                  Updating Database...
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748B', lineHeight: 1.5 }}>
                  {saveProgress.message || 'Saving product name, tagline, and details to live database...'}
                </p>
                <div style={{ marginTop: 20, height: 4, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: '#059669', animation: 'indeterminate 1.4s infinite linear' }} />
                </div>
              </div>
            )}

            {saveProgress.status === 'success' && (
              <div>
                <div style={{
                  width: 60,
                  height: 60,
                  margin: '0 auto 18px',
                  borderRadius: '50%',
                  background: '#ECFDF5',
                  border: '2.5px solid #10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#059669',
                  fontSize: '2rem',
                  fontWeight: 900
                }}>
                  ✓
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: '#065F46', fontWeight: 800 }}>
                  Saved to Database!
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#047857', lineHeight: 1.5 }}>
                  {saveProgress.message}
                </p>
              </div>
            )}

            {saveProgress.status === 'error' && (
              <div>
                <div style={{
                  width: 60,
                  height: 60,
                  margin: '0 auto 18px',
                  borderRadius: '50%',
                  background: '#FEF2F2',
                  border: '2.5px solid #EF4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DC2626',
                  fontSize: '2rem',
                  fontWeight: 900
                }}>
                  ✕
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: '#991B1B', fontWeight: 800 }}>
                  Database Update Failed
                </h3>
                <p style={{ margin: '0 0 20px', fontSize: '0.88rem', color: '#B91C1C', lineHeight: 1.5 }}>
                  {saveProgress.error || saveProgress.message}
                </p>
                <button
                  type="button"
                  onClick={() => setSaveProgress({ isOpen: false, status: 'idle', message: '', error: '' })}
                  style={{
                    padding: '10px 24px',
                    borderRadius: 8,
                    background: '#DC2626',
                    color: '#FFF',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '0.9rem'
                  }}
                >
                  Close & Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Coupon Modal */}
      {addCouponOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddCouponOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 560, width: '100%', padding: 24, position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button onClick={() => setAddCouponOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag size={18} color="var(--green-primary)" />
              {editingCouponId ? 'Edit Promo Code' : 'Create Promo Code'}
            </h2>
            <form onSubmit={handleCreateCoupon}>
              {/* Row 1: Code & Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 14 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="adm-cpn-code" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Coupon Code *</label>
                  <input
                    id="adm-cpn-code"
                    type="text"
                    className="form-input"
                    placeholder="e.g. SUNTTEK20"
                    value={newCoupon.code}
                    onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                    required
                    style={{ height: 38, fontSize: '0.88rem', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Status</label>
                  <button
                    type="button"
                    onClick={() => setNewCoupon({ ...newCoupon, isActive: newCoupon.isActive === false ? true : false })}
                    style={{
                      height: 38,
                      width: '100%',
                      borderRadius: 6,
                      border: '1px solid',
                      borderColor: newCoupon.isActive !== false ? '#86efac' : '#cbd5e1',
                      background: newCoupon.isActive !== false ? '#ecfdf5' : '#f1f5f9',
                      color: newCoupon.isActive !== false ? '#15803d' : '#64748b',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: newCoupon.isActive !== false ? '#22c55e' : '#94a3b8' }} />
                    {newCoupon.isActive !== false ? 'Active' : 'Paused'}
                  </button>
                </div>
              </div>

              {/* Row 2: Discount Type */}
              <div style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 6, display: 'block' }}>Discount Type *</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const prevVal = parseFloat(newCoupon.discountValue || newCoupon.discountPercent) || 10;
                      setNewCoupon({
                        ...newCoupon,
                        discountType: 'PERCENTAGE',
                        discountValue: Math.min(100, prevVal),
                        discountPercent: Math.min(100, prevVal)
                      });
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      border: (newCoupon.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
                      background: (newCoupon.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? 'var(--green-pale)' : '#fff',
                      color: (newCoupon.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? 'var(--green-primary)' : 'var(--text-dark)'
                    }}
                  >
                    <Percent size={14} /> Percentage (%)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const prevVal = parseFloat(newCoupon.discountValue || newCoupon.discountPercent) || 50;
                      setNewCoupon({
                        ...newCoupon,
                        discountType: 'FIXED',
                        discountValue: prevVal,
                        discountPercent: prevVal
                      });
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      border: newCoupon.discountType === 'FIXED' ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
                      background: newCoupon.discountType === 'FIXED' ? 'var(--green-pale)' : '#fff',
                      color: newCoupon.discountType === 'FIXED' ? 'var(--green-primary)' : 'var(--text-dark)'
                    }}
                  >
                    <span>₹</span> Fixed Amount (₹)
                  </button>
                </div>
              </div>

              {/* Row 3: Discount Value & Min Spend */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="adm-cpn-val" style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                    {newCoupon.discountType === 'FIXED' ? 'Discount Amount (₹) *' : 'Discount Percentage (%) *'}
                  </label>
                  <input
                    id="adm-cpn-val"
                    type="number"
                    min="1"
                    max={newCoupon.discountType === 'FIXED' ? 100000 : 100}
                    step={newCoupon.discountType === 'FIXED' ? '1' : '0.5'}
                    className="form-input"
                    placeholder={newCoupon.discountType === 'FIXED' ? '200' : '15'}
                    value={newCoupon.discountValue !== undefined ? newCoupon.discountValue : newCoupon.discountPercent}
                    onChange={e => setNewCoupon({
                      ...newCoupon,
                      discountValue: e.target.value,
                      discountPercent: e.target.value
                    })}
                    required
                    style={{ height: 38, fontSize: '0.84rem' }}
                  />
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-medium)', marginTop: 2, display: 'block' }}>
                    {newCoupon.discountType === 'FIXED' ? 'Flat rupee deduction' : 'Percentage off eligible items (1-100%)'}
                  </span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="adm-cpn-min" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Minimum Spend (₹)</label>
                  <input
                    id="adm-cpn-min"
                    type="number"
                    min="0"
                    className="form-input"
                    placeholder="0 or 999"
                    value={newCoupon.minSpend}
                    onChange={e => setNewCoupon({ ...newCoupon, minSpend: e.target.value })}
                    style={{ height: 38, fontSize: '0.84rem' }}
                  />
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-medium)', marginTop: 2, display: 'block' }}>
                    Cart subtotal required to use
                  </span>
                </div>
              </div>

              {/* Row 4: Apply To Segment */}
              <div style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 6, display: 'block' }}>Apply To *</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                  <button
                    type="button"
                    onClick={() => setNewCoupon({ ...newCoupon, applyTo: 'ALL' })}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: (newCoupon.applyTo || 'ALL') === 'ALL' ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
                      background: (newCoupon.applyTo || 'ALL') === 'ALL' ? 'var(--green-pale)' : '#fff',
                      color: (newCoupon.applyTo || 'ALL') === 'ALL' ? 'var(--green-primary)' : 'var(--text-dark)'
                    }}
                  >
                    🌐 All Products
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewCoupon({ ...newCoupon, applyTo: 'SPECIFIC' })}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: newCoupon.applyTo === 'SPECIFIC' ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
                      background: newCoupon.applyTo === 'SPECIFIC' ? 'var(--green-pale)' : '#fff',
                      color: newCoupon.applyTo === 'SPECIFIC' ? 'var(--green-primary)' : 'var(--text-dark)'
                    }}
                  >
                    🎯 Specific Products
                  </button>
                </div>

                {/* Specific Products Selector */}
                {newCoupon.applyTo === 'SPECIFIC' && (
                  <div style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 10, background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                        Eligible Products ({Array.isArray(newCoupon.productIds) ? newCoupon.productIds.length : 0} selected)
                      </span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => {
                            const allIds = productsList.map(p => String(p.id));
                            setNewCoupon({ ...newCoupon, productIds: allIds });
                          }}
                          style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          Select All
                        </button>
                        <span style={{ color: '#cbd5e1' }}>|</span>
                        <button
                          type="button"
                          onClick={() => setNewCoupon({ ...newCoupon, productIds: [] })}
                          style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search products by title or category..."
                      value={couponProductSearch}
                      onChange={e => setCouponProductSearch(e.target.value)}
                      style={{ height: 32, fontSize: '0.78rem', marginBottom: 8 }}
                    />

                    {/* Selected Chips */}
                    {Array.isArray(newCoupon.productIds) && newCoupon.productIds.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8, maxHeight: 60, overflowY: 'auto' }}>
                        {newCoupon.productIds.map(pid => {
                          const p = productsList.find(item => String(item.id) === String(pid) || item.slug === pid);
                          return (
                            <span key={pid} style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.68rem', fontWeight: 600, padding: '2px 6px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              {p ? p.name.substring(0, 20) + (p.name.length > 20 ? '...' : '') : pid}
                              <button
                                type="button"
                                onClick={() => {
                                  setNewCoupon({
                                    ...newCoupon,
                                    productIds: newCoupon.productIds.filter(id => String(id) !== String(pid))
                                  });
                                }}
                                style={{ background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
                              >
                                <X size={11} />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Scrollable list */}
                    <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 6, background: '#fff' }}>
                      {productsList
                        .filter(p => {
                          if (!couponProductSearch.trim()) return true;
                          const q = couponProductSearch.toLowerCase();
                          return (p.name && p.name.toLowerCase().includes(q)) || (p.category && p.category.toLowerCase().includes(q));
                        })
                        .map(p => {
                          const isSelected = Array.isArray(newCoupon.productIds) && newCoupon.productIds.some(id => String(id) === String(p.id));
                          return (
                            <label
                              key={p.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '6px 8px',
                                borderBottom: '1px solid #f1f5f9',
                                cursor: 'pointer',
                                background: isSelected ? '#f0fdf4' : 'transparent'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  const current = Array.isArray(newCoupon.productIds) ? [...newCoupon.productIds] : [];
                                  const pIdStr = String(p.id);
                                  const next = isSelected ? current.filter(id => String(id) !== pIdStr) : [...current, pIdStr];
                                  setNewCoupon({ ...newCoupon, productIds: next });
                                }}
                              />
                              <img
                                src={p.image || p.images?.[0] || '/images/hero_main.jpg'}
                                alt=""
                                style={{ width: 24, height: 24, borderRadius: 4, objectFit: 'cover' }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '0.74rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {p.name}
                                </div>
                                <div style={{ fontSize: '0.66rem', color: 'var(--text-medium)' }}>
                                  ₹{p.price} • {p.category}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Row 5: Max Uses & Description */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="adm-cpn-limit" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Max Total Uses (Optional)</label>
                  <input
                    id="adm-cpn-limit"
                    type="number"
                    min="1"
                    className="form-input"
                    placeholder="e.g. 100"
                    value={newCoupon.maxUses}
                    onChange={e => setNewCoupon({ ...newCoupon, maxUses: e.target.value })}
                    style={{ height: 38, fontSize: '0.84rem' }}
                  />
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-medium)', marginTop: 2, display: 'block' }}>
                    Leave blank for unlimited uses
                  </span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="adm-cpn-desc" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Description / Note</label>
                  <input
                    id="adm-cpn-desc"
                    type="text"
                    className="form-input"
                    placeholder="e.g. 15% OFF on organic fertilizers"
                    value={newCoupon.description}
                    onChange={e => setNewCoupon({ ...newCoupon, description: e.target.value })}
                    style={{ height: 38, fontSize: '0.84rem' }}
                  />
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-medium)', marginTop: 2, display: 'block' }}>
                    Displayed in cart and checkout
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setAddCouponOpen(false)}
                  style={{ flex: 1, justifyContent: 'center', background: '#f1f5f9', border: 'none', color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2, justifyContent: 'center' }}
                >
                  {editingCouponId ? 'Save Changes' : 'Create Promo Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {addStoreOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddStoreOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 500, width: '100%', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddStoreOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>Add Store Location</h2>
            <form onSubmit={handleCreateStore}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>City</label>
                  <input type="text" className="form-input" placeholder="e.g. Mumbai" value={newStore.city} onChange={e => setNewStore({ ...newStore, city: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Store Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Sunttekagro Bandra" value={newStore.name} onChange={e => setNewStore({ ...newStore, name: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Address</label>
                <textarea className="form-input" rows="2" placeholder="Full store address" value={newStore.address} onChange={e => setNewStore({ ...newStore, address: e.target.value })} required style={{ fontSize: '0.8rem', padding: '8px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Phone</label>
                  <input type="text" className="form-input" placeholder="e.g. 9876543210" value={newStore.phone} onChange={e => setNewStore({ ...newStore, phone: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Hours</label>
                  <input type="text" className="form-input" placeholder="10:00 AM – 9:00 PM" value={newStore.hours} onChange={e => setNewStore({ ...newStore, hours: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Image URL or Upload File</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" className="form-input" placeholder="/product_img/store.jpg" value={newStore.image || ''} onChange={e => setNewStore({ ...newStore, image: e.target.value })} style={{ height: 36, fontSize: '0.8rem', flex: 1 }} />
                  <input type="file" accept="image/*" id="store-img-upload" style={{ display: 'none' }} onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setNewStore({ ...newStore, image: reader.result });
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                  <label htmlFor="store-img-upload" className="btn" style={{ background: 'var(--green-pale)', color: 'var(--green-dark)', border: '1px solid var(--green-light)', height: 36, display: 'flex', alignItems: 'center', padding: '0 12px', cursor: 'pointer', fontSize: '0.8rem', borderRadius: 8, whiteSpace: 'nowrap' }}>
                    Browse...
                  </label>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Add Store
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Blog Modal */}
      {addBlogOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddBlogOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 600, width: '100%', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddBlogOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>Publish Blog Article</h2>
            <form onSubmit={handleCreateBlog}>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Article Title *</label>
                <input type="text" className="form-input" placeholder="e.g. 5 Best Fertilizers for Beginners" value={newBlog.title} onChange={e => setNewBlog({ ...newBlog, title: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Category</label>
                  <select className="form-input" value={newBlog.category} onChange={e => setNewBlog({ ...newBlog, category: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }}>
                    <option value="Fertilizer Care">Fertilizer Care</option>
                    <option value="Gardening Tips">Gardening Tips</option>
                    <option value="Green Lifestyle">Green Lifestyle</option>
                    <option value="Trending">Trending</option>
                    <option value="Guides">Guides</option>
                    <option value="Soil Health">Soil Health</option>
                    <option value="Crop Nutrition">Crop Nutrition</option>
                    <option value="Farming Tips">Farming Tips</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Read Time</label>
                  <input type="text" className="form-input" placeholder="e.g. 5 min read" value={newBlog.readTime} onChange={e => setNewBlog({ ...newBlog, readTime: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Image URL</label>
                <ImageUploader value={newBlog.image} onChange={val => setNewBlog({ ...newBlog, image: val })} placeholder="https://images.unsplash.com/..." />
                {newBlog.image && (
                  <div style={{ marginTop: 8, borderRadius: 8, overflow: 'hidden', height: 140, background: '#f1f5f9', position: 'relative' }}>
                    <img
                      src={newBlog.image}
                      alt="Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                    <span style={{ position: 'absolute', top: 6, left: 8, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: 100, letterSpacing: '0.05em' }}>PREVIEW</span>
                  </div>
                )}
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Excerpt / Summary</label>
                <textarea className="form-input" rows="3" placeholder="Brief summary of the article..." value={newBlog.excerpt} onChange={e => setNewBlog({ ...newBlog, excerpt: e.target.value })} required style={{ fontSize: '0.8rem', padding: '8px' }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Publish Article
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Service Modal */}
      {addServiceOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddServiceOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 600, width: '100%', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddServiceOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>Add Garden Service</h2>
            <form onSubmit={handleCreateService}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 10, marginBottom: 10 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Icon</label>
                  <input type="text" className="form-input" placeholder="🌿" value={newService.icon} onChange={e => setNewService({ ...newService, icon: e.target.value })} required style={{ height: 36, fontSize: '0.8rem', textAlign: 'center' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Service Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Balcony Makeover" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Description</label>
                <textarea className="form-input" rows="2" placeholder="Describe the service..." value={newService.desc} onChange={e => setNewService({ ...newService, desc: e.target.value })} required style={{ fontSize: '0.8rem', padding: '8px' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Features (comma separated)</label>
                <input type="text" className="form-input" placeholder="e.g. Assessment, Design, Installation" value={newService.features} onChange={e => setNewService({ ...newService, features: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Price Text</label>
                  <input type="text" className="form-input" placeholder="e.g. Starting at ₹1,999" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Image URL</label>
                  <ImageUploader value={newService.image} onChange={val => setNewService({ ...newService, image: val })} placeholder="https://..." />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Add Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Official GST Tax Invoice Modal */}
      {selectedInvoice && (
        <OrderInvoiceModal
          order={selectedInvoice}
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* Add Offer Modal */}
      {addOfferOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddOfferOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 580, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddOfferOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>
              {editingOfferId ? 'Edit Promotional Offer' : 'Create New Promotional Offer'}
            </h2>
            <form onSubmit={handleSaveOffer}>
              {/* Tag & Title */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Tag</label>
                  <input type="text" className="form-input" placeholder="e.g. BUY ANY, MEGA DEAL" value={newOffer.tag} onChange={e => setNewOffer({ ...newOffer, tag: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Title</label>
                  <input type="text" className="form-input" placeholder="e.g. 10% OFF or 4 @ ₹799" value={newOffer.title} onChange={e => setNewOffer({ ...newOffer, title: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>

              {/* Subtitle & Target Link */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Subtitle</label>
                  <input type="text" className="form-input" placeholder="e.g. WITH GROPOT or FLAT DISCOUNT" value={newOffer.subtitle} onChange={e => setNewOffer({ ...newOffer, subtitle: e.target.value })} style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Target Link</label>
                  <input type="text" className="form-input" placeholder="e.g. /collections/fertilizers" value={newOffer.link} onChange={e => setNewOffer({ ...newOffer, link: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
                </div>
              </div>

              {/* Priority Rank (1 = 1st, 2 = 2nd...) */}
              <div style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>Priority Rank (1 = 1st, 2 = 2nd...)</span>
                  <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '0.72rem' }}>Lowest rank number displays at top on Offers page</span>
                </label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  placeholder="e.g. 1 for 1st place, 2 for 2nd..."
                  value={newOffer.priority !== undefined ? newOffer.priority : ''}
                  onChange={e => setNewOffer({ ...newOffer, priority: e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0) })}
                  style={{ height: 36, fontSize: '0.85rem', fontWeight: 700 }}
                />
              </div>

              {/* Image URL */}
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Image URL <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Recommended: 800x800px)</span></label>
                <ImageUploader value={newOffer.img} onChange={val => setNewOffer({ ...newOffer, img: val })} placeholder="e.g. /images/bundle_offer_1.png or https://..." />
              </div>

              {/* Offer Discount Configuration Card */}
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 14 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                  ⚙️ Offer Discount Configuration
                </h4>

                {/* Discount Type */}
                <div style={{ marginBottom: 12 }}>
                  <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 6 }}>Discount Type</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setNewOffer({ ...newOffer, discountType: 'PERCENTAGE' })}
                      style={{
                        flex: 1,
                        minWidth: 120,
                        padding: '8px 10px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        borderRadius: 6,
                        border: (newOffer.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? '2px solid var(--green-primary)' : '1px solid #cbd5e1',
                        background: (newOffer.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? '#f0fdf4' : '#ffffff',
                        color: (newOffer.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? 'var(--green-primary)' : '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      % Percentage Discount
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewOffer({ ...newOffer, discountType: 'FIXED' })}
                      style={{
                        flex: 1,
                        minWidth: 120,
                        padding: '8px 10px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        borderRadius: 6,
                        border: newOffer.discountType === 'FIXED' ? '2px solid var(--green-primary)' : '1px solid #cbd5e1',
                        background: newOffer.discountType === 'FIXED' ? '#f0fdf4' : '#ffffff',
                        color: newOffer.discountType === 'FIXED' ? 'var(--green-primary)' : '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      ₹ Fixed Amount (₹)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const bQty = newOffer.buyQty || 1;
                        const gQty = newOffer.getQty || 1;
                        setNewOffer({
                          ...newOffer,
                          discountType: 'BOGO',
                          buyQty: bQty,
                          getQty: gQty,
                          tag: (!newOffer.tag || newOffer.tag === 'BUY ANY' || newOffer.tag === 'SPECIAL OFFER') ? `BUY ${bQty} GET ${gQty} FREE` : newOffer.tag
                        });
                      }}
                      style={{
                        flex: 1,
                        minWidth: 140,
                        padding: '8px 10px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        borderRadius: 6,
                        border: newOffer.discountType === 'BOGO' ? '2px solid var(--green-primary)' : '1px solid #cbd5e1',
                        background: newOffer.discountType === 'BOGO' ? '#f0fdf4' : '#ffffff',
                        color: newOffer.discountType === 'BOGO' ? 'var(--green-primary)' : '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      🎁 Buy X Get Y Free
                    </button>
                  </div>
                </div>

                {newOffer.discountType === 'BOGO' ? (
                  <div>
                    {/* Quick Presets */}
                    <div style={{ marginBottom: 12 }}>
                      <label className="form-label" style={{ fontSize: '0.74rem', marginBottom: 4, color: '#64748b' }}>Quick Offer Presets:</label>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {[
                          { buy: 1, get: 1, label: 'Buy 1 Get 1 Free' },
                          { buy: 2, get: 1, label: 'Buy 2 Get 1 Free' },
                          { buy: 2, get: 3, label: 'Buy 2 Get 3 Free' },
                          { buy: 3, get: 1, label: 'Buy 3 Get 1 Free' },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setNewOffer({
                                ...newOffer,
                                buyQty: preset.buy,
                                getQty: preset.get,
                                tag: `BUY ${preset.buy} GET ${preset.get} FREE`,
                                title: newOffer.title && !newOffer.title.toLowerCase().startsWith('buy') ? newOffer.title : preset.label
                              });
                            }}
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '4px 10px',
                              borderRadius: 6,
                              border: (newOffer.buyQty === preset.buy && newOffer.getQty === preset.get) ? '1px solid var(--green-primary)' : '1px solid #e2e8f0',
                              background: (newOffer.buyQty === preset.buy && newOffer.getQty === preset.get) ? '#ecfdf5' : '#ffffff',
                              color: (newOffer.buyQty === preset.buy && newOffer.getQty === preset.get) ? 'var(--green-primary)' : '#475569',
                              cursor: 'pointer'
                            }}
                          >
                            ⚡ {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Buy X and Get Y */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 4 }}>
                          Customer Buys (X)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          className="form-input"
                          placeholder="1"
                          value={newOffer.buyQty || 1}
                          onChange={e => setNewOffer({ ...newOffer, buyQty: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                          required
                          style={{ height: 36, fontSize: '0.82rem' }}
                        />
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 4 }}>
                          Customer Gets Free (Y)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          className="form-input"
                          placeholder="1"
                          value={newOffer.getQty || 1}
                          onChange={e => setNewOffer({ ...newOffer, getQty: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                          required
                          style={{ height: 36, fontSize: '0.82rem' }}
                        />
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 4 }}>
                          Min Spend (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          placeholder="0 for no min"
                          value={newOffer.minSpend || ''}
                          onChange={e => setNewOffer({ ...newOffer, minSpend: e.target.value })}
                          style={{ height: 36, fontSize: '0.82rem' }}
                        />
                      </div>
                    </div>

                    <p style={{ margin: '8px 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
                      💡 Tip: For every {(newOffer.buyQty || 1) + (newOffer.getQty || 1)} items in the customer&apos;s cart, {newOffer.getQty || 1} item{(newOffer.getQty || 1) > 1 ? 's are' : ' is'} automatically discounted for free!
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 4 }}>
                        Discount Value {newOffer.discountType === 'FIXED' ? '(₹ Flat Amount)' : '(% Percentage)'}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--green-primary)', fontSize: '0.85rem' }}>
                          {newOffer.discountType === 'FIXED' ? '₹' : '%'}
                        </span>
                        <input
                          type="number"
                          min="1"
                          max={newOffer.discountType === 'FIXED' ? '100000' : '100'}
                          className="form-input"
                          placeholder={newOffer.discountType === 'FIXED' ? '200' : '10'}
                          value={newOffer.discountValue}
                          onChange={e => setNewOffer({ ...newOffer, discountValue: e.target.value })}
                          required
                          style={{ height: 36, fontSize: '0.82rem', paddingLeft: 26 }}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: 4 }}>
                        Minimum Cart Spend (₹)
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#64748b', fontSize: '0.85rem' }}>₹</span>
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          placeholder="0 for no minimum"
                          value={newOffer.minSpend}
                          onChange={e => setNewOffer({ ...newOffer, minSpend: e.target.value })}
                          style={{ height: 36, fontSize: '0.82rem', paddingLeft: 26 }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Apply To: All Products vs Specific Products */}
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 6 }}>
                  Apply To
                </label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <button
                    type="button"
                    onClick={() => setNewOffer({ ...newOffer, applyTo: 'ALL', productIds: [] })}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      borderRadius: 6,
                      border: (newOffer.applyTo || 'ALL') === 'ALL' ? '2px solid var(--green-primary)' : '1px solid #cbd5e1',
                      background: (newOffer.applyTo || 'ALL') === 'ALL' ? '#f0fdf4' : '#ffffff',
                      color: (newOffer.applyTo || 'ALL') === 'ALL' ? 'var(--green-primary)' : '#64748b',
                      cursor: 'pointer'
                    }}
                  >
                    🌐 All Products
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewOffer({ ...newOffer, applyTo: 'SPECIFIC' })}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      borderRadius: 6,
                      border: newOffer.applyTo === 'SPECIFIC' ? '2px solid var(--green-primary)' : '1px solid #cbd5e1',
                      background: newOffer.applyTo === 'SPECIFIC' ? '#f0fdf4' : '#ffffff',
                      color: newOffer.applyTo === 'SPECIFIC' ? 'var(--green-primary)' : '#64748b',
                      cursor: 'pointer'
                    }}
                  >
                    🎯 Specific Products ({Array.isArray(newOffer.productIds) ? newOffer.productIds.length : 0})
                  </button>
                </div>

                {newOffer.applyTo === 'SPECIFIC' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Select Eligible Products:</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => setNewOffer({ ...newOffer, productIds: productsList.map(p => String(p.id)) })}
                          style={{ fontSize: '0.68rem', background: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: 4, padding: '2px 8px', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewOffer({ ...newOffer, productIds: [] })}
                          style={{ fontSize: '0.68rem', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 4, padding: '2px 8px', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search products by name or category..."
                      value={offerProductSearch}
                      onChange={e => setOfferProductSearch(e.target.value)}
                      style={{ height: 32, fontSize: '0.78rem', marginBottom: 8 }}
                    />

                    {/* Selected Chips */}
                    {Array.isArray(newOffer.productIds) && newOffer.productIds.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8, maxHeight: 65, overflowY: 'auto' }}>
                        {newOffer.productIds.map(pid => {
                          const p = productsList.find(item => String(item.id) === String(pid) || item.slug === pid);
                          return (
                            <span key={pid} style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.68rem', fontWeight: 600, padding: '2px 6px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              {p ? p.name.substring(0, 22) + (p.name.length > 22 ? '...' : '') : pid}
                              <button
                                type="button"
                                onClick={() => {
                                  setNewOffer({
                                    ...newOffer,
                                    productIds: newOffer.productIds.filter(id => String(id) !== String(pid))
                                  });
                                }}
                                style={{ background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
                              >
                                <X size={11} />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Scrollable list */}
                    <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 6, background: '#fff' }}>
                      {productsList
                        .filter(p => {
                          if (!offerProductSearch.trim()) return true;
                          const q = offerProductSearch.toLowerCase();
                          return (p.name && p.name.toLowerCase().includes(q)) || (p.category && p.category.toLowerCase().includes(q));
                        })
                        .map(p => {
                          const isSelected = Array.isArray(newOffer.productIds) && newOffer.productIds.some(id => String(id) === String(p.id));
                          return (
                            <label
                              key={p.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '6px 8px',
                                borderBottom: '1px solid #f1f5f9',
                                cursor: 'pointer',
                                background: isSelected ? '#f0fdf4' : 'transparent'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  const current = Array.isArray(newOffer.productIds) ? [...newOffer.productIds] : [];
                                  const pIdStr = String(p.id);
                                  const next = isSelected ? current.filter(id => String(id) !== pIdStr) : [...current, pIdStr];
                                  setNewOffer({ ...newOffer, productIds: next });
                                }}
                              />
                              <img
                                src={p.image || p.images?.[0] || '/images/hero_main.jpg'}
                                alt=""
                                style={{ width: 24, height: 24, borderRadius: 4, objectFit: 'cover' }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '0.74rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {p.name}
                                </div>
                                <div style={{ fontSize: '0.66rem', color: 'var(--text-medium)' }}>
                                  ₹{p.price} • {p.category}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <input
                  id="offer-active-cb"
                  type="checkbox"
                  checked={newOffer.isActive !== false}
                  onChange={e => setNewOffer({ ...newOffer, isActive: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: 'var(--green-primary)', cursor: 'pointer' }}
                />
                <label htmlFor="offer-active-cb" style={{ fontSize: '0.78rem', color: 'var(--text-dark)', cursor: 'pointer', fontWeight: 600 }}>
                  Active (Offer is enabled and redeemable at checkout)
                </label>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setAddOfferOpen(false)}
                  style={{ flex: 1, justifyContent: 'center', background: '#f1f5f9', border: 'none', color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2, justifyContent: 'center' }}
                >
                  {editingOfferId ? 'Save Changes' : 'Create Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Care Guide Modal */}
      {addCareGuideOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddCareGuideOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 500, width: '100%', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddCareGuideOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>{editingCareGuideId ? 'Edit Care Guide' : 'Add Care Guide'}</h2>
            <form onSubmit={handleSaveCareGuide}>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Guide Title</label>
                <input type="text" className="form-input" placeholder="e.g. Fiddle Leaf Fig Care Manual" value={newCareGuide.title} onChange={e => setNewCareGuide({ ...newCareGuide, title: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Description</label>
                <textarea className="form-input" placeholder="Brief description of what this guide covers..." value={newCareGuide.description} onChange={e => setNewCareGuide({ ...newCareGuide, description: e.target.value })} rows={3} style={{ fontSize: '0.8rem', resize: 'vertical' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Document Link <span style={{ color: '#94a3b8', fontWeight: 400 }}>(e.g. PDF or DOC link)</span></label>
                <input type="text" className="form-input" placeholder="e.g. /docs/guide.pdf or https://..." value={newCareGuide.fileUrl} onChange={e => setNewCareGuide({ ...newCareGuide, fileUrl: e.target.value })} style={{ height: 36, fontSize: '0.8rem', marginBottom: 8 }} />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-light)' }} />
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>OR</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-light)' }} />
                </div>
                
                <label style={{ display: 'block', marginTop: 8 }}>
                  <span className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4, display: 'block' }}>Upload Local File <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Max 2.5MB)</span></span>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleCareGuideFileUpload} style={{ fontSize: '0.75rem' }} />
                </label>
                {newCareGuide.fileUrl && newCareGuide.fileUrl.startsWith('data:') && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--green-primary)', marginTop: 4, fontWeight: 600 }}>✓ Local file attached ready for save.</div>
                )}
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                {editingCareGuideId ? 'Save Changes' : 'Add Guide'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Policy Modal */}
      {addPolicyOpen && (
        <div className="cart-overlay open" style={{ zIndex: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) setAddPolicyOpen(false); }}>
          <div className="auth-card" style={{ maxWidth: 500, width: '100%', padding: 24, position: 'relative' }}>
            <button onClick={() => setAddPolicyOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>{editingPolicyId ? 'Edit Policy' : 'Add Policy'}</h2>
            <form onSubmit={handleSavePolicy}>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Policy Title</label>
                <input type="text" className="form-input" placeholder="e.g. Shipping Policy" value={newPolicy.title} onChange={e => setNewPolicy({ ...newPolicy, title: e.target.value })} required style={{ height: 36, fontSize: '0.8rem' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Description</label>
                <textarea className="form-input" placeholder="Brief description of the policy..." value={newPolicy.description} onChange={e => setNewPolicy({ ...newPolicy, description: e.target.value })} rows={3} style={{ fontSize: '0.8rem', resize: 'vertical' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4 }}>Document Link <span style={{ color: '#94a3b8', fontWeight: 400 }}>(e.g. PDF or DOC link)</span></label>
                <input type="text" className="form-input" placeholder="e.g. /docs/policy.pdf or https://..." value={newPolicy.fileUrl} onChange={e => setNewPolicy({ ...newPolicy, fileUrl: e.target.value })} style={{ height: 36, fontSize: '0.8rem', marginBottom: 8 }} />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-light)' }} />
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>OR</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-light)' }} />
                </div>
                
                <label style={{ display: 'block', marginTop: 8 }}>
                  <span className="form-label" style={{ fontSize: '0.78rem', marginBottom: 4, display: 'block' }}>Upload Local File <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Max 2.5MB)</span></span>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handlePolicyFileUpload} style={{ fontSize: '0.75rem' }} />
                </label>
                {newPolicy.fileUrl && newPolicy.fileUrl.startsWith('data:') && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--green-primary)', marginTop: 4, fontWeight: 600 }}>✓ Local file attached ready for save.</div>
                )}
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                {editingPolicyId ? 'Save Changes' : 'Add Policy'}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        /* Desktop styles for new elements */
        .mobile-menu-btn { display: none !important; }
        .mobile-close-btn { display: none !important; }
        .admin-sidebar-overlay { display: none !important; }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes indeterminate {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0%); }
          100% { transform: translateX(100%); }
        }

        @media (max-width: 900px) {
          /* Layout adjustments */
          .admin-sidebar {
            position: fixed !important;
            top: 0;
            left: 0;
            height: 100vh;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            z-index: 2000 !important;
            border-top-right-radius: 24px;
            border-bottom-right-radius: 24px;
            box-shadow: 12px 0 40px rgba(0,0,0,0.18) !important;
            border-right: none !important;
            overflow: hidden;
          }
          .admin-sidebar.open {
            transform: translateX(0);
          }
          .admin-sidebar-overlay {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(15, 23, 42, 0.6);
            backdrop-filter: blur(4px);
            z-index: 1500;
          }
          
          /* Header adjustments */
          .admin-header {
            padding: 16px !important;
            height: auto !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
          }
          .mobile-menu-btn {
            display: flex;
            background: none;
            border: none;
            color: var(--text-dark);
            cursor: pointer;
            padding: 8px;
            margin-left: -8px;
          }
          .mobile-close-btn {
            display: flex;
            background: none;
            border: none;
            color: var(--text-dark);
            cursor: pointer;
          }
          .header-subtitle {
            display: none !important;
          }
          .admin-header h2 {
            font-size: 1.1rem !important;
          }
          
          /* Main content padding */
          .admin-main > div:last-child {
            padding: 16px !important;
            padding-bottom: 80px !important;
          }

          /* All Inline Grids (Exclude Modals) */
          .admin-layout > .admin-main > div:not(.ip-modal-overlay):not(.admin-order-modal-overlay) div[style*="display: grid"],
          .admin-layout > .admin-main > div:not(.ip-modal-overlay):not(.admin-order-modal-overlay) div[style*="grid-template-columns"],
          .auth-card div[style*="display: grid"],
          .auth-card div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }

          .admin-header > div:last-child {
            width: 100%;
            display: flex;
            justify-content: flex-start;
            gap: 8px;
            flex-wrap: wrap;
          }

          /* Ensure table containers scroll */
          .admin-layout table, .auth-card table {
            min-width: 580px;
            white-space: nowrap;
          }
          
          /* Adjust Modals */
          .auth-card {
            padding: 16px !important;
            max-height: 90vh;
            overflow-y: auto;
            max-width: calc(100vw - 32px) !important;
          }
        }
      `}</style>
    </>
  );
};

export default AdminPage;

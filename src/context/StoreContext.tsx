import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from 'react';
import {
  UserRole,
  User,
  Customer,
  Store,
  Product,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  DeliveryPartner,
  Address,
  CartItem,
  SettlementLedgerEntry,
  PlatformSettings,
  AppNotification,
} from '../types';
import {
  SEED_CATEGORIES,
  SEED_STORES,
  SEED_CUSTOMERS,
  SEED_DELIVERY_PARTNERS,
  SEED_ORDERS,
  SEED_SETTLEMENTS,
  SEED_NOTIFICATIONS,
  INITIAL_PLATFORM_SETTINGS,
  generateSeedProducts,
} from '../data/seedData';
import { calculateDistanceKm, estimateDeliveryMinutes, calculateDeliveryFee, calculatePartnerEarning } from '../services/mapService';
import { paymentService } from '../services/paymentService';

interface StoreContextType {
  // Auth & Roles
  currentUser: User;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeCustomer: Customer;
  activeStore: Store;
  setActiveStoreId: (storeId: string) => void;
  activeDeliveryPartner: DeliveryPartner;
  setActivePartnerId: (partnerId: string) => void;
  loginWithOtp: (phone: string, role: UserRole) => boolean;
  logout: () => void;

  // Master Data
  categories: Category[];
  stores: Store[];
  products: Product[];
  customers: Customer[];
  deliveryPartners: DeliveryPartner[];
  orders: Order[];
  settlements: SettlementLedgerEntry[];
  settings: PlatformSettings;
  notifications: AppNotification[];

  // Customer Location & Address
  selectedAddress: Address;
  setSelectedAddress: (addr: Address) => void;
  addCustomerAddress: (newAddr: Omit<Address, 'id' | 'userId'>) => void;

  // Cart & Ordering
  cart: CartItem[];
  cartStoreId: string | null;
  addToCart: (product: Product, quantity?: number) => boolean;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartSummary: {
    itemCount: number;
    subtotal: number;
    mrpTotal: number;
    discount: number;
    deliveryFee: number;
    platformFee: number;
    total: number;
    distanceKm: number;
  };
  placeOrder: (paymentMethod: PaymentMethod, tipAmount?: number) => Promise<Order>;
  cancelOrder: (orderId: string, reason: string) => void;
  reorder: (orderId: string) => boolean;

  // Retailer Operations
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'stockStatus'>) => void;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  toggleStoreStatus: (storeId: string) => void;
  updateStoreProfile: (storeId: string, updates: Partial<Store>) => void;
  updateStore: (storeId: string, updates: Partial<Store>) => void;
  registerRetailer: (storeData: Omit<Store, 'id' | 'status' | 'createdAt' | 'rating' | 'reviewCount'>) => void;

  // Delivery Partner Operations
  togglePartnerOnline: (partnerId: string) => void;
  toggleDeliveryPartnerStatus: () => void;
  acceptDeliveryJob: (orderId: string, partnerId: string) => void;
  acceptDeliveryOrder: (orderId: string) => void;
  advanceDeliveryStatus: (orderId: string, enteredOtp?: string) => void;
  verifyAndDeliverOrder: (orderId: string, enteredOtp: string) => { success: boolean; message: string };
  registerDeliveryPartner: (partnerData: Omit<DeliveryPartner, 'id' | 'status' | 'totalDeliveries' | 'totalEarnings' | 'rating' | 'createdAt' | 'isOnline' | 'currentLat' | 'currentLng'>) => void;

  // Admin Operations
  approveStore: (storeId: string) => void;
  rejectStore: (storeId: string) => void;
  toggleStoreSuspension: (storeId: string) => void;
  approveDeliveryPartner: (partnerId: string) => void;
  togglePartnerSuspension: (partnerId: string) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  triggerSettlementPayout: (settlementId: string) => void;
  triggerBatchSettlement: () => void;

  // Notifications & Utilities
  markNotificationRead: (notifId: string) => void;
  clearAllNotifications: () => void;
  unreadNotificationsCount: number;
  activeRoleNotifications: AppNotification[];
  resetDemoData: () => void;
  simulateNextOrderStep: (orderId: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEYS = {
  STORES: 'localkart_stores_v1',
  PRODUCTS: 'localkart_products_v1',
  CUSTOMERS: 'localkart_customers_v1',
  PARTNERS: 'localkart_partners_v1',
  ORDERS: 'localkart_orders_v1',
  SETTLEMENTS: 'localkart_settlements_v1',
  SETTINGS: 'localkart_settings_v1',
  NOTIFICATIONS: 'localkart_notifications_v1',
  ROLE: 'localkart_role_v1',
  CART: 'localkart_cart_v1',
  CART_STORE: 'localkart_cart_store_v1',
  ACTIVE_STORE_ID: 'localkart_active_store_id_v1',
  ACTIVE_PARTNER_ID: 'localkart_active_partner_id_v1',
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Master state initialization
  const [categories] = useState<Category[]>(SEED_CATEGORIES);

  const [stores, setStores] = useState<Store[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STORES);
    return saved ? JSON.parse(saved) : SEED_STORES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : generateSeedProducts(SEED_STORES);
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    return saved ? JSON.parse(saved) : SEED_CUSTOMERS;
  });

  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PARTNERS);
    return saved ? JSON.parse(saved) : SEED_DELIVERY_PARTNERS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : SEED_ORDERS;
  });

  const [settlements, setSettlements] = useState<SettlementLedgerEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTLEMENTS);
    return saved ? JSON.parse(saved) : SEED_SETTLEMENTS;
  });

  const [settings, setSettings] = useState<PlatformSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_PLATFORM_SETTINGS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : SEED_NOTIFICATIONS;
  });

  // Current Role & Active User State
  const [currentRole, setCurrentRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
    return (saved as UserRole) || 'CUSTOMER';
  });

  const [activeStoreId, setActiveStoreIdState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_STORE_ID) || 'store-1';
  });

  const [activePartnerId, setActivePartnerIdState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PARTNER_ID) || 'dp-1';
  });

  // Customer selected address
  const activeCustomer = useMemo(() => {
    return customers[0] || SEED_CUSTOMERS[0];
  }, [customers]);

  const [selectedAddress, setSelectedAddress] = useState<Address>(() => {
    return activeCustomer.addresses[0];
  });

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CART);
    return saved ? JSON.parse(saved) : [];
  });

  const [cartStoreId, setCartStoreId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.CART_STORE) || null;
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STORES, JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(deliveryPartners));
  }, [deliveryPartners]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTLEMENTS, JSON.stringify(settlements));
  }, [settlements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    if (cartStoreId) {
      localStorage.setItem(STORAGE_KEYS.CART_STORE, cartStoreId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CART_STORE);
    }
  }, [cart, cartStoreId]);

  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    localStorage.setItem(STORAGE_KEYS.ROLE, role);
  };

  const setActiveStoreId = (id: string) => {
    setActiveStoreIdState(id);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_STORE_ID, id);
  };

  const setActivePartnerId = (id: string) => {
    setActivePartnerIdState(id);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PARTNER_ID, id);
  };

  // Derive Current User object for active role
  const activeStore = useMemo(() => {
    return stores.find((s) => s.id === activeStoreId) || stores[0] || SEED_STORES[0];
  }, [stores, activeStoreId]);

  const activeDeliveryPartner = useMemo(() => {
    return (
      deliveryPartners.find((p) => p.id === activePartnerId) ||
      deliveryPartners[0] ||
      SEED_DELIVERY_PARTNERS[0]
    );
  }, [deliveryPartners, activePartnerId]);

  const currentUser: User = useMemo(() => {
    if (currentRole === 'CUSTOMER') {
      return {
        id: activeCustomer.userId,
        name: activeCustomer.name,
        phone: activeCustomer.phone,
        email: activeCustomer.email,
        role: 'CUSTOMER',
        customerId: activeCustomer.id,
        createdAt: activeCustomer.createdAt,
      };
    }
    if (currentRole === 'RETAILER') {
      return {
        id: `user-${activeStore.retailerId}`,
        name: activeStore.ownerName,
        phone: activeStore.phone,
        email: activeStore.email,
        role: 'RETAILER',
        retailerId: activeStore.retailerId,
        createdAt: activeStore.createdAt,
      };
    }
    if (currentRole === 'DELIVERY_PARTNER') {
      return {
        id: activeDeliveryPartner.userId,
        name: activeDeliveryPartner.name,
        phone: activeDeliveryPartner.phone,
        email: activeDeliveryPartner.email,
        role: 'DELIVERY_PARTNER',
        deliveryPartnerId: activeDeliveryPartner.id,
        createdAt: activeDeliveryPartner.createdAt,
      };
    }
    // ADMIN
    return {
      id: 'user-admin-1',
      name: 'Platform Ops Admin',
      phone: '+91 99999 00000',
      email: 'admin@localkart.com',
      role: 'ADMIN',
      createdAt: '2025-01-01T00:00:00Z',
    };
  }, [currentRole, activeCustomer, activeStore, activeDeliveryPartner]);

  // Notifications helper
  const addNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const activeRoleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (n.targetRole !== currentRole) return false;
      if (currentRole === 'RETAILER' && n.targetId && n.targetId !== activeStore.id) return false;
      if (currentRole === 'DELIVERY_PARTNER' && n.targetId && n.targetId !== activeDeliveryPartner.id) return false;
      return true;
    });
  }, [notifications, currentRole, activeStore.id, activeDeliveryPartner.id]);

  const unreadNotificationsCount = useMemo(() => {
    return activeRoleNotifications.filter((n) => !n.isRead).length;
  }, [activeRoleNotifications]);

  // Mock Login / Logout
  const loginWithOtp = (phone: string, role: UserRole): boolean => {
    setCurrentRole(role);
    addNotification({
      targetRole: role,
      title: 'Welcome to LocalKart! 🎉',
      message: `Signed in as ${role.replace('_', ' ')} with mobile ${phone}.`,
      type: 'SYSTEM',
    });
    return true;
  };

  const logout = () => {
    setCurrentRole('CUSTOMER');
  };

  // Customer Address Management
  const addCustomerAddress = (newAddr: Omit<Address, 'id' | 'userId'>) => {
    const addressId = 'addr-' + Date.now();
    const created: Address = {
      ...newAddr,
      id: addressId,
      userId: activeCustomer.userId,
    };

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === activeCustomer.id
          ? { ...c, addresses: [...c.addresses, created] }
          : c
      )
    );
    setSelectedAddress(created);
  };

  // Cart Management
  const addToCart = (product: Product, quantity = 1): boolean => {
    if (product.stockStatus === 'OUT_OF_STOCK' || product.stockQuantity <= 0) {
      return false;
    }

    if (cartStoreId && cartStoreId !== product.storeId && cart.length > 0) {
      // Store conflict: clear cart and start with new store
      setCart([{ product, quantity }]);
      setCartStoreId(product.storeId);
      return true;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stockQuantity, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });

    setCartStoreId(product.storeId);
    return true;
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.product.id !== productId);
      if (updated.length === 0) {
        setCartStoreId(null);
      }
      return updated;
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setCartStoreId(null);
  };

  // Cart Financial Breakdown calculation
  const cartSummary = useMemo(() => {
    let subtotal = 0;
    let mrpTotal = 0;
    let itemCount = 0;

    cart.forEach((item) => {
      subtotal += item.product.sellingPrice * item.quantity;
      mrpTotal += item.product.mrp * item.quantity;
      itemCount += item.quantity;
    });

    const discount = Math.max(0, mrpTotal - subtotal);
    const store = stores.find((s) => s.id === cartStoreId);

    let distanceKm = 1.0;
    if (store && selectedAddress) {
      distanceKm = calculateDistanceKm(
        { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude },
        { latitude: store.latitude, longitude: store.longitude }
      );
    }

    const deliveryFee =
      subtotal > 0 ? calculateDeliveryFee(distanceKm, settings.deliveryFeeSlabs) : 0;
    const platformFee = subtotal > 0 ? settings.fixedPlatformFee : 0;
    const total = subtotal + deliveryFee + platformFee;

    return {
      itemCount,
      subtotal,
      mrpTotal,
      discount,
      deliveryFee,
      platformFee,
      total,
      distanceKm,
    };
  }, [cart, cartStoreId, selectedAddress, stores, settings]);

  // Order Placement & Payment Flow
  const placeOrder = async (
    paymentMethod: PaymentMethod,
    tipAmount: number = 0
  ): Promise<Order> => {
    const store = stores.find((s) => s.id === cartStoreId);
    if (!store || cart.length === 0) {
      throw new Error('Cart is empty or store not found.');
    }

    const orderNumber = 'LK-' + Math.floor(100000 + Math.random() * 900000);
    const orderId = 'ord-' + Date.now();
    const deliveryOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const orderItems: OrderItem[] = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      brand: item.product.brand,
      unit: item.product.unit,
      mrp: item.product.mrp,
      price: item.product.sellingPrice,
      quantity: item.quantity,
      image: item.product.image,
    }));

    const distanceKm = cartSummary.distanceKm;
    const estimatedDeliveryMinutes = estimateDeliveryMinutes(
      distanceKm,
      store.avgPrepTimeMinutes
    );

    // Call payment service abstraction
    const paymentResult = await paymentService.processPayment({
      orderId,
      orderNumber,
      amount: cartSummary.total + tipAmount,
      customerName: activeCustomer.name,
      customerPhone: activeCustomer.phone,
      method: paymentMethod,
    });

    const nowIso = new Date().toISOString();
    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      customerPhone: activeCustomer.phone,
      deliveryAddress: selectedAddress,
      storeId: store.id,
      storeName: store.name,
      storeAddress: store.address,
      storePhone: store.phone,
      items: orderItems,
      itemCount: cartSummary.itemCount,
      subtotal: cartSummary.subtotal,
      discount: cartSummary.discount,
      deliveryFee: cartSummary.deliveryFee,
      platformFee: cartSummary.platformFee,
      tipAmount,
      total: cartSummary.total + tipAmount,
      paymentMethod,
      paymentStatus: paymentResult.success ? 'PAID' : 'PENDING',
      paymentId: paymentResult.paymentId,
      orderStatus: 'NEW',
      deliveryOtp,
      distanceKm,
      estimatedDeliveryMinutes,
      timeline: [
        {
          status: 'NEW',
          timestamp: nowIso,
          note: `Order placed via ${paymentMethod} (₹${cartSummary.total + tipAmount})`,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    // Deduct stock for ordered items
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = cart.find((c) => c.product.id === p.id);
        if (ordered) {
          const newQty = Math.max(0, p.stockQuantity - ordered.quantity);
          const stockStatus =
            newQty === 0 ? 'OUT_OF_STOCK' : newQty <= p.minStockAlert ? 'LOW_STOCK' : 'IN_STOCK';
          return { ...p, stockQuantity: newQty, stockStatus };
        }
        return p;
      })
    );

    // Save order
    setOrders((prev) => [newOrder, ...prev]);

    // Dispatch notifications
    addNotification({
      targetRole: 'RETAILER',
      targetId: store.id,
      title: '🔔 New Order Received!',
      message: `Order #${orderNumber} (${orderItems.length} items, ₹${newOrder.total}) from ${activeCustomer.name}.`,
      type: 'ORDER',
      orderId,
    });

    addNotification({
      targetRole: 'CUSTOMER',
      targetId: activeCustomer.userId,
      title: 'Order Confirmed! 🎉',
      message: `Your order #${orderNumber} from ${store.name} has been sent to the store.`,
      type: 'ORDER',
      orderId,
    });

    addNotification({
      targetRole: 'ADMIN',
      title: 'New Customer Order 📈',
      message: `Order #${orderNumber} placed at ${store.name} for ₹${newOrder.total}.`,
      type: 'ORDER',
      orderId,
    });

    // Clear cart after checkout
    clearCart();
    return newOrder;
  };

  // Reorder functionality
  const reorder = (orderId: string): boolean => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return false;

    clearCart();
    const storeProds = products.filter((p) => p.storeId === order.storeId);

    order.items.forEach((item) => {
      const match = storeProds.find((p) => p.id === item.productId || p.name === item.name);
      if (match && match.stockQuantity > 0) {
        addToCart(match, item.quantity);
      }
    });

    return true;
  };

  // Cancel order
  const cancelOrder = (orderId: string, reason: string) => {
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            orderStatus: 'CANCELLED',
            cancelReason: reason,
            updatedAt: nowIso,
            timeline: [
              ...o.timeline,
              { status: 'CANCELLED', timestamp: nowIso, note: `Cancelled: ${reason}` },
            ],
          };
        }
        return o;
      })
    );

    addNotification({
      targetRole: 'CUSTOMER',
      title: 'Order Cancelled ⚠️',
      message: `Order has been cancelled. Reason: ${reason}`,
      type: 'ORDER',
      orderId,
    });
  };

  // Order Status Workflow & Settlement Generation
  const updateOrderStatus = (
    orderId: string,
    newStatus: OrderStatus,
    note?: string
  ) => {
    const nowIso = new Date().toISOString();
    let updatedOrderRef: Order | null = null;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated: Order = {
            ...order,
            orderStatus: newStatus,
            updatedAt: nowIso,
            timeline: [
              ...order.timeline,
              {
                status: newStatus,
                timestamp: nowIso,
                note: note || `Status changed to ${newStatus.replace('_', ' ')}`,
              },
            ],
          };
          updatedOrderRef = updated;
          return updated;
        }
        return order;
      })
    );

    if (!updatedOrderRef) return;
    const order = updatedOrderRef as Order;

    // Send notifications based on transitions
    if (newStatus === 'ACCEPTED') {
      addNotification({
        targetRole: 'CUSTOMER',
        targetId: order.customerId,
        title: 'Order Accepted by Store! 🛍️',
        message: `${order.storeName} is preparing your items.`,
        type: 'ORDER',
        orderId,
      });
    } else if (newStatus === 'READY_FOR_PICKUP') {
      addNotification({
        targetRole: 'DELIVERY_PARTNER',
        title: 'Order Ready for Pickup! 🛵',
        message: `Order #${order.orderNumber} is packed & ready at ${order.storeName}.`,
        type: 'DELIVERY',
        orderId,
      });
    } else if (newStatus === 'DELIVERED') {
      // Create settlement ledger entry when delivery succeeds
      const commissionRate = settings.platformCommissionPercent;
      const platformCommission = Math.round((order.subtotal * (commissionRate / 100)) * 100) / 100;
      const retailerPayable = Math.round((order.subtotal - platformCommission) * 100) / 100;
      const partnerPayable = calculatePartnerEarning(
        order.distanceKm,
        settings.partnerEarningBase,
        settings.partnerEarningPerKm
      );
      const netPlatformRevenue = Math.round((platformCommission + order.platformFee) * 100) / 100;

      const newSettlement: SettlementLedgerEntry = {
        id: 'set-' + Date.now(),
        orderId: order.id,
        orderNumber: order.orderNumber,
        storeId: order.storeId,
        storeName: order.storeName,
        date: nowIso,
        createdAt: nowIso,
        customerPaid: order.total,
        grossOrderAmount: order.subtotal,
        retailerPayable,
        retailerPayoutAmount: retailerPayable,
        platformCommission,
        platformCommissionAmount: platformCommission,
        commissionRatePercent: commissionRate,
        deliveryPartnerPayable: partnerPayable,
        platformFeeKept: order.platformFee,
        netPlatformRevenue,
        status: 'PENDING',
        settlementStatus: 'PENDING',
        settlementBatchId: 'BATCH-' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
      };

      setSettlements((prev) => [newSettlement, ...prev]);

      // Update delivery partner earnings
      if (order.deliveryPartnerId) {
        setDeliveryPartners((prev) =>
          prev.map((dp) =>
            dp.id === order.deliveryPartnerId
              ? {
                  ...dp,
                  totalDeliveries: dp.totalDeliveries + 1,
                  totalEarnings: dp.totalEarnings + partnerPayable,
                  activeOrderId: undefined,
                }
              : dp
          )
        );
      }

      addNotification({
        targetRole: 'CUSTOMER',
        title: 'Order Delivered! 🎉',
        message: `Your grocery order #${order.orderNumber} has arrived safely. Thank you for supporting local stores!`,
        type: 'ORDER',
        orderId,
      });

      addNotification({
        targetRole: 'RETAILER',
        targetId: order.storeId,
        title: 'Order Completed & Settled! 💰',
        message: `Order #${order.orderNumber} delivered. ₹${retailerPayable} credited to store ledger (3% commission deducted: ₹${platformCommission}).`,
        type: 'SETTLEMENT',
        orderId,
      });

      addNotification({
        targetRole: 'ADMIN',
        title: 'Order Delivered & Commission Earned 📊',
        message: `Order #${order.orderNumber} delivered. Commission ₹${platformCommission} + fee ₹${order.platformFee} recorded.`,
        type: 'SETTLEMENT',
        orderId,
      });
    }
  };

  // Delivery Partner Workflow Actions
  const togglePartnerOnline = (partnerId: string) => {
    setDeliveryPartners((prev) =>
      prev.map((dp) =>
        dp.id === partnerId ? { ...dp, isOnline: !dp.isOnline } : dp
      )
    );
  };

  const toggleDeliveryPartnerStatus = () => {
    togglePartnerOnline(activeDeliveryPartner.id);
  };

  const acceptDeliveryJob = (orderId: string, partnerId: string) => {
    const partner = deliveryPartners.find((p) => p.id === partnerId);
    if (!partner) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              deliveryPartnerId: partner.id,
              deliveryPartnerName: partner.name,
              deliveryPartnerPhone: partner.phone,
            }
          : o
      )
    );

    setDeliveryPartners((prev) =>
      prev.map((p) => (p.id === partnerId ? { ...p, activeOrderId: orderId } : p))
    );

    addNotification({
      targetRole: 'CUSTOMER',
      title: 'Delivery Partner Assigned 🛵',
      message: `${partner.name} (${partner.vehicleNumber}) has accepted your delivery job.`,
      type: 'DELIVERY',
      orderId,
    });
  };

  const acceptDeliveryOrder = (orderId: string) => {
    acceptDeliveryJob(orderId, activeDeliveryPartner.id);
  };

  const advanceDeliveryStatus = (orderId: string, enteredOtp?: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    if (order.orderStatus === 'ACCEPTED' || order.orderStatus === 'PACKING') {
      updateOrderStatus(orderId, 'READY_FOR_PICKUP');
    } else if (order.orderStatus === 'READY_FOR_PICKUP') {
      updateOrderStatus(orderId, 'PICKED_UP', 'Partner picked up parcel from retailer');
    } else if (order.orderStatus === 'PICKED_UP') {
      updateOrderStatus(orderId, 'OUT_FOR_DELIVERY', 'Partner is on the way to customer location');
    } else if (order.orderStatus === 'OUT_FOR_DELIVERY') {
      if (enteredOtp) {
        verifyAndDeliverOrder(orderId, enteredOtp);
      } else {
        verifyAndDeliverOrder(orderId, order.deliveryOtp);
      }
    }
  };

  const verifyAndDeliverOrder = (
    orderId: string,
    enteredOtp: string
  ): { success: boolean; message: string } => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return { success: false, message: 'Order not found.' };
    }

    if (order.deliveryOtp.trim() !== enteredOtp.trim()) {
      return {
        success: false,
        message: 'Invalid Customer OTP. Please check the 4-digit code with the customer.',
      };
    }

    updateOrderStatus(orderId, 'DELIVERED', `Verified with customer OTP: ${enteredOtp}`);
    return { success: true, message: 'Order verified and marked Delivered successfully!' };
  };

  // Demo simulator helper: advance order step
  const simulateNextOrderStep = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    switch (order.orderStatus) {
      case 'NEW':
        updateOrderStatus(orderId, 'ACCEPTED', 'Store accepted order');
        break;
      case 'ACCEPTED':
        updateOrderStatus(orderId, 'PACKING', 'Store started packing');
        break;
      case 'PACKING':
        updateOrderStatus(orderId, 'READY_FOR_PICKUP', 'Store marked package ready for pickup');
        if (!order.deliveryPartnerId) {
          acceptDeliveryJob(orderId, activeDeliveryPartner.id);
        }
        break;
      case 'READY_FOR_PICKUP':
        if (!order.deliveryPartnerId) {
          acceptDeliveryJob(orderId, activeDeliveryPartner.id);
        }
        updateOrderStatus(orderId, 'PICKED_UP', 'Delivery partner picked up package');
        break;
      case 'PICKED_UP':
        updateOrderStatus(orderId, 'OUT_FOR_DELIVERY', 'Delivery partner is en route');
        break;
      case 'OUT_FOR_DELIVERY':
        verifyAndDeliverOrder(orderId, order.deliveryOtp);
        break;
      default:
        break;
    }
  };

  // Retailer Product Management
  const addProduct = (
    newProdData: Omit<Product, 'id' | 'createdAt' | 'stockStatus'>
  ) => {
    const stockStatus =
      newProdData.stockQuantity === 0
        ? 'OUT_OF_STOCK'
        : newProdData.stockQuantity <= newProdData.minStockAlert
        ? 'LOW_STOCK'
        : 'IN_STOCK';

    const newProduct: Product = {
      ...newProdData,
      id: 'prod-' + Date.now(),
      stockStatus,
      createdAt: new Date().toISOString(),
    };

    setProducts((prev) => [newProduct, ...prev]);
    addNotification({
      targetRole: 'RETAILER',
      targetId: newProduct.storeId,
      title: 'Product Added Successfully 📦',
      message: `${newProduct.name} (${newProduct.unit}) added to store catalog at ₹${newProduct.sellingPrice}.`,
      type: 'STOCK',
    });
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const updated = { ...p, ...updates };
          if (updates.stockQuantity !== undefined || updates.minStockAlert !== undefined) {
            const qty = updated.stockQuantity;
            const minAlert = updated.minStockAlert;
            updated.stockStatus =
              qty === 0 ? 'OUT_OF_STOCK' : qty <= minAlert ? 'LOW_STOCK' : 'IN_STOCK';
          }
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const toggleStoreStatus = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, isOpen: !s.isOpen } : s))
    );
  };

  const updateStoreProfile = (storeId: string, updates: Partial<Store>) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, ...updates } : s))
    );
  };

  const registerRetailer = (
    storeData: Omit<Store, 'id' | 'status' | 'createdAt' | 'rating' | 'reviewCount'>
  ) => {
    const storeId = 'store-' + Date.now();
    const newStore: Store = {
      ...storeData,
      id: storeId,
      status: 'PENDING_APPROVAL',
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };

    setStores((prev) => [newStore, ...prev]);
    addNotification({
      targetRole: 'ADMIN',
      title: 'New Retailer Registration 🏪',
      message: `${newStore.name} (${newStore.ownerName}) registered in ${newStore.area}. Requires approval.`,
      type: 'SYSTEM',
    });
  };

  const registerDeliveryPartner = (
    partnerData: Omit<
      DeliveryPartner,
      'id' | 'status' | 'totalDeliveries' | 'totalEarnings' | 'rating' | 'createdAt' | 'isOnline' | 'currentLat' | 'currentLng'
    >
  ) => {
    const partnerId = 'dp-' + Date.now();
    const newPartner: DeliveryPartner = {
      ...partnerData,
      id: partnerId,
      status: 'PENDING_APPROVAL',
      isOnline: false,
      currentLat: 12.9716,
      currentLng: 77.6413,
      rating: 5.0,
      totalDeliveries: 0,
      totalEarnings: 0,
      createdAt: new Date().toISOString(),
    };

    setDeliveryPartners((prev) => [newPartner, ...prev]);
    addNotification({
      targetRole: 'ADMIN',
      title: 'New Delivery Partner KYC 🚴',
      message: `${newPartner.name} (${newPartner.vehicleType}) registered. Requires approval.`,
      type: 'SYSTEM',
    });
  };

  // Admin Controls
  const approveStore = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'ACTIVE' } : s))
    );
    addNotification({
      targetRole: 'RETAILER',
      targetId: storeId,
      title: 'Store Approved! 🚀',
      message: 'Your store has been verified and is now live on LocalKart.',
      type: 'SYSTEM',
    });
  };

  const rejectStore = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'REJECTED' } : s))
    );
  };

  const toggleStoreSuspension = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => {
        if (s.id === storeId) {
          const nextStatus = s.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
  };

  const approveDeliveryPartner = (partnerId: string) => {
    setDeliveryPartners((prev) =>
      prev.map((p) => (p.id === partnerId ? { ...p, status: 'APPROVED' } : p))
    );
  };

  const togglePartnerSuspension = (partnerId: string) => {
    setDeliveryPartners((prev) =>
      prev.map((p) => {
        if (p.id === partnerId) {
          const nextStatus = p.status === 'APPROVED' ? 'SUSPENDED' : 'APPROVED';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  const updatePlatformSettings = (updates: Partial<PlatformSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    addNotification({
      targetRole: 'ADMIN',
      title: 'Platform Config Updated ⚙️',
      message: 'Commission & fee structures updated successfully.',
      type: 'SYSTEM',
    });
  };

  const triggerSettlementPayout = (settlementId: string) => {
    const nowIso = new Date().toISOString();
    setSettlements((prev) =>
      prev.map((s) =>
        s.id === settlementId
          ? { ...s, status: 'SETTLED', settlementStatus: 'SETTLED', settledAt: nowIso }
          : s
      )
    );
  };

  const triggerBatchSettlement = () => {
    const nowIso = new Date().toISOString();
    const batchId = 'BATCH-' + Date.now().toString().slice(-6);
    setSettlements((prev) =>
      prev.map((s) =>
        s.status === 'PENDING'
          ? { ...s, status: 'SETTLED', settlementStatus: 'SETTLED', settledAt: nowIso, settlementBatchId: batchId }
          : s
      )
    );
    addNotification({
      targetRole: 'ADMIN',
      title: 'Batch Payout Processed 🏦',
      message: `All pending retailer settlements disbursed via bank transfer batch #${batchId}.`,
      type: 'SETTLEMENT',
    });
  };

  const resetDemoData = () => {
    localStorage.clear();
    setStores(SEED_STORES);
    setProducts(generateSeedProducts(SEED_STORES));
    setCustomers(SEED_CUSTOMERS);
    setDeliveryPartners(SEED_DELIVERY_PARTNERS);
    setOrders(SEED_ORDERS);
    setSettlements(SEED_SETTLEMENTS);
    setSettings(INITIAL_PLATFORM_SETTINGS);
    setNotifications(SEED_NOTIFICATIONS);
    setCurrentRole('CUSTOMER');
    setCart([]);
    setCartStoreId(null);
  };

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        activeCustomer,
        activeStore,
        setActiveStoreId,
        activeDeliveryPartner,
        setActivePartnerId,
        loginWithOtp,
        logout,
        categories,
        stores,
        products,
        customers,
        deliveryPartners,
        orders,
        settlements,
        settings,
        notifications,
        selectedAddress,
        setSelectedAddress,
        addCustomerAddress,
        cart,
        cartStoreId,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSummary,
        placeOrder,
        cancelOrder,
        reorder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleStoreStatus,
        updateStoreProfile,
        updateStore: updateStoreProfile,
        registerRetailer,
        togglePartnerOnline,
        toggleDeliveryPartnerStatus,
        acceptDeliveryJob,
        acceptDeliveryOrder,
        advanceDeliveryStatus,
        verifyAndDeliverOrder,
        registerDeliveryPartner,
        approveStore,
        rejectStore,
        toggleStoreSuspension,
        approveDeliveryPartner,
        togglePartnerSuspension,
        updatePlatformSettings,
        triggerSettlementPayout,
        triggerBatchSettlement,
        markNotificationRead,
        clearAllNotifications,
        unreadNotificationsCount,
        activeRoleNotifications,
        resetDemoData,
        simulateNextOrderStep,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export interface Service {
  service: string;
  name: string;
  type: 'Default' | 'Package' | 'Custom Comments' | 'Mentions' | 'Mentions with Hashtags' | 'Mentions Custom List' | 'Mentions User Followers' | 'Comment Likes' | 'Poll' | 'Subscriptions' | 'SEO' | string;
  category: string;
  rate: string;
  min: string;
  max: string;
  dripfeed: boolean;
  refill: boolean;
  cancel: boolean;
}

export interface Balance {
  balance: string;
  currency: string;
}

export interface OrderSuccess {
  order: number;
}

export interface ApiError {
  error: string;
}

export type OrderResponse = OrderSuccess | ApiError;

export interface Status {
  charge?: string;
  start_count?: string;
  status: 'Pending' | 'In progress' | 'Processing' | 'Partial' | 'Completed' | 'Canceled';
  remains?: string;
  currency?: string;
}

export type StatusResponse = Status | ApiError;

export interface MultiStatusResponse {
  [orderId: string]: StatusResponse;
}

export type OrderPayload = {
    service: string;
    link?: string;
    quantity?: number;
    [key: string]: any; 
};

export interface OrderRecord {
    id: number;
    serviceId: string;
    serviceName: string;
    link?: string;
    quantity?: number;
    date: string;
    status: 'Pending' | 'In progress' | 'Processing' | 'Partial' | 'Completed' | 'Canceled' | 'Unknown';
}

// Define the shape of our context
export interface AppContextType {
    apiKey: string | null;
    apiUrl: string | null;
    services: Service[];
    orders: OrderRecord[];
    isLoadingServices: boolean;
    error: string | null;
    setConnection: (key: string, url: string) => void;
    clearConnection: () => void;
    addOrder: (order: OrderRecord) => void;
    updateOrders: (updatedOrders: OrderRecord[]) => void;
    setError: (message: string | null) => void;
}

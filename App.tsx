import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import ApiKeyInput from './components/ApiKeyInput';
import Dashboard from './components/Dashboard';
import { LoadingSpinner } from './components/LoadingSpinner';
import ErrorNotification from './components/ErrorNotification';
import { storageService } from './services/storageService';
import { smmproApiService } from './services/smmproApiService';
import type { Service, OrderRecord, AppContextType } from './types';


// Create the context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Create a custom hook for easy access to the context
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};


const App: React.FC = () => {
    const [apiKey, setApiKeyState] = useState<string | null>(null);
    const [apiUrl, setApiUrlState] = useState<string | null>(null);
    const [services, setServices] = useState<Service[]>([]);
    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [isInitializing, setIsInitializing] = useState(true);
    const [isLoadingServices, setIsLoadingServices] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Load initial state from local storage
    useEffect(() => {
        const storedKey = storageService.getItem<string>('smmpro_api_key');
        const storedUrl = storageService.getItem<string>('smmpro_api_url');
        if (storedKey && storedUrl) {
            setApiKeyState(storedKey);
            setApiUrlState(storedUrl);
        }
        const storedOrders = storageService.getItem<OrderRecord[]>('smmpro_orders');
        if (storedOrders) {
            setOrders(storedOrders);
        }
        setIsInitializing(false);
    }, []);

    // Fetch services when API key or URL is set
    useEffect(() => {
        if (!apiKey || !apiUrl) {
            setServices([]); // Clear services if no API key
            return;
        }

        const fetchServices = async () => {
            setIsLoadingServices(true);
            setError(null);
            
            // Try to load from cache first (cache is specific to an API URL)
            const cacheKey = `smmpro_services_${apiUrl}`;
            const cachedServices = storageService.getItem<Service[]>(cacheKey);
            if (cachedServices) {
                setServices(cachedServices);
                setIsLoadingServices(false);
                return;
            }

            try {
                const fetchedServices = await smmproApiService.getServices(apiUrl, apiKey);
                setServices(fetchedServices);
                storageService.setItem(cacheKey, fetchedServices);
            } catch (err: unknown) {
                console.error("Failed to fetch services:", err);
                if (err instanceof Error) {
                    setError(err.message);
                    if (err.message.toLowerCase().includes('invalid api key')) {
                        clearConnection();
                    }
                } else {
                     setError("An unknown error occurred while fetching services.");
                }
            } finally {
                setIsLoadingServices(false);
            }
        };

        fetchServices();
    }, [apiKey, apiUrl]);
    
    const setConnection = useCallback((key: string, url: string) => {
        setError(null);
        storageService.setItem('smmpro_api_key', key);
        storageService.setItem('smmpro_api_url', url);
        setApiKeyState(key);
        setApiUrlState(url);
    }, []);

    const clearConnection = useCallback(() => {
        const oldUrl = storageService.getItem<string>('smmpro_api_url');
        if(oldUrl) {
            storageService.removeItem(`smmpro_services_${oldUrl}`);
        }
        storageService.removeItem('smmpro_api_key');
        storageService.removeItem('smmpro_api_url');
        setApiKeyState(null);
        setApiUrlState(null);
        setServices([]);
    }, []);

    const addOrder = useCallback((order: OrderRecord) => {
        setOrders(prevOrders => {
            const newOrders = [order, ...prevOrders];
            storageService.setItem('smmpro_orders', newOrders);
            return newOrders;
        });
    }, []);

    const updateOrders = useCallback((updatedOrders: OrderRecord[]) => {
        setOrders(prevOrders => {
            const updatedMap = new Map(updatedOrders.map(o => [o.id, o]));
            const newOrders = prevOrders.map(o => updatedMap.get(o.id) || o);
            storageService.setItem('smmpro_orders', newOrders);
            return newOrders;
        });
    }, []);


    const contextValue: AppContextType = {
        apiKey,
        apiUrl,
        services,
        orders,
        isLoadingServices,
        error,
        setConnection,
        clearConnection,
        addOrder,
        updateOrders,
        setError,
    };

    if (isInitializing) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <AppContext.Provider value={contextValue}>
            <div className="min-h-screen bg-gray-900 text-gray-100">
                <ErrorNotification />
                {apiKey && apiUrl ? <Dashboard /> : <ApiKeyInput />}
            </div>
        </AppContext.Provider>
    );
};

export default App;

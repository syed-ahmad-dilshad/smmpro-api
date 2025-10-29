import React, { useState, useEffect, useCallback } from 'react';
import { smmproApiService } from '../services/smmproApiService';
import type { Balance } from '../types';
import ServicesList from './ServicesList';
import NewOrderForm from './NewOrderForm';
import OrderStatusChecker from './OrderStatusChecker';
import { LoadingSpinner } from './LoadingSpinner';
import { BalanceIcon, ServicesIcon, NewOrderIcon, StatusIcon, LogoutIcon, OrdersIcon } from './Icons';
import { useAppContext } from '../App';
import OrdersList from './OrdersList';

type Tab = 'dashboard' | 'services' | 'new-order' | 'orders' | 'status';

const Dashboard: React.FC = () => {
    const { apiKey, apiUrl, clearConnection, orders } = useAppContext();
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [balance, setBalance] = useState<Balance | null>(null);
    const [isLoadingBalance, setIsLoadingBalance] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchBalance = useCallback(async () => {
        if (!apiKey || !apiUrl) return;
        setIsLoadingBalance(true);
        setError(null);
        try {
            const balanceData = await smmproApiService.getBalance(apiUrl, apiKey);
            setBalance(balanceData);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch balance.');
            if(err.message.includes('Invalid API key')) {
                clearConnection();
            }
        } finally {
            setIsLoadingBalance(false);
        }
    }, [apiKey, apiUrl, clearConnection]);

    useEffect(() => {
        fetchBalance();
    }, [fetchBalance]);

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <div>
                         <h2 className="text-3xl font-bold mb-6">Dashboard</h2>
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                                <h3 className="text-gray-400 text-sm font-medium">Total Orders</h3>
                                <p className="text-3xl font-semibold mt-2">{orders.length}</p>
                            </div>
                         </div>
                    </div>
                );
            case 'services':
                return <ServicesList />;
            case 'new-order':
                return <NewOrderForm />;
            case 'orders':
                return <OrdersList />;
            case 'status':
                return <OrderStatusChecker />;
            default:
                return null;
        }
    };
    
    const NavLink: React.FC<{tab: Tab, icon: React.ReactNode, label: string}> = ({tab, icon, label}) => (
         <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
        >
            {icon}
            <span className="ml-3">{label}</span>
        </button>
    );

    return (
        <div className="flex min-h-screen">
            <aside className="w-64 bg-gray-800 p-4 flex flex-col">
                <div className="mb-8 text-center">
                     <h1 className="text-2xl font-bold text-white">SMMPro</h1>
                </div>
                <nav className="flex-grow space-y-2">
                    <NavLink tab="dashboard" icon={<BalanceIcon />} label="Dashboard" />
                    <NavLink tab="services" icon={<ServicesIcon />} label="Services" />
                    <NavLink tab="new-order" icon={<NewOrderIcon />} label="New Order" />
                    <NavLink tab="orders" icon={<OrdersIcon />} label="My Orders" />
                    <NavLink tab="status" icon={<StatusIcon />} label="Order Status" />
                </nav>
                 <button
                    onClick={clearConnection}
                    className="flex items-center w-full px-4 py-3 mt-4 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 transition-colors duration-200"
                >
                    <LogoutIcon />
                    <span className="ml-3">Change Connection</span>
                </button>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                <header className="flex justify-between items-center mb-8">
                    <div className="text-sm text-gray-500">
                        Connected to: <span className="font-mono text-gray-400">{apiUrl}</span>
                    </div>
                    <div className="p-4 rounded-lg bg-gray-800 border border-gray-700 shadow-md">
                        {isLoadingBalance ? <LoadingSpinner /> : error ? <span className="text-red-400">{error}</span> :
                            balance && (
                                <div className="flex items-center space-x-2">
                                    <BalanceIcon />
                                    <span className="text-lg font-semibold">{balance.balance} {balance.currency}</span>
                                </div>
                            )
                        }
                    </div>
                </header>
                {renderContent()}
            </main>
        </div>
    );
};

export default Dashboard;

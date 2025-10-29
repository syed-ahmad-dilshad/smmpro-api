import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../App';
import { smmproApiService, isApiError } from '../services/smmproApiService';
import { LoadingSpinner } from './LoadingSpinner';
import type { OrderRecord } from '../types';

const OrdersList: React.FC = () => {
    const { apiKey, apiUrl, orders, updateOrders } = useAppContext();
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    const getStatusColor = (status: OrderRecord['status']) => {
        switch (status) {
            case 'Completed': return 'bg-green-500/20 text-green-300';
            case 'In progress': return 'bg-blue-500/20 text-blue-300';
            case 'Processing': return 'bg-cyan-500/20 text-cyan-300';
            case 'Pending': return 'bg-yellow-500/20 text-yellow-300';
            case 'Partial': return 'bg-purple-500/20 text-purple-300';
            case 'Canceled': return 'bg-red-500/20 text-red-300';
            default: return 'bg-gray-500/20 text-gray-300';
        }
    };

    const refreshStatuses = useCallback(async () => {
        if (!apiKey || !apiUrl || isRefreshing) return;

        const ordersToUpdate = orders.filter(o => !['Completed', 'Canceled', 'Partial'].includes(o.status));
        if (ordersToUpdate.length === 0) return;

        setIsRefreshing(true);
        try {
            const ids = ordersToUpdate.map(o => o.id);
            const statuses = await smmproApiService.getMultiStatus(apiUrl, apiKey, ids);
            
            const updatedOrders = ordersToUpdate.map(order => {
                const newStatus = statuses[order.id];
                if (newStatus && !isApiError(newStatus)) {
                    return { ...order, status: newStatus.status };
                }
                return order;
            });
            
            updateOrders(updatedOrders);

        } catch (error) {
            console.error("Failed to refresh order statuses", error);
        } finally {
            setIsRefreshing(false);
        }
    }, [apiKey, apiUrl, orders, isRefreshing, updateOrders]);
    
    // Auto-refresh statuses every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            refreshStatuses();
        }, 30000); // 30 seconds
        
        return () => clearInterval(interval);
    }, [refreshStatuses]);


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">My Orders</h2>
                <button 
                    onClick={refreshStatuses} 
                    disabled={isRefreshing}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
                >
                    {isRefreshing ? <LoadingSpinner size={20} /> : null}
                    {isRefreshing ? 'Refreshing...' : 'Refresh Statuses'}
                </button>
            </div>
             <div className="overflow-x-auto bg-gray-800 rounded-lg border border-gray-700">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Order ID</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Service</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Link</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Quantity</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">{order.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(order.date).toLocaleString()}</td>
                                <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">{order.serviceName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-400 max-w-xs truncate">
                                    <a href={order.link} target="_blank" rel="noopener noreferrer">{order.link}</a>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{order.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {orders.length === 0 && <p className="text-center text-gray-500 py-8">You haven't placed any orders yet.</p>}
        </div>
    );
};

export default OrdersList;

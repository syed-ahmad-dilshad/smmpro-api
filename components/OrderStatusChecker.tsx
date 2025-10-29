import React, { useState } from 'react';
import { smmproApiService, isApiError } from '../services/smmproApiService';
import type { MultiStatusResponse } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { useAppContext } from '../App';

const OrderStatusChecker: React.FC = () => {
    const { apiKey, apiUrl } = useAppContext();
    const [orderIds, setOrderIds] = useState('');
    const [statuses, setStatuses] = useState<MultiStatusResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCheckStatus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!apiKey || !apiUrl) {
            setError('API connection details are not set.');
            return;
        }

        const ids = orderIds.split(/[, \n]+/).map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (ids.length === 0) {
            setError('Please enter valid, comma-separated order IDs.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setStatuses(null);

        try {
            let result: MultiStatusResponse;
            if (ids.length === 1) {
                const singleStatus = await smmproApiService.getStatus(apiUrl, apiKey, ids[0]);
                result = { [ids[0]]: singleStatus };
            } else {
                result = await smmproApiService.getMultiStatus(apiUrl, apiKey, ids);
            }
            setStatuses(result);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch order statuses.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold">Check Order Status</h2>
            <form onSubmit={handleCheckStatus} className="p-8 bg-gray-800 rounded-lg border border-gray-700 space-y-4 max-w-2xl mx-auto">
                <div>
                    <label htmlFor="order-ids" className="block text-sm font-medium text-gray-300 mb-2">Order IDs</label>
                    <textarea
                        id="order-ids"
                        rows={3}
                        value={orderIds}
                        onChange={(e) => setOrderIds(e.target.value)}
                        placeholder="e.g., 123, 456, 789"
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                     <p className="text-xs text-gray-500 mt-1">Enter one or more IDs separated by commas, spaces, or new lines.</p>
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button type="submit" disabled={isLoading} className="w-full px-4 py-3 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200">
                    {isLoading ? <LoadingSpinner /> : 'Check Status'}
                </button>
            </form>

            {statuses && (
                <div className="mt-8 bg-gray-800 rounded-lg border border-gray-700 p-6 space-y-4">
                    <h3 className="text-xl font-bold">Status Results</h3>
                    {Object.keys(statuses).map((orderId) => {
                        const status = statuses[orderId];
                        return (
                            <div key={orderId} className="p-4 bg-gray-700/50 rounded-md border border-gray-600">
                                <h4 className="font-semibold text-lg text-white">Order ID: {orderId}</h4>
                                {isApiError(status) ? (
                                    <p className="text-red-400">{status.error}</p>
                                ) : (
                                    <ul className="mt-2 space-y-1 text-sm text-gray-300">
                                        <li><strong>Status:</strong> <span className="font-mono px-2 py-1 bg-gray-600 rounded-md">{status.status}</span></li>
                                        <li><strong>Charge:</strong> {status.charge} {status.currency}</li>
                                        <li><strong>Start Count:</strong> {status.start_count}</li>
                                        <li><strong>Remains:</strong> {status.remains}</li>
                                    </ul>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default OrderStatusChecker;

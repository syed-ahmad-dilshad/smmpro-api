import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from './Icons';
import { useAppContext } from '../App';
import { smmproApiService } from '../services/smmproApiService';
import { LoadingSpinner } from './LoadingSpinner';

const ApiKeyInput: React.FC = () => {
    const { setConnection } = useAppContext();
    const [key, setKey] = useState('');
    const [url, setUrl] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const handleVerifyAndConnect = async (e: React.FormEvent) => {
        e.preventDefault();
        if (key.trim() === '' || url.trim() === '') {
            setTestResult({ type: 'error', message: 'API Key and API URL cannot be empty.'});
            return;
        }
        try {
            new URL(url);
        } catch (_) {
            setTestResult({ type: 'error', message: 'Please enter a valid API URL (e.g., https://domain.com/api-v2).'});
            return;
        }
        
        setIsTesting(true);
        setTestResult(null);

        try {
            await smmproApiService.getBalance(url, key);
            setTestResult({ type: 'success', message: 'Connection successful! Redirecting...' });
            
            // On success, wait a moment then set connection, which triggers dashboard view
            setTimeout(() => {
                setConnection(key, url);
            }, 1000);

        } catch (err: any) {
            setTestResult({ type: 'error', message: err.message || 'An unknown error occurred.'});
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-8 bg-gray-800 rounded-lg shadow-lg">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white">SMMPro Dashboard</h1>
                    <p className="mt-2 text-gray-400">Enter your API details to continue</p>
                </div>
                <form onSubmit={handleVerifyAndConnect} className="space-y-6">
                     <div>
                        <label htmlFor="api-url" className="sr-only">API URL</label>
                        <input
                            id="api-url"
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="w-full px-4 py-3 text-white bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400"
                            placeholder="API URL (e.g., https://domain.com/api-v2)"
                            autoComplete="off"
                            disabled={isTesting}
                        />
                    </div>
                    <div className="relative">
                        <label htmlFor="api-key" className="sr-only">API Key</label>
                        <input
                            id="api-key"
                            type={showKey ? 'text' : 'password'}
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            className="w-full px-4 py-3 text-white bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400"
                            placeholder="Your API Key"
                            autoComplete="off"
                            disabled={isTesting}
                        />
                        <button
                            type="button"
                            onClick={() => setShowKey(!showKey)}
                            className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 hover:text-white"
                             disabled={isTesting}
                        >
                            {showKey ? <EyeSlashIcon /> : <EyeIcon />}
                        </button>
                    </div>
                    
                    {testResult && (
                        <div className={`p-3 rounded-md text-sm text-center ${testResult.type === 'success' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                            {testResult.message}
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center items-center px-4 py-3 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed"
                            disabled={isTesting}
                        >
                            {isTesting ? <LoadingSpinner/> : 'Verify & Connect'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ApiKeyInput;

import React from 'react';
import { useAppContext } from '../App';
import { CloseIcon } from './Icons';

const ErrorNotification: React.FC = () => {
    const { error, setError } = useAppContext();

    if (!error) {
        return null;
    }

    return (
        <div 
            className="fixed top-5 right-5 bg-red-600 text-white p-4 rounded-lg shadow-lg max-w-sm z-50 animate-fade-in-down"
            role="alert"
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="font-bold">An Error Occurred</p>
                    <p className="text-sm mt-1">{error}</p>
                </div>
                <button 
                    onClick={() => setError(null)} 
                    className="ml-4 p-1 rounded-full text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Dismiss"
                >
                    <CloseIcon size={20} />
                </button>
            </div>
        </div>
    );
};

export default ErrorNotification;

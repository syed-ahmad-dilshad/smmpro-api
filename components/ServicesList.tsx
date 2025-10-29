
import React, { useState, useMemo } from 'react';
import type { Service } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { useAppContext } from '../App';

const ServicesList: React.FC = () => {
    const { services, isLoadingServices } = useAppContext();
    const [error, setError] = useState<string | null>(null); // Kept for potential future use
    const [filter, setFilter] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = useMemo(() => {
        const uniqueCategories = new Set(services.map(s => s.category));
        return ['All', ...Array.from(uniqueCategories)];
    }, [services]);

    const filteredServices = useMemo(() => {
        return services.filter(service => {
            const matchesCategory = selectedCategory === 'All' || service.category === selectedCategory;
            const matchesFilter = filter === '' ||
                service.name.toLowerCase().includes(filter.toLowerCase()) ||
                service.category.toLowerCase().includes(filter.toLowerCase()) ||
                service.service.toString().includes(filter);
            return matchesCategory && matchesFilter;
        });
    }, [services, filter, selectedCategory]);

    if (isLoadingServices) {
        return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>;
    }

    if (error) {
        return <div className="text-red-400 bg-red-900/20 p-4 rounded-lg">{error}</div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold">Services</h2>
            <div className="flex flex-col md:flex-row gap-4">
                <input
                    type="text"
                    placeholder="Search by name or ID..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="w-full md:w-1/2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                     className="w-full md:w-1/2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                    ))}
                </select>
            </div>
            <div className="overflow-x-auto bg-gray-800 rounded-lg border border-gray-700">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">ID</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Rate per 1000</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Min/Max</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {filteredServices.map(service => (
                            <tr key={service.service} className="hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">{service.service}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{service.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{service.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{service.rate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{service.min} / {service.max}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {filteredServices.length === 0 && !isLoadingServices && <p className="text-center text-gray-500 py-8">No services match your search.</p>}
        </div>
    );
};

export default ServicesList;

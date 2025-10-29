import React, { useState, useMemo } from 'react';
import { smmproApiService, isApiError } from '../services/smmproApiService';
import type { Service, OrderPayload, OrderRecord } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { useAppContext } from '../App';

const NewOrderForm: React.FC = () => {
    const { apiKey, apiUrl, services, isLoadingServices, addOrder } = useAppContext();
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [formData, setFormData] = useState<OrderPayload>({ service: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);


    const servicesByCategory = useMemo(() => {
        return services.reduce((acc, service) => {
            const category = service.category || 'Uncategorized';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(service);
            return acc;
        }, {} as Record<string, Service[]>);
    }, [services]);

    const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const serviceId = e.target.value;
        const service = services.find(s => s.service === serviceId) || null;
        setSelectedService(service);
        setFormData({ service: serviceId });
        setMessage(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedService || !apiKey || !apiUrl) {
            setMessage({ type: 'error', text: 'Please select a service.' });
            return;
        }
        setIsSubmitting(true);
        setMessage(null);
        try {
            const result = await smmproApiService.createOrder(apiUrl, apiKey, formData);
            if (isApiError(result)) {
                throw new Error(result.error);
            }
            const newOrder: OrderRecord = {
                id: result.order,
                serviceId: selectedService.service,
                serviceName: selectedService.name,
                link: formData.link,
                quantity: formData.quantity,
                date: new Date().toISOString(),
                status: 'Pending',
            };
            addOrder(newOrder);

            setMessage({ type: 'success', text: `Order created successfully! Order ID: ${result.order}` });
            setFormData({ service: selectedService.service });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Failed to create order.' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const renderDynamicFields = () => {
        if (!selectedService) return null;
        
        // This is a simplified version. A real implementation would have more complex logic based on service.type
        return (
            <>
                <InputField name="link" label="Link" placeholder="http://example.com/your-link" onChange={handleInputChange} value={formData.link || ''} required />
                {selectedService.type !== 'Package' && 
                    <InputField name="quantity" label="Quantity" type="number" placeholder={`Min: ${selectedService.min}, Max: ${selectedService.max}`} onChange={handleInputChange} value={formData.quantity || ''} required />
                }
                {selectedService.type === 'Custom Comments' &&
                    <TextAreaField name="comments" label="Comments (one per line)" onChange={handleInputChange} value={formData.comments || ''} required />
                }
                 {/* Add more fields based on other service types as needed */}
            </>
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold">New Order</h2>
            <form onSubmit={handleSubmit} className="p-8 bg-gray-800 rounded-lg border border-gray-700 space-y-6 max-w-2xl mx-auto">
                <div>
                    <label htmlFor="service-select" className="block text-sm font-medium text-gray-300 mb-2">Service</label>
                     <select id="service-select" className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" disabled={isLoadingServices} onChange={handleServiceChange} defaultValue="">
                        <option value="" disabled>{isLoadingServices ? 'Loading services...' : 'Select a service'}</option>
                        {Object.keys(servicesByCategory).map((category) => (
                            <optgroup key={category} label={category}>
                                {servicesByCategory[category].map((service) => (
                                    <option key={service.service} value={service.service}>
                                        {service.name}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </div>
                
                {selectedService && (
                    <div className="p-4 bg-gray-700/50 rounded-md border border-gray-600 text-sm">
                        <p><strong>Service Name:</strong> {selectedService.name}</p>
                        <p><strong>Rate per 1000:</strong> {selectedService.rate}</p>
                        <p><strong>Min/Max:</strong> {selectedService.min} / {selectedService.max}</p>
                    </div>
                )}
                
                {renderDynamicFields()}
                
                {message && (
                    <div className={`p-4 rounded-md text-sm ${message.type === 'success' ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
                        {message.text}
                    </div>
                )}

                <button type="submit" disabled={isSubmitting || !selectedService} className="w-full px-4 py-3 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200">
                    {isSubmitting ? <LoadingSpinner /> : 'Submit Order'}
                </button>
            </form>
        </div>
    );
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & {label: string}> = ({label, ...props}) => (
    <div>
        <label htmlFor={props.name} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
        <input {...props} id={props.name} className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
    </div>
);

const TextAreaField: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & {label: string}> = ({label, ...props}) => (
    <div>
        <label htmlFor={props.name} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
        <textarea {...props} id={props.name} rows={4} className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
    </div>
);

export default NewOrderForm;

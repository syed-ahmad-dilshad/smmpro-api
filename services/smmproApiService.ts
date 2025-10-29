import type { Balance, Service, OrderPayload, OrderResponse, StatusResponse, MultiStatusResponse } from '../types';

async function connect<T>(apiUrl: string, data: Record<string, any>): Promise<T> {
    const params = new URLSearchParams();
    for (const key in data) {
        if (data[key] !== undefined && data[key] !== null) {
           params.append(key, data[key]);
        }
    }

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString(),
        });

        if (!response.ok) {
             // Provides more specific feedback for common HTTP errors.
            throw new Error(`Connection failed: ${response.status} ${response.statusText}. Please check the API URL.`);
        }
        
        const textResponse = await response.text();
        try {
            const jsonResponse = JSON.parse(textResponse);
            if (jsonResponse.error) {
                throw new Error(jsonResponse.error);
            }
            return jsonResponse as T;
        } catch (e) {
            if (e instanceof Error && e.message !== textResponse) {
                throw e;
            }
            console.error("Failed to parse JSON response:", textResponse);
            throw new Error("Received an invalid response from the server. Ensure the API URL is correct.");
        }

    } catch (error: any) {
        console.error('API connection error:', error);
        // Better error message for network failures
        if (error instanceof TypeError) { // This often indicates a CORS, network, or SSL issue
            throw new Error('API connection failed. This could be due to: 1) A network issue. 2) A CORS policy on the API server. 3) An invalid SSL certificate on the API server. Please verify the API URL and server configuration.');
        }
        throw new Error(error.message || 'API connection failed. Please check your network and API URL.');
    }
}

export const smmproApiService = {
    getServices: (apiUrl: string, apiKey: string): Promise<Service[]> => {
        return connect<Service[]>(apiUrl, { key: apiKey, action: 'services' });
    },

    getBalance: (apiUrl: string, apiKey: string): Promise<Balance> => {
        return connect<Balance>(apiUrl, { key: apiKey, action: 'balance' });
    },

    createOrder: (apiUrl: string, apiKey: string, orderData: OrderPayload): Promise<OrderResponse> => {
        const postData = {
            key: apiKey,
            action: 'add',
            ...orderData
        };
        return connect<OrderResponse>(apiUrl, postData);
    },

    getStatus: (apiUrl: string, apiKey: string, orderId: number): Promise<StatusResponse> => {
        return connect<StatusResponse>(apiUrl, { key: apiKey, action: 'status', order: orderId });
    },

    getMultiStatus: (apiUrl: string, apiKey: string, orderIds: number[]): Promise<MultiStatusResponse> => {
        return connect<MultiStatusResponse>(apiUrl, { key: apiKey, action: 'status', orders: orderIds.join(',') });
    },
};

export function isApiError<T>(response: T | { error: string }): response is { error: string } {
    return (response as { error: string }).error !== undefined;
}
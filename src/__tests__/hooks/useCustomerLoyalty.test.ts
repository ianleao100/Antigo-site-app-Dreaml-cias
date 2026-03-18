// @ts-nocheck
import { renderHook, act } from '@testing-library/react';
import { useCustomerLoyalty } from '../../hooks/useCustomerLoyalty';
import { customerService } from '../../services/storage/customerService';
import { MOCK_CUSTOMERS } from '../../constants';

// Mock dependencies
jest.mock('../../services/storage/customerService', () => ({
    customerService: {
        loadCustomers: jest.fn(),
        saveCustomers: jest.fn(),
        updateCustomer: jest.fn(),
        deleteCustomer: jest.fn()
    }
}));

describe('useCustomerLoyalty', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Setup mock return
        (customerService.loadCustomers as jest.Mock).mockReturnValue([...MOCK_CUSTOMERS]);
    });

    test('creditPoints adds points to correct customer', () => {
        const { result } = renderHook(() => useCustomerLoyalty());
        const target = MOCK_CUSTOMERS[0];
        const pointsToAdd = 50;

        act(() => {
            result.current.creditPoints(target.whatsapp, pointsToAdd);
        });

        expect(customerService.saveCustomers).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ 
                    whatsapp: target.whatsapp, 
                    points: target.points + pointsToAdd 
                })
            ])
        );
    });

    test('debitPoints subtracts points correctly', () => {
        const { result } = renderHook(() => useCustomerLoyalty());
        const target = MOCK_CUSTOMERS[0]; // Has points
        const pointsToDebit = 10;

        act(() => {
            result.current.debitPoints(target.whatsapp, pointsToDebit);
        });

        expect(customerService.saveCustomers).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ 
                    whatsapp: target.whatsapp, 
                    points: target.points - pointsToDebit 
                })
            ])
        );
    });

    test('debitPoints does not go below zero', () => {
        const { result } = renderHook(() => useCustomerLoyalty());
        const target = MOCK_CUSTOMERS[0];
        const hugeDebit = 999999;

        act(() => {
            result.current.debitPoints(target.whatsapp, hugeDebit);
        });

        expect(customerService.saveCustomers).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ 
                    whatsapp: target.whatsapp, 
                    points: 0 
                })
            ])
        );
    });
});
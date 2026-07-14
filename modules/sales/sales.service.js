// modules/sales/sales.service.js
import { ServerTarget } from '../../core/server.js';

// Target the 'Customer' PHP class
const CustomerDB = new ServerTarget('Customer'); 

export const SalesService = {
  // Simple calls
  getEnquiries: (status_id, page = 1) => {
    return CustomerDB.call('getAllCustomerEnquiries', { status_id, page });
  },

  // Calls where you need to format data BEFORE sending
  saveCustomer: (mainData, contactList, deletedContacts = []) => {
    // You can manipulate data here before it goes to the server
    const formattedParams = {
      main: mainData,
      contacts: contactList,
      deleted_contacts: deletedContacts
    };
    return CustomerDB.call('postCRMCustomerSave', formattedParams);
  },

  // Calls where you need to massage data AFTER receiving it
  getDashboardStats: async (searchDate) => {
    const rawData = await CustomerDB.call('getCRMDashboard', { searchDate });
    if (!rawData) return null; // API wrapper already showed the error toast
    
    // Add custom logic after the call resolves
    rawData.totalCalculated = rawData.open_tickets + rawData.closed_tickets;
    return rawData;
  }
};
# Operations & Admin Guide

Welcome to the Operations Guide! This document explains how administrative staff can manage the store fulfillment cycle.

## Accessing the Dashboard
1. Ensure your account has been granted Staff privileges by a system administrator.
2. Log into the storefront at the standard `/login` route.
3. Click the "My Account" dropdown in the top navigation bar.
4. Select the **Admin Dashboard** option (this link is hidden from standard users).

## Managing Orders
The Admin Dashboard provides a real-time, global view of all customer orders.
- **Viewing Details**: Each card contains the customer's contact details, shipping address, and purchased line items.
- **Updating Status**: You can update an order's status using the dropdown selector. Valid states include:
  - `PENDING`: The order has been placed but payment is not confirmed.
  - `PAID`: Payment successful; ready for fulfillment.
  - `PROCESSING`: The warehouse team is currently packing the items.
  - `SHIPPED`: The order has left the warehouse.
  - `DELIVERED`: Final end-state.
  - `CANCELLED`: Order was aborted.

All status updates will immediately synchronize with the backend and visually update on the customer's Order History page.

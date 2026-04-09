# Implementation Plan: UX Performance Improvements

## Overview

This plan implements high-impact UX improvements focused on three priority areas: OCR flow with loading states and feedback, streamlined expense input with autofocus and keyboard navigation, and dashboard auto-refresh with rendering optimizations. The implementation is kept simple and actionable, avoiding over-engineering while delivering meaningful improvements to speed, clarity, and user trust.

## Tasks

- [-] 1. Implement OCR loading states and feedback
  - [ ] 1.1 Create LoadingOverlay component
    - Create src/components/LoadingOverlay.tsx with visible, message, and progress props
    - Display semi-transparent overlay with ActivityIndicator
    - Show optional progress bar for OCR operations
    - Prevent user interaction during loading
    - _Requirements: 1.1, 1.2_
  
  - [ ] 1.2 Add loading states to OCR flow in AddExpenseScreen
    - Import and integrate LoadingOverlay component
    - Set loading state when receipt upload starts
    - Update progress during OCR processing (0% → 30% → 100%)
    - Clear loading state on success or error
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [ ] 1.3 Enhance OcrReviewCard to display parsed data clearly
    - Display all parsed fields (amount, merchant, date) in readable format
    - Add visual distinction for high vs low confidence fields
    - Highlight fields with validation errors
    - Ensure review section is separate from loading state
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ] 1.4 Add confirmation and editing flow to OCR review
    - Add "Confirm" button to accept parsed data
    - Make all parsed fields editable inline
    - Update field values immediately on edit
    - Save transaction on confirmation
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [ ] 1.5 Add success and error feedback messages
    - Display success message for 2+ seconds after save
    - Show clear error messages for OCR failures
    - Display "No internet connection" for network errors
    - Provide "Could not read receipt" fallback with manual entry option
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 2. Implement error handling with retry logic
  - [ ] 2.1 Create error mapping utility
    - Create src/utils/errorHandling.ts with handleApiError function
    - Map network errors to user-friendly messages
    - Map HTTP status codes (400, 401, 500) to appropriate errors
    - Determine if errors are retryable
    - Log errors for debugging
    - _Requirements: 4.2, 4.3_
  
  - [ ] 2.2 Add error state management to TransactionsContext
    - Add ErrorState interface to context
    - Set error state on API failures
    - Clear error state on successful operations
    - Provide retry mechanism for retryable errors
    - _Requirements: 4.2, 4.3, 4.4_

- [ ] 3. Implement dashboard auto-refresh
  - [ ] 3.1 Add auto-refresh to TransactionsContext.addTransaction
    - Implement optimistic UI update when adding transaction
    - Call reload() after successful transaction save
    - Fetch fresh data from backend
    - Update all transactions in state
    - _Requirements: 8.1, 8.2_
  
  - [ ] 3.2 Add rollback logic for failed refresh
    - Catch errors during dashboard refresh
    - Rollback optimistic update if refresh fails
    - Display error message: "Could not refresh dashboard. Your transaction was saved."
    - Keep transaction visible with confirmation indicator
    - _Requirements: 8.1, 8.2_
  
  - [ ] 3.3 Update DashboardScreen to reflect fresh data
    - Ensure summary calculations update after refresh
    - Display new transaction in recent transactions list
    - Show refreshing indicator during reload
    - _Requirements: 8.3, 8.4_

- [ ] 4. Optimize dashboard rendering performance
  - [ ] 4.1 Add memoization to dashboard calculations
    - Use useMemo for summary calculations (income, expense, balance)
    - Use useMemo for categoryTotals calculation
    - Ensure memoization only recalculates when transactions change
    - _Requirements: 9.3, 9.4_
  
  - [ ] 4.2 Optimize transaction list rendering
    - Wrap TransactionRow with React.memo
    - Use useCallback for renderItem and keyExtractor
    - Configure FlatList with windowSize=5, maxToRenderPerBatch=10
    - Enable removeClippedSubviews for off-screen cleanup
    - _Requirements: 9.2, 9.4_

- [ ] 5. Implement autofocus and keyboard navigation
  - [ ] 5.1 Add autofocus to amount field in AddExpenseScreen
    - Create ref for amount input field
    - Focus amount field on screen mount with 300ms delay
    - Display numeric keyboard when focused
    - Ensure consistent behavior across navigation paths
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ] 5.2 Implement sequential field navigation
    - Create refs for all input fields (amount, merchant, date, note)
    - Add onSubmitEditing handlers to focus next field
    - Set returnKeyType to "next" for all fields except last
    - Set returnKeyType to "done" for last field
    - Submit form when Enter pressed on last field
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 6. Implement category auto-fill from merchant history
  - [ ] 6.1 Add merchant history tracking to TransactionsContext
    - Build map of merchant names to categories from transactions
    - Track most frequently used category per merchant
    - Update map when new transactions are added
    - _Requirements: 7.1, 7.2_
  
  - [ ] 6.2 Add auto-fill logic to AddExpenseScreen
    - Watch merchant field for changes
    - Look up merchant in history when value changes
    - Auto-fill category field with most frequent category
    - Allow manual override without reverting
    - Leave category empty for unknown merchants
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 7. Final checkpoint - Test all improvements
  - Test OCR flow end-to-end with loading states and feedback
  - Test dashboard auto-refresh after adding transactions
  - Test autofocus and keyboard navigation through form
  - Test category auto-fill with known and unknown merchants
  - Test error handling and retry logic
  - Verify rendering performance improvements
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All tasks focus on high-impact UX improvements without over-engineering
- Implementation uses existing dependencies (React Native, Expo, React Navigation)
- Each task references specific requirements for traceability
- Testing is integrated throughout to catch issues early
- Checkpoint ensures all improvements work together smoothly

# Design Document: UX and Performance Improvements

## Overview

This design addresses critical user experience and performance bottlenecks in the FinanceOS mobile app. The improvements focus on five key areas: OCR flow enhancements with loading states and clear feedback, dashboard auto-refresh after transactions, optimized rendering performance, streamlined input workflows with autofocus and reduced taps, and robust error handling for API failures. The goal is to create a fast, smooth, and user-friendly experience that minimizes friction in common workflows like adding expenses and viewing financial data.

## Architecture

The improvements span multiple layers of the application architecture, from UI components to state management and API integration. The design maintains the existing React Native + Expo architecture while introducing performance optimizations and UX enhancements.

```mermaid
graph TD
    A[User Interface Layer] --> B[State Management Layer]
    B --> C[API Service Layer]
    C --> D[Backend Services]
    
    A1[OCR Flow Components] --> A
    A2[Dashboard Components] --> A
    A3[Input Components] --> A
    
    B1[TransactionsContext] --> B
    B2[Loading States] --> B
    B3[Error States] --> B
    
    C1[OCR Service] --> C
    C2[Finance API] --> C
    C3[Error Interceptors] --> C

```

## Main Algorithm/Workflow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant State
    participant API
    participant Backend
    
    Note over User,Backend: OCR Flow with Loading States
    User->>UI: Upload receipt image
    UI->>State: Set scanning=true
    UI->>User: Show loading indicator
    State->>API: extractReceiptTransaction(imageUri)
    API->>Backend: POST /ocr/parse
    Backend-->>API: OCR result
    API-->>State: Parsed receipt data
    State->>UI: Set scanning=false, show confirmation
    UI->>User: Display parsed data with confidence
    User->>UI: Confirm or edit data
    UI->>State: Save transaction
    State->>API: confirmReceipt() or createTransaction()
    API->>Backend: POST /ocr/confirm or /transactions
    Backend-->>API: Success response
    API-->>State: Update transactions
    State->>UI: Auto-refresh dashboard
    UI->>User: Show success message
    
    Note over User,Backend: Dashboard Auto-Refresh
    User->>UI: Add new transaction
    UI->>State: addTransaction()
    State->>API: createTransaction()
    API-->>State: New transaction
    State->>State: Optimistic update
    State->>API: reload() - fetch all transactions
    API-->>State: Fresh transaction list
    State->>UI: Re-render dashboard
    
    Note over User,Backend: Error Handling Flow
    User->>UI: Perform action
    UI->>API: API request
    API->>Backend: HTTP request
    Backend--xAPI: Network error / 500
    API->>State: Catch error, set error state
    State->>UI: Display error message
    UI->>User: Show retry option

```

## Components and Interfaces

### Component 1: LoadingOverlay

**Purpose**: Provide consistent loading feedback across the app during async operations

**Interface**:
```typescript
interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  progress?: number; // 0-100 for progress bar
}

export function LoadingOverlay({ visible, message, progress }: LoadingOverlayProps): JSX.Element;
```

**Responsibilities**:
- Display semi-transparent overlay with loading indicator
- Show optional progress bar for long operations (OCR processing)
- Display contextual message (e.g., "Scanning receipt...", "Saving transaction...")
- Prevent user interaction during loading

### Component 2: ErrorBoundary

**Purpose**: Catch and handle React component errors gracefully

**Interface**:
```typescript
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: (error: Error, retry: () => void) => JSX.Element;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState>;
```

**Responsibilities**:
- Catch rendering errors in child components
- Display fallback UI with error details
- Provide retry mechanism
- Log errors for debugging

### Component 3: OptimizedTextField

**Purpose**: Enhanced TextField with autofocus, validation, and performance optimizations

**Interface**:
```typescript
interface OptimizedTextFieldProps extends TextInputProps {
  label: string;
  autoFocusOrder?: number; // For sequential autofocus
  validation?: (value: string) => string | null; // Returns error message
  debounceMs?: number; // For expensive onChange handlers
}

export function OptimizedTextField(props: OptimizedTextFieldProps): JSX.Element;
```

**Responsibilities**:
- Auto-focus first input on screen mount
- Support sequential focus navigation
- Debounce onChange for expensive operations (API calls)
- Display inline validation errors
- Optimize re-renders with React.memo

### Component 4: ConfirmationDialog

**Purpose**: Smooth confirmation UI for OCR results and critical actions

**Interface**:
```typescript
interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  data?: Record<string, any>; // Structured data to display
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export function ConfirmationDialog(props: ConfirmationDialogProps): JSX.Element;
```

**Responsibilities**:
- Display modal with parsed OCR data
- Show confidence scores and warnings
- Provide clear confirm/cancel actions
- Animate in/out smoothly
- Support keyboard shortcuts (Enter/Escape)


### Component 5: OptimizedDashboard

**Purpose**: Performance-optimized dashboard with memoization and lazy loading

**Interface**:
```typescript
interface OptimizedDashboardProps {
  autoRefresh?: boolean; // Enable auto-refresh after transaction changes
  refreshInterval?: number; // Polling interval in ms (default: disabled)
}

export function OptimizedDashboard(props: OptimizedDashboardProps): JSX.Element;
```

**Responsibilities**:
- Memoize expensive calculations (summary, categoryTotals)
- Use React.memo for child components
- Implement virtualized lists for large transaction sets
- Auto-refresh when transactions context updates
- Debounce rapid refresh requests

### Component 6: QuickAddExpense

**Purpose**: Streamlined expense input with minimal taps

**Interface**:
```typescript
interface QuickAddExpenseProps {
  onSuccess?: () => void;
  defaultCategory?: TransactionCategory;
  prefilledAmount?: number;
}

export function QuickAddExpense(props: QuickAddExpenseProps): JSX.Element;
```

**Responsibilities**:
- Auto-focus amount field on mount
- Smart defaults (today's date, last category)
- One-tap category selection
- Submit on Enter key
- Optimistic UI updates

## Data Models

### Model 1: LoadingState

```typescript
interface LoadingState {
  isLoading: boolean;
  operation: 'scanning' | 'saving' | 'loading' | 'refreshing' | null;
  progress?: number; // 0-100
  message?: string;
  startTime?: number; // For timeout detection
}
```

**Validation Rules**:
- isLoading must be boolean
- operation must be null when isLoading is false
- progress must be between 0 and 100 if provided
- startTime should be set when isLoading becomes true

### Model 2: ErrorState

```typescript
interface ErrorState {
  hasError: boolean;
  error: AppError | null;
  context?: string; // Where the error occurred
  timestamp: number;
  retryable: boolean;
}

interface AppError {
  code: string; // 'NETWORK_ERROR', 'OCR_FAILED', 'VALIDATION_ERROR', etc.
  message: string; // User-friendly message
  details?: any; // Technical details for debugging
  statusCode?: number; // HTTP status code if applicable
}
```

**Validation Rules**:
- hasError must be boolean
- error must be null when hasError is false
- error.code must be from predefined error codes
- error.message must be non-empty string
- retryable determines if retry button is shown


### Model 3: OcrFlowState

```typescript
interface OcrFlowState {
  stage: 'idle' | 'uploading' | 'scanning' | 'reviewing' | 'confirming' | 'complete';
  imageUri: string | null;
  parsedData: ParsedReceipt | null;
  loading: LoadingState;
  error: ErrorState;
  confirmationToken?: string;
}
```

**Validation Rules**:
- stage must progress sequentially (idle → uploading → scanning → reviewing → confirming → complete)
- imageUri must be set before scanning stage
- parsedData must be set before reviewing stage
- loading.isLoading should be true during uploading, scanning, confirming stages
- error.hasError should reset stage to previous valid state

### Model 4: PerformanceMetrics

```typescript
interface PerformanceMetrics {
  renderTime: number; // Component render duration in ms
  apiLatency: number; // API request duration in ms
  ocrProcessingTime: number; // OCR processing duration in ms
  dashboardRefreshTime: number; // Dashboard data refresh duration in ms
  interactionDelay: number; // Time from user action to UI response in ms
}
```

**Validation Rules**:
- All time values must be non-negative numbers
- renderTime should be < 16ms for 60fps
- interactionDelay should be < 100ms for perceived instant response
- Track metrics in development mode only

## Algorithmic Pseudocode

### Main Processing Algorithm: OCR Flow with Loading States

```typescript
async function handleReceiptUpload(imageUri: string): Promise<void> {
  // Preconditions:
  // - imageUri is valid and accessible
  // - User has granted media library permissions
  // - Network connection is available
  
  // Initialize loading state
  setLoadingState({
    isLoading: true,
    operation: 'scanning',
    progress: 0,
    message: 'Scanning receipt...',
    startTime: Date.now()
  });
  
  try {
    // Step 1: Upload image (progress 0-30%)
    updateProgress(10, 'Uploading image...');
    const uploadResult = await uploadImage(imageUri);
    
    // Step 2: Process OCR (progress 30-80%)
    updateProgress(40, 'Processing receipt...');
    const ocrResult = await extractReceiptTransaction(uploadResult.uri);
    
    // Step 3: Parse and validate (progress 80-100%)
    updateProgress(90, 'Validating data...');
    const validatedData = validateOcrResult(ocrResult);
    
    // Complete loading
    updateProgress(100, 'Complete');
    setLoadingState({ isLoading: false, operation: null });
    
    // Step 4: Show confirmation dialog
    setOcrFlowState({
      stage: 'reviewing',
      parsedData: validatedData,
      confirmationToken: ocrResult.confirmationToken
    });
    
    showConfirmationDialog(validatedData);
    
  } catch (error) {
    // Handle errors gracefully
    setLoadingState({ isLoading: false, operation: null });
    
    const appError = mapErrorToAppError(error);
    setErrorState({
      hasError: true,
      error: appError,
      context: 'OCR Upload',
      timestamp: Date.now(),
      retryable: isRetryableError(error)
    });
    
    showErrorMessage(appError.message);
  }
  
  // Postconditions:
  // - Loading state is cleared
  // - Either confirmation dialog is shown OR error is displayed
  // - User can proceed with confirmation or retry
}
```

**Preconditions**:
- imageUri is a valid file URI
- User has granted necessary permissions
- App has network connectivity

**Postconditions**:
- Loading state is properly cleared
- Either success (confirmation dialog) or error state is set
- User receives clear feedback on operation result

**Loop Invariants**: N/A (no loops in main flow)


### Dashboard Auto-Refresh Algorithm

```typescript
async function handleTransactionAdded(transaction: Transaction): Promise<void> {
  // Preconditions:
  // - transaction is valid and saved to backend
  // - TransactionsContext is initialized
  
  // Step 1: Optimistic UI update
  setTransactions(prev => [transaction, ...prev]);
  
  // Step 2: Trigger dashboard refresh
  setRefreshing(true);
  
  try {
    // Step 3: Fetch fresh data from backend
    const freshTransactions = await financeApi.getTransactions();
    
    // Step 4: Update state with fresh data
    setTransactions(freshTransactions);
    
    // Step 5: Recalculate dashboard metrics
    // (happens automatically via useMemo dependencies)
    
  } catch (error) {
    // Rollback optimistic update on error
    setTransactions(prev => prev.filter(t => t.id !== transaction.id));
    
    setErrorState({
      hasError: true,
      error: {
        code: 'REFRESH_FAILED',
        message: 'Could not refresh dashboard. Your transaction was saved.',
        details: error
      },
      context: 'Dashboard Refresh',
      timestamp: Date.now(),
      retryable: true
    });
  } finally {
    setRefreshing(false);
  }
  
  // Postconditions:
  // - Dashboard displays fresh data OR shows error
  // - Refreshing state is cleared
  // - User sees updated totals and charts
}
```

**Preconditions**:
- Transaction has been successfully saved to backend
- TransactionsContext is mounted and initialized

**Postconditions**:
- Dashboard displays fresh data from backend
- All computed values (totals, charts) are updated
- Refreshing indicator is cleared

**Loop Invariants**: N/A

### Input Autofocus Algorithm

```typescript
function setupAutofocus(inputs: RefObject<TextInput>[]): void {
  // Preconditions:
  // - inputs array contains valid TextInput refs
  // - Component is mounted
  
  // Step 1: Focus first input on mount
  useEffect(() => {
    if (inputs[0]?.current) {
      // Delay to ensure keyboard is ready
      setTimeout(() => {
        inputs[0].current?.focus();
      }, 300);
    }
  }, []);
  
  // Step 2: Setup sequential focus navigation
  const handleSubmitEditing = (index: number) => {
    if (index < inputs.length - 1) {
      // Focus next input
      inputs[index + 1].current?.focus();
    } else {
      // Last input - submit form
      handleFormSubmit();
    }
  };
  
  // Step 3: Attach handlers to each input
  inputs.forEach((ref, index) => {
    if (ref.current) {
      ref.current.setNativeProps({
        onSubmitEditing: () => handleSubmitEditing(index),
        returnKeyType: index < inputs.length - 1 ? 'next' : 'done'
      });
    }
  });
  
  // Postconditions:
  // - First input is focused on mount
  // - Enter key navigates to next input
  // - Last input submits form on Enter
}
```

**Preconditions**:
- inputs array is non-empty
- All refs point to mounted TextInput components
- Component is in active screen

**Postconditions**:
- First input receives focus automatically
- Sequential navigation is configured
- Form submission works from last input

**Loop Invariants**:
- All previously configured inputs maintain their handlers
- Focus order remains consistent


### Rendering Optimization Algorithm

```typescript
function optimizeDashboardRendering(): void {
  // Preconditions:
  // - Dashboard component is mounted
  // - Transactions data is available
  
  // Step 1: Memoize expensive calculations
  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.kind === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
      .filter(t => t.kind === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = openingBalance + income - expense;
    const recent = transactions.slice(0, 3);
    
    return { income, expense, balance, recent };
  }, [transactions]); // Only recalculate when transactions change
  
  // Step 2: Memoize category totals
  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    
    transactions
      .filter(t => t.kind === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [transactions]);
  
  // Step 3: Memoize child components
  const MemoizedTransactionRow = React.memo(TransactionRow, (prev, next) => {
    return prev.item.id === next.item.id && 
           prev.item.amount === next.item.amount;
  });
  
  // Step 4: Use FlatList with optimization props
  const renderItem = useCallback(({ item }) => (
    <MemoizedTransactionRow item={item} />
  ), []);
  
  const keyExtractor = useCallback((item) => item.id, []);
  
  // Postconditions:
  // - Calculations only run when dependencies change
  // - Child components don't re-render unnecessarily
  // - List rendering is optimized with virtualization
}
```

**Preconditions**:
- Component is mounted and has access to transactions data
- React hooks are properly configured

**Postconditions**:
- Expensive calculations are memoized
- Child components use React.memo for shallow comparison
- List rendering uses virtualization
- Re-renders are minimized

**Loop Invariants**:
- Memoized values remain stable between renders when dependencies don't change
- Component identity is preserved for memoized children


### Error Handling Algorithm

```typescript
function handleApiError(error: unknown, context: string): AppError {
  // Preconditions:
  // - error is caught from try-catch block
  // - context describes where error occurred
  
  let appError: AppError;
  
  // Step 1: Identify error type
  if (error instanceof TypeError && error.message.includes('fetch')) {
    // Network error
    appError = {
      code: 'NETWORK_ERROR',
      message: 'No internet connection. Please check your network and try again.',
      details: error,
      statusCode: 0
    };
  } else if (error instanceof Response) {
    // HTTP error
    const statusCode = error.status;
    
    if (statusCode >= 500) {
      appError = {
        code: 'SERVER_ERROR',
        message: 'Server is temporarily unavailable. Please try again later.',
        details: error,
        statusCode
      };
    } else if (statusCode === 401) {
      appError = {
        code: 'AUTH_ERROR',
        message: 'Session expired. Please log in again.',
        details: error,
        statusCode
      };
    } else if (statusCode === 400) {
      appError = {
        code: 'VALIDATION_ERROR',
        message: 'Invalid data. Please check your input and try again.',
        details: error,
        statusCode
      };
    } else {
      appError = {
        code: 'HTTP_ERROR',
        message: `Request failed with status ${statusCode}`,
        details: error,
        statusCode
      };
    }
  } else if (error instanceof Error) {
    // Generic error
    appError = {
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unexpected error occurred.',
      details: error
    };
  } else {
    // Unknown error type
    appError = {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred.',
      details: error
    };
  }
  
  // Step 2: Log error for debugging
  console.error(`[${context}] ${appError.code}:`, appError.details);
  
  // Step 3: Determine if retryable
  const retryable = [
    'NETWORK_ERROR',
    'SERVER_ERROR',
    'TIMEOUT_ERROR'
  ].includes(appError.code);
  
  // Step 4: Set error state
  setErrorState({
    hasError: true,
    error: appError,
    context,
    timestamp: Date.now(),
    retryable
  });
  
  // Step 5: Show user-friendly message
  showErrorToast(appError.message);
  
  return appError;
  
  // Postconditions:
  // - Error is categorized with appropriate code
  // - User sees friendly error message
  // - Error is logged for debugging
  // - Retry option is available for retryable errors
}
```

**Preconditions**:
- error parameter contains the caught error
- context string describes the operation that failed

**Postconditions**:
- Error is mapped to user-friendly AppError
- Error state is updated in application
- User sees appropriate error message
- Retry option is shown for retryable errors

**Loop Invariants**: N/A


## Key Functions with Formal Specifications

### Function 1: extractReceiptTransaction()

```typescript
async function extractReceiptTransaction(
  imageUri: string
): Promise<ParsedReceipt & { confirmationToken?: string }>;
```

**Preconditions**:
- imageUri is a valid file URI pointing to an accessible image
- Image file exists and is readable
- Network connection is available (for backend processing)
- Image format is supported (JPEG, PNG)

**Postconditions**:
- Returns ParsedReceipt object with extracted data
- If backend is available, includes confirmationToken for deduplication
- Throws error if OCR processing fails
- No side effects on input image file

**Loop Invariants**: N/A

### Function 2: addTransaction()

```typescript
async function addTransaction(
  transaction: Omit<Transaction, 'id'>
): Promise<void>;
```

**Preconditions**:
- transaction object is valid and complete
- transaction.amount is positive number
- transaction.merchant is non-empty string
- transaction.date is valid ISO date string
- TransactionsContext is initialized

**Postconditions**:
- Transaction is saved to backend
- Local state is updated with new transaction
- Dashboard auto-refreshes with fresh data
- Success message is shown to user
- If error occurs, state is rolled back

**Loop Invariants**: N/A

### Function 3: optimizeRender()

```typescript
function optimizeRender<T>(
  component: React.ComponentType<T>,
  arePropsEqual?: (prev: T, next: T) => boolean
): React.MemoExoticComponent<React.ComponentType<T>>;
```

**Preconditions**:
- component is a valid React component
- arePropsEqual is a pure function if provided

**Postconditions**:
- Returns memoized version of component
- Component only re-renders when props change (shallow comparison)
- If arePropsEqual provided, uses custom comparison logic
- No side effects on original component

**Loop Invariants**: N/A

### Function 4: debounceInput()

```typescript
function debounceInput<T>(
  callback: (value: T) => void,
  delayMs: number
): (value: T) => void;
```

**Preconditions**:
- callback is a valid function
- delayMs is positive number

**Postconditions**:
- Returns debounced version of callback
- Callback is invoked only after delayMs of inactivity
- Previous pending calls are cancelled
- Cleanup function cancels pending calls on unmount

**Loop Invariants**: N/A


### Function 5: handleRetry()

```typescript
async function handleRetry(
  operation: () => Promise<void>,
  maxRetries: number = 3,
  backoffMs: number = 1000
): Promise<void>;
```

**Preconditions**:
- operation is an async function
- maxRetries is non-negative integer
- backoffMs is positive number

**Postconditions**:
- Attempts operation up to maxRetries times
- Uses exponential backoff between retries
- Returns successfully if any attempt succeeds
- Throws last error if all attempts fail
- Updates loading state during retries

**Loop Invariants**:
- Retry count never exceeds maxRetries
- Backoff delay increases exponentially: backoffMs * 2^retryCount
- Previous errors are logged but not thrown until final attempt

## Example Usage

### Example 1: OCR Flow with Loading States

```typescript
// In AddExpenseScreen.tsx
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ConfirmationDialog } from '../components/ConfirmationDialog';

export function AddExpenseScreen() {
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    operation: null
  });
  const [ocrResult, setOcrResult] = useState<ParsedReceipt | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleReceiptUpload = async (imageUri: string) => {
    setLoadingState({
      isLoading: true,
      operation: 'scanning',
      progress: 0,
      message: 'Scanning receipt...'
    });

    try {
      // Simulate progress updates
      setLoadingState(prev => ({ ...prev, progress: 30 }));
      
      const result = await extractReceiptTransaction(imageUri);
      
      setLoadingState(prev => ({ ...prev, progress: 100 }));
      setOcrResult(result);
      setShowConfirmation(true);
      
    } catch (error) {
      handleApiError(error, 'OCR Upload');
    } finally {
      setLoadingState({ isLoading: false, operation: null });
    }
  };

  return (
    <ScreenShell>
      <LoadingOverlay
        visible={loadingState.isLoading}
        message={loadingState.message}
        progress={loadingState.progress}
      />
      
      <ConfirmationDialog
        visible={showConfirmation}
        title="Confirm Receipt Data"
        data={ocrResult}
        onConfirm={handleConfirmReceipt}
        onCancel={() => setShowConfirmation(false)}
      />
      
      {/* Rest of component */}
    </ScreenShell>
  );
}
```

### Example 2: Dashboard Auto-Refresh

```typescript
// In TransactionsContext.tsx
export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    const optimisticTransaction = { ...transaction, id: tempId };
    setTransactions(prev => [optimisticTransaction, ...prev]);

    try {
      // Save to backend
      const saved = await financeApi.createTransaction(transaction);
      
      // Replace optimistic transaction with real one
      setTransactions(prev => 
        prev.map(t => t.id === tempId ? saved : t)
      );
      
      // Auto-refresh to sync with backend
      await reload();
      
    } catch (error) {
      // Rollback optimistic update
      setTransactions(prev => prev.filter(t => t.id !== tempId));
      throw error;
    }
  };

  const reload = async () => {
    setRefreshing(true);
    try {
      const fresh = await financeApi.getTransactions();
      setTransactions(fresh);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <TransactionsContext.Provider value={{ transactions, addTransaction, reload, refreshing }}>
      {children}
    </TransactionsContext.Provider>
  );
}
```


### Example 3: Autofocus Input Flow

```typescript
// In AddExpenseScreen.tsx with autofocus
export function AddExpenseScreen() {
  const amountRef = useRef<TextInput>(null);
  const merchantRef = useRef<TextInput>(null);
  const dateRef = useRef<TextInput>(null);
  const noteRef = useRef<TextInput>(null);

  // Auto-focus first input on mount
  useEffect(() => {
    setTimeout(() => {
      amountRef.current?.focus();
    }, 300);
  }, []);

  return (
    <ScreenShell>
      <GlassCard>
        <TextField
          ref={amountRef}
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          returnKeyType="next"
          onSubmitEditing={() => merchantRef.current?.focus()}
        />
        
        <TextField
          ref={merchantRef}
          label="Merchant"
          value={merchant}
          onChangeText={setMerchant}
          returnKeyType="next"
          onSubmitEditing={() => dateRef.current?.focus()}
        />
        
        <TextField
          ref={dateRef}
          label="Date"
          value={dateValue}
          onChangeText={setDateValue}
          returnKeyType="next"
          onSubmitEditing={() => noteRef.current?.focus()}
        />
        
        <TextField
          ref={noteRef}
          label="Note"
          value={note}
          onChangeText={setNote}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
      </GlassCard>
    </ScreenShell>
  );
}
```

### Example 4: Optimized Dashboard Rendering

```typescript
// In DashboardScreen.tsx with optimizations
export function DashboardScreen() {
  const { transactions, loading, reload, refreshing } = useTransactions();

  // Memoize expensive calculations
  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.kind === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
      .filter(t => t.kind === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      income,
      expense,
      balance: openingBalance + income - expense,
      recent: transactions.slice(0, 3)
    };
  }, [transactions]);

  // Memoize render callbacks
  const renderItem = useCallback(({ item }) => (
    <TransactionRow item={item} />
  ), []);

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <ScreenShell>
      <SectionHeader 
        title="Dashboard" 
        action={
          <PrimaryButton 
            title="Sync" 
            onPress={reload} 
            loading={refreshing} 
          />
        } 
      />

      {/* Memoized summary cards */}
      <BalanceCard balance={summary.balance} />
      <StatsRow income={summary.income} expense={summary.expense} />

      {/* Optimized list */}
      <FlatList
        data={summary.recent}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </ScreenShell>
  );
}

// Memoize child components
const TransactionRow = React.memo(({ item }: { item: Transaction }) => {
  return (
    <GlassCard>
      <Text>{item.merchant}</Text>
      <Text>{formatCurrency(item.amount)}</Text>
    </GlassCard>
  );
}, (prev, next) => {
  return prev.item.id === next.item.id && 
         prev.item.amount === next.item.amount;
});
```


### Example 5: Error Handling with Retry

```typescript
// In api.ts with error handling
export const financeApi = {
  async getTransactions(): Promise<Transaction[]> {
    try {
      const response = await fetch(`${apiBaseUrl}/transactions`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      return await response.json();
      
    } catch (error) {
      // Map to user-friendly error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new AppError(
          'NETWORK_ERROR',
          'No internet connection. Please check your network.',
          error
        );
      }
      
      throw new AppError(
        'UNKNOWN_ERROR',
        'Failed to load transactions. Please try again.',
        error
      );
    }
  }
};

// In component with retry logic
export function DashboardScreen() {
  const [error, setError] = useState<AppError | null>(null);

  const loadWithRetry = async () => {
    let retries = 0;
    const maxRetries = 3;
    
    while (retries < maxRetries) {
      try {
        await reload();
        setError(null);
        return; // Success
        
      } catch (err) {
        retries++;
        
        if (retries >= maxRetries) {
          setError(err as AppError);
          return;
        }
        
        // Exponential backoff
        await new Promise(resolve => 
          setTimeout(resolve, 1000 * Math.pow(2, retries))
        );
      }
    }
  };

  return (
    <ScreenShell>
      {error && (
        <ErrorBanner
          message={error.message}
          onRetry={error.code === 'NETWORK_ERROR' ? loadWithRetry : undefined}
        />
      )}
      {/* Rest of component */}
    </ScreenShell>
  );
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: OCR Loading Indicator Timing

*For any* receipt image upload, the loading indicator should appear within 100ms of the upload action being triggered.

**Validates: Requirement 1.1**

### Property 2: OCR Loading State Message

*For any* OCR operation in progress, the loading indicator should display the contextual message "Scanning receipt...".

**Validates: Requirement 1.2**

### Property 3: OCR Success State Transition

*For any* successful OCR completion, the loading indicator should be hidden and the parsed data should be displayed.

**Validates: Requirement 1.3**

### Property 4: OCR Failure State Transition

*For any* OCR processing failure, the loading indicator should be hidden and an error message should be displayed.

**Validates: Requirement 1.4**

### Property 5: Parsed Data Completeness

*For any* completed OCR operation, all parsed data fields (amount, merchant, date) should be present in the displayed output.

**Validates: Requirement 2.1**

### Property 6: Confidence Visual Distinction

*For any* parsed data field, fields with different confidence levels should have visually distinct styling.

**Validates: Requirement 2.2**

### Property 7: Error Field Highlighting

*For any* parsed data containing validation errors, the problematic fields should be visually highlighted.

**Validates: Requirement 2.3**

### Property 8: Review Section Separation

*For any* OCR flow state, the loading indicator and the parsed data review section should never be displayed simultaneously.

**Validates: Requirement 2.4**

### Property 9: Confirmation Button Presence

*For any* parsed data display state, a "Confirm" button should be present and enabled.

**Validates: Requirement 3.1**

### Property 10: Field Editability

*For any* parsed data field displayed in the review state, the field should accept user input and update its value.

**Validates: Requirement 3.2**

### Property 11: Immediate Field Updates

*For any* edit to a parsed data field, the field value should update synchronously without requiring additional user action.

**Validates: Requirement 3.3**

### Property 12: Confirmation Flow Completion

*For any* parsed data confirmation action, the transaction should be saved and the UI should transition to the success state.

**Validates: Requirement 3.4**

### Property 13: Success Message Duration

*For any* successful transaction save, the success message should remain visible for at least 2 seconds.

**Validates: Requirement 4.1**

### Property 14: Error Message Presence

*For any* OCR processing failure, an error message explaining the failure should be displayed to the user.

**Validates: Requirement 4.2**

### Property 15: Amount Field Autofocus Timing

*For any* Transaction Form screen mount, the amount input field should receive focus within 300ms.

**Validates: Requirement 5.1**

### Property 16: Numeric Keyboard Display

*For any* amount field focus event, the numeric keyboard should be displayed.

**Validates: Requirement 5.2**

### Property 17: Autofocus Consistency

*For any* navigation path to the Transaction Form screen, the autofocus behavior should apply consistently.

**Validates: Requirement 5.3**

### Property 18: Sequential Field Navigation

*For any* input field in the Transaction Form (except the last), pressing Enter should focus the next field in sequence.

**Validates: Requirements 6.1, 6.2**

### Property 19: Form Submission from Last Field

*For any* Enter key press on the last input field, the form should be submitted.

**Validates: Requirement 6.3**

### Property 20: Return Key Labels

*For any* input field in the Transaction Form, the keyboard return key label should indicate the next action (next/done).

**Validates: Requirement 6.4**

### Property 21: Category Auto-fill from History

*For any* merchant name entered that exists in the merchant history, the category field should be auto-filled with the most frequently used category for that merchant.

**Validates: Requirements 7.1, 7.2**

### Property 22: Category Override Persistence

*For any* auto-filled category that is manually changed by the user, the system should accept and persist the override.

**Validates: Requirement 7.3**

### Property 23: Unknown Merchant Default

*For any* merchant name that does not exist in the merchant history, the category field should remain empty.

**Validates: Requirement 7.4**

### Property 24: Dashboard Auto-reload Trigger

*For any* successfully saved transaction, the dashboard should automatically fetch fresh data from the backend.

**Validates: Requirements 8.1, 8.2**

### Property 25: Summary Calculation Update

*For any* dashboard data refresh, all summary calculations (balance, income, expense totals) should be recalculated based on the fresh data.

**Validates: Requirement 8.3**

### Property 26: New Transaction Visibility

*For any* completed auto-refresh, the newly added transaction should appear in the recent transactions list.

**Validates: Requirement 8.4**

### Property 27: Dashboard Render Performance

*For any* dashboard initial render, the render should complete within 500ms.

**Validates: Requirement 9.1**

### Property 28: List Virtualization

*For any* transaction list display, only the visible items plus a buffer should be rendered in the DOM.

**Validates: Requirement 9.2**

### Property 29: Calculation Memoization

*For any* dashboard re-render where transaction data hasn't changed, summary calculations should return cached values without recomputation.

**Validates: Requirement 9.3**

### Property 30: Selective Component Updates

*For any* dashboard re-render, only components whose props have changed should re-render.

**Validates: Requirement 9.4**


## Error Handling

### Error Scenario 1: Network Failure During OCR Upload

**Condition**: User uploads receipt image but network connection is lost or backend is unreachable

**Response**:
- Catch network error in extractReceiptTransaction()
- Set error state with code 'NETWORK_ERROR'
- Display user-friendly message: "No internet connection. Please check your network and try again."
- Clear loading state immediately
- Show retry button

**Recovery**:
- User can tap retry button to attempt upload again
- App checks network connectivity before retry
- If offline, show offline indicator
- Allow user to save transaction manually without OCR

### Error Scenario 2: OCR Processing Failure

**Condition**: Backend successfully receives image but OCR engine fails to extract data

**Response**:
- Backend returns ocrFailed: true
- Throw error with code 'OCR_FAILED'
- Display message: "Could not read receipt. You can still fill the fields manually."
- Keep uploaded image visible
- Pre-fill any partially extracted data

**Recovery**:
- User manually enters transaction details
- Image is still attached to transaction
- Backend can retry OCR processing later
- No data loss occurs

### Error Scenario 3: Dashboard Refresh Failure After Transaction

**Condition**: Transaction is saved successfully but subsequent dashboard refresh fails

**Response**:
- Keep optimistic UI update (transaction appears in list)
- Set error state with code 'REFRESH_FAILED'
- Display message: "Could not refresh dashboard. Your transaction was saved."
- Show sync button to manually retry

**Recovery**:
- User can tap sync button to retry refresh
- On next app launch, fresh data is loaded
- Transaction is confirmed saved (show checkmark)
- Dashboard eventually syncs when network recovers

### Error Scenario 4: Validation Error on Transaction Submit

**Condition**: User submits transaction with invalid data (negative amount, empty merchant, etc.)

**Response**:
- Validate data before API call
- Set error state with code 'VALIDATION_ERROR'
- Highlight invalid fields in red
- Display specific error message per field
- Do not make API call

**Recovery**:
- User corrects invalid fields
- Validation runs on blur/change
- Error messages clear when field becomes valid
- Submit button remains disabled until all fields valid

### Error Scenario 5: Session Expiration

**Condition**: User's authentication token expires during API request

**Response**:
- Backend returns 401 Unauthorized
- Set error state with code 'AUTH_ERROR'
- Display message: "Session expired. Please log in again."
- Clear sensitive data from state
- Navigate to login screen

**Recovery**:
- User re-authenticates
- App restores previous screen after login
- Pending operation is retried automatically
- No data loss for unsaved changes (stored in AsyncStorage)


## Testing Strategy

### Unit Testing Approach

**Focus Areas**:
- Error mapping functions (handleApiError)
- Loading state transitions
- Validation logic
- Debounce and throttle utilities
- Memoization helpers

**Key Test Cases**:

1. **Error Handling Tests**
   - Test network error detection and mapping
   - Test HTTP status code handling (400, 401, 500, etc.)
   - Test error message generation
   - Test retryable error identification

2. **Loading State Tests**
   - Test loading state initialization
   - Test progress updates (0-100 range)
   - Test loading state cleanup on success
   - Test loading state cleanup on error

3. **Validation Tests**
   - Test amount validation (positive, decimal)
   - Test merchant validation (non-empty)
   - Test date validation (ISO format)
   - Test category validation (from enum)

4. **Optimization Tests**
   - Test useMemo returns cached value when deps unchanged
   - Test React.memo prevents re-render when props unchanged
   - Test debounce delays callback execution
   - Test debounce cancels previous pending calls

**Coverage Goals**: 80% line coverage, 90% branch coverage for critical paths

### Property-Based Testing Approach

**Property Test Library**: fast-check (for TypeScript/JavaScript)

**Properties to Test**:

1. **Loading State Properties**
   - Property: isLoading = true always implies operation is non-null
   - Property: progress is always between 0 and 100 or undefined
   - Property: startTime is set when isLoading becomes true

2. **Error State Properties**
   - Property: hasError = true always implies error is non-null
   - Property: error.code is always from valid error codes enum
   - Property: retryable errors always have retry button

3. **OCR Flow State Machine Properties**
   - Property: stage transitions are always valid (no invalid jumps)
   - Property: reviewing stage always has parsedData
   - Property: scanning stage always has imageUri

4. **Transaction Properties**
   - Property: addTransaction always triggers reload
   - Property: failed addTransaction always rolls back optimistic update
   - Property: transaction amount is always positive

5. **Autofocus Properties**
   - Property: first input always receives focus on mount
   - Property: Enter key always navigates to next input or submits
   - Property: focus order is deterministic

**Example Property Test**:
```typescript
import fc from 'fast-check';

describe('Loading State Properties', () => {
  it('isLoading true implies operation is non-null', () => {
    fc.assert(
      fc.property(
        fc.record({
          isLoading: fc.constant(true),
          operation: fc.constantFrom('scanning', 'saving', 'loading', 'refreshing'),
          progress: fc.option(fc.integer({ min: 0, max: 100 })),
          message: fc.option(fc.string())
        }),
        (loadingState) => {
          expect(loadingState.operation).not.toBeNull();
        }
      )
    );
  });

  it('progress is always in valid range', () => {
    fc.assert(
      fc.property(
        fc.record({
          isLoading: fc.boolean(),
          operation: fc.option(fc.constantFrom('scanning', 'saving', 'loading', 'refreshing')),
          progress: fc.option(fc.integer({ min: 0, max: 100 }))
        }),
        (loadingState) => {
          if (loadingState.progress !== undefined) {
            expect(loadingState.progress).toBeGreaterThanOrEqual(0);
            expect(loadingState.progress).toBeLessThanOrEqual(100);
          }
        }
      )
    );
  });
});
```

### Integration Testing Approach

**Focus Areas**:
- OCR flow end-to-end (upload → scan → confirm → save)
- Dashboard refresh after transaction add
- Error handling with retry logic
- Autofocus navigation through form

**Key Integration Tests**:

1. **OCR Flow Integration**
   - Upload image → verify loading states → verify confirmation dialog → save transaction
   - Test with mock backend responses
   - Test with network errors
   - Test with OCR failures

2. **Dashboard Auto-Refresh Integration**
   - Add transaction → verify optimistic update → verify reload called → verify fresh data
   - Test with successful refresh
   - Test with failed refresh (rollback)

3. **Error Recovery Integration**
   - Trigger network error → verify error message → tap retry → verify success
   - Test exponential backoff timing
   - Test max retries limit

4. **Form Navigation Integration**
   - Mount screen → verify first input focused → press Enter → verify next input focused
   - Test through all inputs
   - Test form submission from last input


## Performance Considerations

### Target Metrics

- **Render Time**: < 16ms per frame (60fps)
- **API Latency**: < 2s for OCR processing, < 500ms for CRUD operations
- **Interaction Delay**: < 100ms from user action to UI response
- **Dashboard Refresh**: < 1s for data fetch and re-render
- **Memory Usage**: < 100MB for typical usage session

### Optimization Strategies

1. **Memoization**
   - Use useMemo for expensive calculations (summary, categoryTotals)
   - Use React.memo for child components that receive stable props
   - Use useCallback for event handlers passed to memoized children
   - Cache API responses with TTL (5 minutes for dashboard data)

2. **Lazy Loading**
   - Load transaction details on demand (not in list view)
   - Lazy load chart library (react-native-chart-kit) only when dashboard visible
   - Defer non-critical API calls until after initial render

3. **Virtualization**
   - Use FlatList for transaction lists (already implemented)
   - Configure windowSize=5 for optimal memory usage
   - Set maxToRenderPerBatch=10 to balance performance and smoothness
   - Enable removeClippedSubviews for off-screen item cleanup

4. **Debouncing**
   - Debounce merchant category prediction API call (600ms)
   - Debounce search/filter inputs (300ms)
   - Throttle scroll events for analytics (1000ms)

5. **Image Optimization**
   - Compress uploaded receipt images to 80% quality
   - Resize images to max 1920x1080 before upload
   - Use progressive JPEG encoding
   - Cache processed images locally

6. **Bundle Size**
   - Code-split by screen (React Navigation handles this)
   - Tree-shake unused lodash functions
   - Use react-native-svg instead of image icons where possible
   - Minimize third-party dependencies

### Performance Monitoring

```typescript
// Performance tracking utility
export function measurePerformance(
  operation: string,
  fn: () => Promise<void>
): Promise<void> {
  const startTime = performance.now();
  
  return fn().finally(() => {
    const duration = performance.now() - startTime;
    
    if (__DEV__) {
      console.log(`[Performance] ${operation}: ${duration.toFixed(2)}ms`);
      
      if (duration > 1000) {
        console.warn(`[Performance] Slow operation detected: ${operation}`);
      }
    }
    
    // Send to analytics in production
    if (!__DEV__) {
      analytics.track('performance', {
        operation,
        duration,
        timestamp: Date.now()
      });
    }
  });
}

// Usage
await measurePerformance('OCR Processing', async () => {
  await extractReceiptTransaction(imageUri);
});
```

## Security Considerations

### Data Protection

1. **Sensitive Data Handling**
   - Store authentication tokens in expo-secure-store (encrypted)
   - Never log sensitive data (tokens, passwords, full transaction details)
   - Clear sensitive data from memory on logout
   - Use HTTPS for all API requests

2. **Input Validation**
   - Validate all user inputs before API calls
   - Sanitize merchant names to prevent injection attacks
   - Validate image file types and sizes before upload
   - Limit API request rates to prevent abuse

3. **Error Messages**
   - Never expose internal error details to users
   - Map technical errors to user-friendly messages
   - Log detailed errors server-side only
   - Avoid leaking system information in error responses

### API Security

1. **Authentication**
   - Include auth token in all API requests
   - Handle 401 responses by redirecting to login
   - Refresh tokens before expiration
   - Implement token rotation for long sessions

2. **Request Validation**
   - Validate request payloads on backend
   - Implement rate limiting (10 requests/minute per user)
   - Use CORS to restrict API access
   - Validate file uploads (type, size, content)

3. **Data Integrity**
   - Use confirmation tokens for OCR deduplication
   - Implement optimistic locking for concurrent updates
   - Validate transaction amounts server-side
   - Prevent duplicate transaction submissions


## Dependencies

### Existing Dependencies (Already in package.json)

- **react**: 19.0.0 - Core React library
- **react-native**: 0.79.0 - React Native framework
- **expo**: ^53.0.0 - Expo SDK for managed workflow
- **expo-image-picker**: ~16.1.4 - Image selection for receipt upload
- **@react-navigation/native**: ^7.2.2 - Navigation framework
- **@react-navigation/bottom-tabs**: ^7.15.9 - Tab navigation
- **react-native-gesture-handler**: ~2.24.0 - Gesture handling
- **react-native-safe-area-context**: 5.4.0 - Safe area handling
- **react-native-screens**: ~4.11.1 - Native screen optimization

### New Dependencies Required

None - All improvements can be implemented using existing dependencies and custom code.

### Optional Dependencies for Enhanced Features

- **@react-native-async-storage/async-storage**: ^1.23.0 - For caching and offline support
  - Use case: Cache transaction data for offline viewing
  - Use case: Store draft transactions during network failures

- **react-native-reanimated**: ^3.6.0 - For smooth animations
  - Use case: Animated loading indicators
  - Use case: Smooth confirmation dialog transitions
  - Use case: Gesture-based interactions

- **react-native-haptic-feedback**: ^2.2.0 - For tactile feedback
  - Use case: Haptic feedback on successful transaction save
  - Use case: Error vibration on validation failure
  - Use case: Subtle feedback on button presses

### Development Dependencies

- **@testing-library/react-native**: ^12.4.0 - For component testing
- **@testing-library/jest-native**: ^5.4.3 - For enhanced matchers
- **fast-check**: ^3.15.0 - For property-based testing
- **jest**: ^29.7.0 - Test runner (already included with Expo)

### Backend Dependencies (No Changes Required)

The backend already has the necessary dependencies for OCR processing and API endpoints. No additional backend dependencies are needed for these UX improvements.

## Implementation Notes

### Phase 1: Loading States and Error Handling (Priority: High)

1. Create LoadingOverlay component
2. Create ErrorBoundary component
3. Implement error mapping utility (handleApiError)
4. Add loading states to OCR flow
5. Add error handling with retry logic
6. Test error scenarios thoroughly

### Phase 2: Dashboard Auto-Refresh (Priority: High)

1. Modify TransactionsContext.addTransaction to trigger reload
2. Implement optimistic updates
3. Add rollback logic for failed operations
4. Test refresh timing and data consistency
5. Add refresh indicator to dashboard

### Phase 3: Input Optimizations (Priority: Medium)

1. Add autofocus to first input field
2. Implement sequential focus navigation
3. Add Enter key handlers for form submission
4. Test keyboard navigation flow
5. Add smart defaults (last category, today's date)

### Phase 4: Rendering Optimizations (Priority: Medium)

1. Add useMemo to expensive calculations
2. Wrap child components with React.memo
3. Optimize FlatList configuration
4. Add performance monitoring
5. Profile and measure improvements

### Phase 5: OCR Confirmation UI (Priority: Low)

1. Create ConfirmationDialog component
2. Enhance OcrReviewCard with better visuals
3. Add confidence score indicators
4. Add smooth animations
5. Test user flow end-to-end

### Rollout Strategy

1. **Development**: Implement and test each phase in feature branch
2. **Staging**: Deploy to test environment for QA
3. **Beta**: Release to small group of users for feedback
4. **Production**: Gradual rollout with monitoring
5. **Monitoring**: Track performance metrics and error rates

### Success Metrics

- OCR flow completion rate increases by 20%
- Dashboard load time decreases by 30%
- Error recovery rate increases by 40%
- User satisfaction score increases by 15%
- App crash rate decreases by 50%

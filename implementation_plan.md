# App-Wide Glassmorphism Integration Plan

This plan aims to propagate the newly established Glassmorphism design system (built in our recent Dashboard refactor) throughout the rest of the FinanceOS application, ensuring a cohesive and premium aesthetic.

## User Review Required
> [!IMPORTANT]
> Please review this implementation plan and provide your approval. This will touch all remaining major screens (`AddExpenseScreen`, `TransactionsScreen`, `AIInsightsScreen`, `ChatbotScreen`). Let me know if you want any specific layout changes on those screens!

## Proposed Changes

### 1. Theme Consolidation
- **[MODIFY]** `src/constants/theme.ts`: We will merge our new electric blue/neon green design tokens, border radii, and standardized typography values into the core app theme file. The redundant `src/theme/theme.ts` will be removed to maintain a single source of truth.

### 2. Core Components Upgrade
We will upgrade the existing foundation components to utilize the strict glassmorphism rules (standardized `expo-blur` intensities and border treatments).
- **[MODIFY]** `src/components/GlassCard.tsx`: Standardize the blur intensity and border treatments to match our new `Section`/`MenuItem` components.
- **[MODIFY]** `src/components/ScreenShell.tsx`: Update the base `LinearGradient` palette to match the deeper blacks and charcoal hues of our new design language.
- **[MODIFY]** `src/components/StatCard.tsx`, `TransactionRow.tsx`, `OcrReviewCard.tsx`, `MessageBubble.tsx`: Align typography, icon styling, and corner radii with the new unified theme.

### 3. Screen Replacements
Apply the updated `GlassCard`, `ScreenShell`, and typography to the core screens, elevating their visual hierarchy without altering the underlying `context` business logic.
- **[MODIFY]** `src/screens/AddExpenseScreen.tsx`
- **[MODIFY]** `src/screens/TransactionsScreen.tsx`
- **[MODIFY]** `src/screens/AIInsightsScreen.tsx`
- **[MODIFY]** `src/screens/ChatbotScreen.tsx`

### 4. Navigation Sync
- **[MODIFY]** `src/navigation/TabsNavigator.tsx`: Update the tab bar background to act as a frosted glass bottom-bar that matches the new deep dark background and accent colors.

## Verification Plan
1. **TypeScript Checks**: Execute `npm run typecheck` post-refactor to ensure the theme consolidation didn't break typings.
2. **Visual Verification**: Rely on structural reviews of `BlurView` layers and `SafeAreaContext` to guarantee layout compatibility across all major devices.

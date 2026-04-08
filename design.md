# Design Specification: FinanceOS Dashboard UI 

## Architecture 
*   **Pattern**: Modern React Native Component Architecture 
*   **Folder Structure**: 
    *   `/src/theme/theme.ts`: Centralized design system tokens (colors, typography, spacing). 
    *   `/src/components/Sidebar.tsx`: Collapsible/Icon-based side navigation.
    *   `/src/components/Header.tsx`: Screen head containing titles and user profile/actions.
    *   `/src/components/SearchBar.tsx`: Glassmorphism input field for fast lookups.
    *   `/src/components/Section.tsx`: Reusable layout component for grouping items.
    *   `/src/components/MenuItem.tsx`: An individual, interactive list item with hover/press states.
    *   `/src/screens/Dashboard.tsx`: Main dashboard screen integrating all components together.

## Visual Design & Aesthetics
*   **Theme**: Modern Dark Theme.
*   **Glassmorphism**: Utilize `expo-blur` and gradients for translucent cards, search bars, and the sidebar to create depth over a dark, textured or gradient background.
*   **Colors**: Deep blacks (`#0A0A0A`), sleek charcoal (`#1A1A1A`), accented with vibrant finance-themed colors (e.g., Neon Green or Electric Blue) for highlights.
*   **Typography**: Clean, sans-serif fonts using `react-native` defaults or custom fonts if provided. Emphasize weight contrast for readability.
*   **Border Radius & Shadows**: Consistent `borderRadius` (`12px` - `16px`) and subtle drop shadows or borders to define component boundaries in dark mode.

## Performance Considerations
*   **React.memo**: Wrap stateless, presentation-only components (e.g., `MenuItem`, `Section`, `Header`) in `React.memo` to prevent unnecessary re-renders.
*   **FlatList**: Utilize `FlatList` with `keyExtractor` when rendering arrays of items in sections, ensuring optimal memory usage for longer lists.
*   **StyleSheet**: Statically define styles using `StyleSheet.create` for native bridge performance.

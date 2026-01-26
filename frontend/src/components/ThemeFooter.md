# ThemeFooter Component

## Overview

The `ThemeFooter` component is a patriotic footer that displays "Jai Hind – AI for Bharat 2026" with a faded Preamble snippet as background. It uses Republic Day theme colors to celebrate India's national pride.

## Features

- **Patriotic Message**: Displays "Jai Hind – AI for Bharat 2026" prominently
- **Constitutional Background**: Features a faded excerpt from the Preamble to the Constitution of India
- **Republic Day Theme**: Uses saffron gradient background with white text
- **Responsive Design**: Adapts text size for mobile and desktop viewports
- **Accessibility**: Background text is hidden from screen readers using `aria-hidden`

## Usage

```tsx
import { ThemeFooter } from './components';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        {/* Your app content */}
      </main>
      <ThemeFooter />
    </div>
  );
}
```

## Props

This component does not accept any props. It is a static component with fixed content.

## Styling

The component uses the following Republic Day theme colors:
- **Background**: Saffron gradient (`from-saffron-500 to-saffron-600`)
- **Text**: White (`text-white`)
- **Preamble Background**: White with 10% opacity (`opacity-10`)

## Requirements

**Validates: Requirements 12.5**

The component fulfills the requirement for a Republic Day themed footer with:
1. "Jai Hind – AI for Bharat 2026" text
2. Faded Preamble snippet as background
3. Republic Day theme styling (saffron gradient)

## Accessibility

- The Preamble background text is marked with `aria-hidden="true"` to prevent screen readers from announcing decorative text
- The main footer text is fully accessible to screen readers
- Proper semantic HTML using the `<footer>` element

## Design Considerations

- The Preamble text is positioned absolutely and set to `pointer-events-none` to ensure it doesn't interfere with any interactions
- The text uses `select-none` to prevent accidental text selection of the background
- Responsive text sizing ensures readability on all devices (sm on mobile, base on desktop)
- The component uses `overflow-hidden` to prevent any text overflow issues

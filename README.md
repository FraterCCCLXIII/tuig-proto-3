# Interactive ASCII Box Generator

A React TypeScript application for creating interactive ASCII art diagrams with drag-and-drop functionality.

## Features

- **Interactive ASCII Boxes**: Create textboxes and containers with various border styles
- **Drag & Drop**: Move boxes by dragging the center, resize by dragging the bottom-right corner
- **Grid Snapping**: All movements snap to a character grid for clean alignment
- **Parent-Child Relationships**: Containers can contain textboxes that move together
- **Customizable Styling**: 
  - Multiple border styles (double, single, rounded, dashed, heavy, etc.)
  - Shadow effects (hatch, solid block, light fill)
  - Custom colors for text and background
  - Text alignment options
- **Real-time Controls**: Adjust all properties through the control panel
- **Keyboard Shortcuts**: Delete selected boxes with the Delete key

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tuig-proto-3
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

### Creating Boxes

- Click "Add New Textbox" to create a text box
- Click "Add New Container" to create a container box
- Double-click any box to select it and start editing

### Moving and Resizing

- **Move**: Click and drag the center of a box
- **Resize**: Click and drag the bottom-right corner of a box
- All movements snap to a character grid

### Styling

Use the control panel on the right to customize:
- **Dimensions**: Width and height sliders
- **Border Style**: Choose from various ASCII border styles
- **Colors**: Set foreground and background colors
- **Shadow**: Add shadow effects
- **Alignment**: Control text alignment within boxes
- **Parent**: Set parent-child relationships

### Keyboard Shortcuts

- `Delete`: Remove the selected box and all its children

## Project Structure

```
src/
├── components/          # React components
│   ├── AsciiBox.tsx    # Individual ASCII box component
│   ├── Canvas.tsx      # Main canvas area
│   └── ControlsPanel.tsx # Control panel
├── hooks/              # Custom React hooks
│   ├── useBoxManager.ts # Box state management
│   └── useDragManager.ts # Drag and drop logic
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── asciiUtils.ts   # ASCII generation logic
├── constants/          # Application constants
│   └── index.ts
└── App.tsx            # Main application component
```

## Technologies Used

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Custom hooks** for state management
- **ASCII art generation** algorithms

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style

The project follows SOLID principles and modern React patterns:
- Functional components with hooks
- Custom hooks for reusable logic
- TypeScript for type safety
- Modular component architecture
- Responsive design with Tailwind CSS

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.
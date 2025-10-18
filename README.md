# WorkFlow Pro - Professional Task Management

A modern, cloud-based workflow application designed specifically for accounting, bookkeeping, payroll, and tax professionals to track and manage recurring client work efficiently.

## 🌟 Features

- **Professional Login System** - Secure authentication with enterprise-grade design
- **Task Management** - Create, assign, and track workflow tasks
- **Client Management** - Manage multiple accounting clients
- **Bootstrap Integration** - Modern, responsive UI with custom styling
- **Cloud-Based Architecture** - Accessible from anywhere
- **Accounting Focus** - Specifically designed for finance professionals

## 🎨 Design Features

- **Custom Color Scheme** - Uses `rgba(var(--bs-primary-rgb),var(--bs-bg-opacity))!important`
- **Professional White Design** - Clean, modern interface
- **Responsive Layout** - Works on desktop, tablet, and mobile
- **Modern Icons** - Lucide React icons for professional appearance
- **Gradient Backgrounds** - Beautiful visual aesthetics

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   cd workflow-v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to see the application

## 📱 Application Flow

### Login Page
- **Email & Password Authentication** - Professional login form
- **Welcome Message** - "Welcome to a Cloud-base, software application that helps accounting, bookkeeping, Payrolls & tax track recurring client work"
- **Feature Highlights** - Showcases key capabilities
- **Security Badge** - Enterprise-grade security messaging

### Dashboard
- **Task Overview** - View completed, pending, and scheduled tasks
- **Client Statistics** - Track active clients and efficiency metrics
- **Quick Actions** - Common workflow shortcuts
- **Recent Activities** - Latest task updates

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **Routing**: React Router DOM
- **UI Framework**: Bootstrap 5 + React Bootstrap
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Styling**: CSS3 with custom properties

## 📂 Project Structure

```
workflow-v2/
├── src/
│   ├── components/
│   │   ├── Login/
│   │   │   └── Login.tsx          # Professional login component
│   │   └── Dashboard/
│   │       └── Dashboard.tsx      # Main dashboard
│   ├── styles/
│   │   └── global.css            # Global styles and theme
│   ├── App.tsx                   # Main app component
│   └── main.tsx                  # Application entry point
├── index.html                    # HTML template
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

## 🎯 Key Components

### Login Component (`src/components/Login/Login.tsx`)
- Two-panel design with welcome content and login form
- Mobile-responsive layout
- Form validation and error handling
- Professional styling with gradient backgrounds

### Dashboard Component (`src/components/Dashboard/Dashboard.tsx`)
- Statistics cards showing key metrics
- Recent tasks list with status badges
- Quick action buttons for common tasks
- Responsive grid layout

### Global Styles (`src/styles/global.css`)
- Custom CSS properties for consistent theming
- Bootstrap variable overrides
- Professional color scheme implementation
- Responsive design utilities

## 🚀 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔧 Customization

### Color Scheme
The application uses CSS custom properties for easy theming:
```css
:root {
  --bs-primary-rgb: 13, 110, 253;
  --bs-bg-opacity: 1;
  --primary-color: rgba(var(--bs-primary-rgb), var(--bs-bg-opacity));
}
```

### Adding New Features
1. Create new components in `src/components/`
2. Add routes in `src/App.tsx`
3. Update navigation as needed
4. Follow the existing styling patterns

## 📋 Future Enhancements

- [ ] Task creation and editing functionality
- [ ] Client management system
- [ ] Calendar integration
- [ ] Reporting and analytics
- [ ] Team collaboration features
- [ ] Mobile application
- [ ] API integration for backend services

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Review the documentation
- Check the FAQ section

---

**Built with ❤️ for accounting and finance professionals** 
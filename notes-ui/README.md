# 📝 NotesApp - Modern Sticky Notes Application

A beautiful, production-ready sticky notes application built with Angular 20 and Tailwind CSS featuring a modern glass-morphism design.

![Angular](https://img.shields.io/badge/Angular-20.0-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-cyan)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

### 🎨 Modern UI/UX
- **Glass-morphism Design**: Beautiful frosted glass effect throughout
- **Gradient Background**: Smooth purple-to-pink gradient
- **Smooth Animations**: Fade-in, slide-in, and hover effects
- **Responsive Layout**: Works perfectly on mobile, tablet, and desktop
- **Accessibility**: WCAG compliant with proper ARIA labels

### 📋 Notes Management
- ✅ Create, Read, Update, Delete (CRUD) operations
- 🔍 Real-time search functionality
- 🔄 Sort by date or name (ascending/descending)
- 📄 Pagination support
- 💾 Auto-save with loading states
- 🗑️ Confirmation dialogs for delete operations

### 🔐 Authentication
- Secure login and registration
- JWT token-based authentication
- Form validation with visual feedback
- Password protection

### 🚀 Performance
- Optimized bundle size
- Change detection strategy
- Lazy loading ready
- Fast initial load time

## 🛠️ Tech Stack

- **Framework**: Angular 20
- **Language**: TypeScript 5.8
- **Styling**: Tailwind CSS 4.1
- **HTTP Client**: Angular HttpClient
- **Notifications**: SweetAlert2
- **Icons**: SVG icons (inline)
- **State Management**: RxJS 7.8
- **Build Tool**: Angular CLI

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Angular CLI 20

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd notes-ui
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
Create your environment configuration if needed.

4. **Start development server**
```bash
npm start
```

The app will open at `http://localhost:4200`

## 🚀 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run unit tests |
| `npm run lint` | Lint code |

## 📱 Usage

### Login/Register
1. Create an account on the registration page
2. Login with your credentials
3. JWT token is stored securely

### Managing Notes
1. **Create**: Fill in the form and click "Add Note"
2. **Search**: Use the search bar to filter notes
3. **Sort**: Choose sort field and order
4. **Edit**: Click edit button on any note
5. **Delete**: Click delete button (with confirmation)

### Navigation
- Notes page shows all your notes
- Pagination at the bottom
- Logout from navbar

## 🎨 Design Features

### Color Palette
- **Primary**: Blue (#3b82f6)
- **Danger**: Red (#ef4444)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Gradient**: Purple to Pink (#667eea → #764ba2)

### Components
- Glass-effect cards with backdrop blur
- Smooth hover transitions
- Loading spinners
- Toast notifications
- Confirmation dialogs

## 📂 Project Structure

```
notes-ui/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── login/          # Login component
│   │   │   ├── register/       # Registration component
│   │   │   ├── navbar/         # Navigation bar
│   │   │   └── notes/          # Notes CRUD component
│   │   ├── services/           # API services
│   │   ├── models/             # Data models
│   │   ├── guards/             # Route guards
│   │   └── interceptors/       # HTTP interceptors
│   ├── styles.css              # Global styles
│   └── ...
├── docs/                       # Documentation
├── tailwind.config.js          # Tailwind configuration
├── angular.json                # Angular configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🔧 Configuration

### Tailwind CSS
Custom configuration includes:
- Extended color palette
- Custom animations
- Line-clamp plugin
- Custom keyframes

### Angular
- Angular 20 with standalone components
- Change detection optimization
- Route guards for authentication
- HTTP interceptors for JWT

## 🌐 Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Development

### Code Style
- TypeScript strict mode enabled
- Proper error handling
- Component modularity
- Reusable utilities

### Best Practices
- ✅ Type safety with TypeScript
- ✅ Observable patterns with RxJS
- ✅ Proper error handling
- ✅ Loading states
- ✅ User feedback
- ✅ Accessibility
- ✅ Responsive design

## 📚 Documentation

For detailed documentation about the refactoring process and architecture, see [REFACTOR_GUIDE.md](./docs/REFACTOR_GUIDE.md)

## 🐛 Known Issues

None at the moment. Please report any issues on the GitHub issues page.

## 🎯 Roadmap

- [ ] Dark mode toggle
- [ ] Rich text editor
- [ ] Note categories/tags
- [ ] Export notes
- [ ] Note sharing
- [ ] PWA support
- [ ] Offline mode

## 📞 Support

For support, email support@notesapp.com or create an issue on GitHub.

## 🙏 Acknowledgments

- Angular Team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- SweetAlert2 for beautiful notifications

---

**Made with ❤️ using Angular 20 and Tailwind CSS**

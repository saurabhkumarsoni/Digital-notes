# 📝 Sticky Notes - Digital Notes Application

A full-featured digital notes application with real-time collaboration, encryption, templates, and more!

## ✨ Features

### Phase 1 Features
- 📁 **Folders & Organization** - Organize notes in folders
- 🏷️ **Tags** - Tag and categorize notes
- 📝 **Rich Text Editor** - Format your notes with rich text
- 💾 **Auto-save** - Never lose your work
- 📜 **Version History** - Track and restore previous versions
- 📎 **Attachments** - Attach files to your notes
- 👥 **User Management** - Secure authentication and authorization

### Phase 2 Features
- 🔐 **End-to-End Encryption** - Secure sensitive notes
- 📋 **Templates** - Pre-built note templates (Meeting Notes, Todo List, etc.)
- 📤 **Export** - Export notes to PDF, Markdown, HTML, or bulk export
- 🔗 **Sharing** - Share notes with granular permissions
- 🤝 **Real-time Collaboration** - Collaborate with others in real-time
- 🔍 **Advanced Search** - Powerful search capabilities
- 📊 **Activity Logs** - Audit trail for all actions

## 🚀 Tech Stack

### Backend
- Node.js + Express + TypeScript
- MongoDB (Database)
- Redis (Caching)
- Socket.io (Real-time)
- Bull (Job Queue)
- JWT Authentication
- Swagger API Documentation

### Frontend
- Angular 20
- Bootstrap 5
- Socket.io Client
- SweetAlert2

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB
- Redis (optional for development)
- npm or yarn

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/saurabhkumarsoni/Digital-notes.git
   cd Digital-notes
   ```

2. **Setup Backend**
   ```bash
   cd notes-api
   npm install
   
   # Create .env file
   cp .env.example .env
   # Edit .env with your configuration
   
   # Build the project
   npm run build
   
   # Run in development mode
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd notes-ui
   npm install
   
   # Start development server
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:4200
   - Backend: http://localhost:5000
   - API Docs: http://localhost:5000/api-docs

## 🌐 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Render (Free)

1. **Prerequisites:**
   - GitHub account (code already pushed!)
   - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (free tier)
   - [Upstash Redis](https://upstash.com) account (free tier, optional)
   - [Render](https://render.com) account (free tier)

2. **Setup Database:**
   - Create MongoDB Atlas cluster (M0 free tier)
   - Get connection string
   - Whitelist all IPs (0.0.0.0/0)

3. **Setup Redis (Optional):**
   - Create Upstash Redis database
   - Copy credentials

4. **Deploy to Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New" → "Blueprint"
   - Connect your GitHub repository
   - Configure environment variables:
     - `MONGO_URI`: Your MongoDB connection string
     - `JWT_SECRET`: Random 32+ character string
     - `CLIENT_ORIGIN`: Your frontend URL
     - `REDIS_HOST`: Your Redis host
     - `REDIS_PORT`: 6379
     - `REDIS_PASSWORD`: Your Redis password
   - Click "Apply"

5. **Wait for deployment** (5-10 minutes)
   - Backend: `https://notes-api.onrender.com`
   - Frontend: `https://notes-ui.onrender.com`

## 📚 API Documentation

Access the Swagger API documentation at: `http://localhost:5000/api-docs`

## 🧪 Testing

```bash
# Backend tests
cd notes-api
npm test

# Run tests with coverage
npm run test:coverage

# Frontend tests
cd notes-ui
npm test
```

## 🔧 Available Scripts

### Backend (notes-api)
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run seed:templates` - Seed template data

### Frontend (notes-ui)
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run lint` - Lint code

## 📝 Environment Variables

### Backend (.env)

```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/notes-app
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters-long
CLIENT_ORIGIN=https://your-frontend.onrender.com
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
LOG_LEVEL=info
```

## 🏗️ Project Structure

```
Digital-notes/
├── notes-api/              # Backend API
│   ├── controllers/        # Request handlers
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── validators/        # Request validators
│   ├── config/            # Configuration files
│   └── tests/             # Tests
├── notes-ui/              # Frontend Angular app
│   └── src/
│       ├── app/
│       │   ├── components/  # Angular components
│       │   └── services/    # Angular services
│       └── environments/    # Environment configs
├── render.yaml            # Render deployment config
├── DEPLOYMENT.md          # Deployment guide
└── README.md             # This file
```

## 🔐 Security Features

- JWT-based authentication
- Password hashing with argon2
- Input validation and sanitization
- Rate limiting
- Helmet.js security headers
- MongoDB injection prevention
- XSS protection
- End-to-end encryption for sensitive notes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👤 Author

**Saurabh Kumar**
- GitHub: [@saurabhkumarsoni](https://github.com/saurabhkumarsoni)

## 🙏 Acknowledgments

- Built with Claude Code
- Inspired by modern note-taking applications
- Thanks to all contributors!

## 🐛 Known Issues

- Render free tier services spin down after 15 minutes of inactivity
- First request after spin-down may take 30-60 seconds
- Redis is optional but recommended for production

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Offline support with PWA
- [ ] AI-powered note suggestions
- [ ] Integration with cloud storage (Google Drive, Dropbox)
- [ ] Advanced collaboration features (comments, mentions)
- [ ] Custom themes and layouts

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help

---

Made with ❤️ and ☕

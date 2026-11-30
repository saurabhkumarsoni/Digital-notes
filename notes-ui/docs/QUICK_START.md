# 🚀 Quick Start Guide

Get your NotesApp up and running in minutes!

## Prerequisites Check

Before you begin, make sure you have:
- ✅ Node.js v18+ installed
- ✅ npm v9+ installed
- ✅ A code editor (VS Code recommended)
- ✅ Terminal/Command line access

Check versions:
```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be v9.0.0 or higher
```

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

This will install all required packages including:
- Angular 20
- Tailwind CSS 4.1
- SweetAlert2
- And all other dependencies

### 2. Start Development Server
```bash
npm start
```

The application will:
- Compile the Angular project
- Start the development server
- Open your browser at `http://localhost:4200`

## First Time Setup

### Create an Account
1. Navigate to the registration page
2. Fill in:
   - First Name
   - Last Name
   - Username
   - Email
   - Password (min 6 characters)
3. Click "Create Account"

### Login
1. Enter your email and password
2. Click "Sign In"
3. You'll be redirected to the notes page

## Using the App

### Create Your First Note
1. See the form at the top
2. Enter a title
3. Write your note content
4. Click "Add Note"
5. See your note appear in the grid below!

### Search Notes
1. Use the search bar in the filter section
2. Type keywords from your note title or content
3. Results update in real-time

### Sort Notes
1. Choose sort field (Created Date, Updated Date, or Name)
2. Choose order (Ascending or Descending)
3. Notes update automatically

### Edit a Note
1. Click "Edit" button on any note
2. The form fills with note data
3. Make your changes
4. Click "Update Note"
5. Scroll back to see your updated note

### Delete a Note
1. Click "Delete" button on any note
2. Confirm in the popup dialog
3. Note is removed from the list

## Production Build

### Build for Production
```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Preview Production Build
```bash
# After building
cd dist/notes-ui/browser
npx http-server
```

## Common Issues & Solutions

### Port Already in Use
If port 4200 is busy:
```bash
ng serve --port 4300
```

### Module Not Found
Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind Styles Not Loading
Check that `tailwind.config.js` exists and restart the dev server.

### Build Errors
Clear the cache:
```bash
ng cache clean
npm run build
```

## Development Tips

### Hot Reload
Changes are automatically reflected in the browser. No manual refresh needed!

### Browser Console
Open DevTools (F12) to see any errors or logs.

### VS Code Extensions
Recommended extensions:
- Angular Language Service
- Tailwind CSS IntelliSense
- ESLint
- Prettier

## Project Structure Overview

```
notes-ui/
├── src/app/
│   ├── components/     # UI components
│   ├── services/       # API services
│   ├── models/         # TypeScript interfaces
│   └── guards/         # Route protection
├── styles.css          # Global styles
└── package.json        # Dependencies
```

## Available Routes

| Route | Description |
|-------|-------------|
| `/login` | Login page |
| `/register` | Registration page |
| `/notes` | Notes dashboard (protected) |

## API Configuration

If you need to change the API endpoint, update the service files in `src/app/services/`.

## Next Steps

1. ✅ Explore the notes functionality
2. ✅ Check out the documentation in `/docs`
3. ✅ Customize the theme colors in `styles.css`
4. ✅ Add your own features

## Need Help?

- 📖 Read [REFACTOR_GUIDE.md](./REFACTOR_GUIDE.md) for details
- 🐛 Report issues on GitHub
- 💬 Contact support

---

**Happy Coding! 🎉**

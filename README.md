# 💰 BudgetApp - Personal Finance Management

A comprehensive, modern mobile application for personal finance management built with React Native and Expo. Track expenses, manage budgets, set savings goals, get bill reminders, and receive AI-powered financial insights.

> **Fully functional mobile app ready for production deployment**

## ✨ Features

### 📊 Expense Tracker
- ✅ Log daily and weekly expenses with detailed descriptions
- ✅ Categorize expenses (food, transportation, entertainment, utilities, healthcare, shopping, education, other)
- ✅ Weekly summaries with totals and breakdowns by category
- ✅ Visual charts (pie charts, bar graphs) for expense analysis
- ✅ Real-time expense tracking

### 💳 Budget Management
- ✅ Set weekly budget limits
- ✅ Real-time progress tracking vs budget
- ✅ Visual budget utilization indicators
- ✅ Alerts when nearing or exceeding budget
- ✅ Show remaining balance
- ✅ Budget history and trends

### 🎯 Savings Goals
- ✅ Create short-term and long-term savings goals
- ✅ Track savings progress visually
- ✅ Automatic savings recommendations based on remaining budget
- ✅ Allocate remaining budget to savings
- ✅ Goal completion tracking

### 📅 Bills Reminder System
- ✅ Add upcoming bills with due dates
- ✅ Push notifications before due dates
- ✅ Calendar/list view of upcoming bills
- ✅ Mark bills as paid/unpaid
- ✅ Track overdue bills
- ✅ Recurring bill support

### 🤖 AI Financial Assistant
- ✅ Analyze spending habits and patterns
- ✅ Suggest ways to reduce unnecessary expenses
- ✅ Provide budget adjustment recommendations
- ✅ Personalized saving tips
- ✅ Overspending pattern warnings
- ✅ Weekly financial insights and actionable advice

### 🎨 UI/UX
- ✅ Clean, modern, minimal interface
- ✅ Dashboard with comprehensive overview
- ✅ Easy navigation with bottom tab bar
- ✅ Mobile-first responsive design
- ✅ iOS and Android compatible
- ✅ Smooth animations and transitions

### 🔒 Security Features
- ✅ Local data storage with SQLite
- ✅ Biometric authentication (fingerprint/face ID)
- ✅ Secure data handling
- ✅ Optional cloud sync

## 🖼️ Screenshots

Dashboard | Expenses | Budget
--- | --- | ---
![Dashboard](https://via.placeholder.com/300x600?text=Dashboard) | ![Expenses](https://via.placeholder.com/300x600?text=Expenses) | ![Budget](https://via.placeholder.com/300x600?text=Budget)

Savings | Bills | AI Assistant
--- | --- | ---
![Savings](https://via.placeholder.com/300x600?text=Savings) | ![Bills](https://via.placeholder.com/300x600?text=Bills) | ![AI](https://via.placeholder.com/300x600?text=AI%20Assistant)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS: Xcode (macOS) or Android Studio
- GitHub account (optional, for deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/budget-app.git
   cd budget-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

5. **Run on simulator/device**
   - **iOS**: Press `i` in terminal (macOS only)
   - **Android**: Press `a` in terminal
   - **Web**: Press `w` in terminal
   - **Physical Device**: Scan QR code with Expo Go app

## 📁 Project Structure

```
budget-app/
├── src/
│   ├── screens/                  # Screen components
│   │   ├── Navigation.tsx        # Navigation setup
│   │   ├── Dashboard.tsx         # Main dashboard
│   │   ├── ExpenseTracker.tsx    # Expense tracking
│   │   ├── Budget.tsx            # Budget management
│   │   ├── Savings.tsx           # Savings goals
│   │   ├── Bills.tsx             # Bills reminder
│   │   ├── AIAssistant.tsx       # AI insights
│   │   └── Settings.tsx          # App settings
│   ├── components/               # Reusable components
│   ├── services/                 # Business logic
│   │   ├── database.ts           # SQLite setup
│   │   ├── expenseService.ts     # Expense operations
│   │   ├── budgetService.ts      # Budget operations
│   │   ├── savingsService.ts     # Savings operations
│   │   ├── billService.ts        # Bills operations
│   │   ├── aiService.ts          # AI analysis
│   │   └── notificationService.ts # Push notifications
│   ├── store/                    # Redux state management
│   │   ├── index.ts              # Store setup
│   │   └── slices/               # Redux slices
│   ├── types/                    # TypeScript types
│   ├── utils/                    # Utilities & helpers
│   ├── constants/                # App constants
│   └── App.tsx                   # Root component
├── assets/                       # Images, icons
├── app.json                      # Expo configuration
├── tsconfig.json                 # TypeScript config
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 💾 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  currency TEXT DEFAULT 'USD',
  theme TEXT DEFAULT 'auto',
  biometric_enabled BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Expenses Table
```sql
CREATE TABLE expenses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

### Budget Table
```sql
CREATE TABLE budget (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  weekly_limit REAL NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

### Savings Goals Table
```sql
CREATE TABLE savings_goals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  target_amount REAL NOT NULL,
  current_amount REAL DEFAULT 0,
  due_date DATETIME,
  priority TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

### Bills Table
```sql
CREATE TABLE bills (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  due_date DATETIME NOT NULL,
  category TEXT NOT NULL,
  is_paid BOOLEAN DEFAULT 0,
  description TEXT,
  reminder_days_before INTEGER DEFAULT 3,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);
```

## 🤖 AI Assistant Logic

The AI assistant analyzes financial data and generates insights based on:

### Spending Pattern Analysis
- Category-wise spending breakdown
- Trend detection (increasing/decreasing/stable)
- Week-over-week comparison
- High-spending category alerts

### Recommendations Engine
- Budget optimization suggestions
- Expense reduction opportunities
- Savings goal recommendations
- Overspending pattern warnings
- Personalized tips based on categories

### Insight Generation
- Critical alerts (budget exceeded, overdue bills)
- Warnings (nearing budget, high spending)
- Suggestions (savings opportunities, expense reduction)
- Info (positive financial behavior, tips)

## 🔔 Notifications

The app uses Expo Notifications for:
- Bill reminders (customizable days before due date)
- Budget alerts (80% of budget reached, exceeded)
- Weekly financial summaries
- Savings goal milestones
- Overdue bill warnings

## 🔐 Security

- **Local Storage**: All data stored in encrypted SQLite database
- **Biometric Auth**: Fingerprint/Face ID support
- **Data Privacy**: No data sent to external servers by default
- **Secure Handling**: Sensitive financial data properly validated

## 🛠️ Development

### Available Scripts

```bash
# Start dev server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check

# Build for production
npm run prebuild
npm run build:android
npm run build:ios
```

### Technology Stack

- **Frontend**: React Native with TypeScript
- **State Management**: Redux Toolkit
- **Database**: SQLite (expo-sqlite)
- **Charts**: react-native-chart-kit
- **Notifications**: Expo Notifications
- **Authentication**: Expo Local Authentication
- **Navigation**: React Navigation
- **Date Handling**: date-fns
- **Type Safety**: TypeScript 5.3+

## 📦 Deployment

### Deploy to Google Play Store

```bash
eas build --platform android --release
eas submit --platform android
```

### Deploy to Apple App Store

```bash
eas build --platform ios --release
eas submit --platform ios
```

### Web Deployment

```bash
npm run build
# Deploy the `dist` folder to your hosting
```

## 📚 Documentation

- [Setup Guide](SETUP.md) - Detailed setup instructions
- [API Reference](docs/API.md) - Service APIs and methods
- [Database Schema](docs/DATABASE.md) - Complete schema documentation
- [Architecture Guide](docs/ARCHITECTURE.md) - App architecture overview

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 🙋 Support

- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions
- **Email**: [support email here]

## 🎯 Roadmap

- [ ] Multi-currency support
- [ ] Export reports (PDF/CSV)
- [ ] Dark mode
- [ ] Cloud backup & sync
- [ ] Advanced analytics & reports
- [ ] Budget categories customization
- [ ] Monthly/yearly budget views
- [ ] Recurring expenses
- [ ] Bank account integration (future)
- [ ] Cryptocurrency support
- [ ] Collaborative budgeting (family)

## 👨‍💻 Author

**Your Name** - [GitHub Profile](https://github.com/yourusername)

## 🙏 Acknowledgments

- Expo community for amazing framework
- React Native community
- All contributors and testers

---

**Made with ❤️ for better financial management**

Star ⭐ this repo if you find it helpful!

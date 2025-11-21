import { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { TutorialPage } from './components/TutorialPage';
import { BusinessModelPage } from './components/BusinessModelPage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<'tutorial' | 'business-model'>('tutorial');

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as 'tutorial' | 'business-model');
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  switch (currentPage) {
    case 'tutorial':
      return <TutorialPage onNavigate={handleNavigate} />;
    case 'business-model':
      return <BusinessModelPage onNavigate={handleNavigate} />;
    default:
      return <TutorialPage onNavigate={handleNavigate} />;
  }
}
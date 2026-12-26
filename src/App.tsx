import React from 'react';
import Historia from './components/Historia';
import { LanguageProvider } from './context/LanguageContext';

const App: React.FC = () => (
  <LanguageProvider>
    <Historia />
  </LanguageProvider>
);

export default App;

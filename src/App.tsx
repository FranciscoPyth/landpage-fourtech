import React from 'react';
import Header from './components/Header';
import Hero from './components/comercios/Hero';
import PainSection from './components/comercios/PainSection';
import HowSection from './components/comercios/HowSection';
import ProjectsSection from './components/ProjectsSection';
import FaqSection from './components/comercios/FaqSection';
import AboutSection from './components/AboutSection';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import { LanguageProvider } from './context/LanguageContext';

// Orden pensado para quien llega desde un mail: qué hacemos, qué le resuelve, verlo andar,
// prueba social, dudas y contacto. "Nosotros" queda al final para quien quiera conocer al equipo.
const App: React.FC = () => {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-cemento">
        <Header />
        <main>
          <Hero />
          <PainSection />
          <HowSection />
          <ProjectsSection />
          <FaqSection />
          <AboutSection />
          <ContactForm />
        </main>
        <Footer />
      </div>
    </LanguageProvider>
  );
};

export default App;

import React, { useState } from 'react';
import Hero from '../sections/Hero';
import ImpactStats from '../sections/ImpactStats';
import ServicesPractice from '../sections/ServicesPractice';
import Industries from '../sections/Industries';
import Approach from '../sections/Approach';
import CoreExpertise from '../sections/CoreExpertise';
import AboutWhyUs from '../sections/AboutWhyUs';
import ClientsMarquee from '../sections/ClientsMarquee';
import ContactCTA from '../sections/ContactCTA';

export default function HomePage() {
  const [selectedPracticeIndex, setSelectedPracticeIndex] = useState(0);

  const handleSelectPractice = (index, shouldScroll = true) => {
    setSelectedPracticeIndex(index);
    if (shouldScroll) {
      const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.getElementById('services');
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  return (
    <main>
      <Hero onSelectPractice={handleSelectPractice} />
      <ImpactStats />
      <ServicesPractice
        selectedIndex={selectedPracticeIndex}
        setSelectedIndex={setSelectedPracticeIndex}
      />
      <Industries />
      <Approach />
      <CoreExpertise />
      <AboutWhyUs />
      <ClientsMarquee />
      <ContactCTA />
    </main>
  );
}

import React, { useState } from 'react';
import Hero from '../sections/Hero';
import AboutWhyUs from '../sections/AboutWhyUs';
import ServicesPractice from '../sections/ServicesPractice';
import CoreExpertise from '../sections/CoreExpertise';
import ImpactStats from '../sections/ImpactStats';
import Approach from '../sections/Approach';
import Industries from '../sections/Industries';
import ClientsMarquee from '../sections/ClientsMarquee';
import SkillUpPromotion from '../components/ui/SkillUpPromotion';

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
    <main className="page-cards-main">
      <Hero onSelectPractice={handleSelectPractice} />
      <AboutWhyUs />
      <ServicesPractice
        selectedIndex={selectedPracticeIndex}
        setSelectedIndex={setSelectedPracticeIndex}
      />
      <CoreExpertise />
      <ImpactStats />
      <Approach />
      <Industries />
      <ClientsMarquee />
      <SkillUpPromotion />
    </main>
  );
}

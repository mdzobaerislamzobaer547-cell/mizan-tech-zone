import React from 'react';
import { Cpu, Award, Users, Globe, Mail, MapPin, Phone } from 'lucide-react';

const About = () => {
  return (
    <div className="pb-12">
      {/* Hero */}
      <section className="bg-bg-main py-16 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-main mb-4 tracking-tight">Innovation at <span className="text-primary">Heart</span>.</h1>
          <p className="text-base text-text-muted max-w-xl mx-auto leading-relaxed">
            MIZAN TECH ZONE provides tech enthusiasts with high-quality accessories that combine performance and aesthetics.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-text-main mb-6">Our Mission</h2>
          <p className="text-text-muted leading-relaxed max-w-2xl mx-auto">
            We are dedicated to bringing the latest and most reliable tech accessories to our customers. 
            Our focus is on quality, innovation, and exceptional service.
          </p>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-border-subtle">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-xs font-bold text-primary uppercase tracking-[0.3em] mb-6">Our Identity</h2>
          <div className="space-y-6 text-lg text-text-muted leading-relaxed">
            <p>
              Mizan Tech Zone is a premium tech accessories brand established in 2025, based in Naogaon, Bangladesh. 
              We offer a curated selection of high-quality gadgets and mobile accessories designed to elevate your digital lifestyle.
            </p>
            <p>
              Focused on quality, reliability, and customer satisfaction, we deliver a seamless and secure shopping experience. 
              Our vision is to become a trusted name in tech, bringing modern innovation within everyone’s reach.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

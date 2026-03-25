import React from 'react';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';

const Branches = () => {
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getStatus = () => {
    const day = currentTime.getDay(); // 0 = Sunday, 1 = Monday, ..., 5 = Friday, 6 = Saturday
    const hour = currentTime.getHours();
    
    // Closed on Friday (5)
    if (day === 5) return { text: "Closed Now", isOpen: false };
    
    // Open Sat - Thu (6, 0, 1, 2, 3, 4) from 10:00 AM (10) to 8:00 PM (20)
    if (hour >= 10 && hour < 20) {
      return { text: "Open Now", isOpen: true };
    }
    
    return { text: "Closed Now", isOpen: false };
  };

  const status = getStatus();

  const branches = [
    {
      name: "Main Branch - Naogaon",
      address: "Main Road Nowduly Bazar, Atrai, Naogaon, Bangladesh",
      phone: "+880 1304-667755",
      email: "mijantechzone@gmail.com",
      hours: "Sat - Thu: 10:00 AM - 8:00 PM",
      mapUrl: "https://maps.app.goo.gl/KMKko7NAkCJhHjd5A?g_st=ac"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-text-main mb-4 tracking-tight">Our <span className="text-primary">Branches</span></h1>
        <p className="text-text-muted max-w-2xl mx-auto">
          Visit us at our physical locations to experience our products first-hand and get expert advice from our team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {branches.map((branch, index) => (
          <div key={index} className="bg-bg-card border border-border-subtle rounded-[2rem] overflow-hidden group hover:border-primary/50 transition-all duration-300">
            <div className="h-48 bg-bg-input relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent opacity-60"></div>
              <div className="absolute bottom-4 left-6">
                <span className={`${status.isOpen ? 'bg-emerald-500' : 'bg-red-500'} text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest`}>
                  {status.text}
                </span>
              </div>
              {/* Placeholder for Map/Image */}
              <div className="w-full h-full flex items-center justify-center text-text-muted/20">
                <MapPin className="w-20 h-20" />
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              <h3 className="text-xl font-bold text-text-main">{branch.name}</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <p className="text-sm text-text-muted">{branch.address}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-sm text-text-muted">{branch.phone}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Clock className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-sm text-text-muted">{branch.hours}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-sm text-text-muted">{branch.email}</p>
                </div>
              </div>

              <a 
                href={branch.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-bg-input border border-border-subtle text-text-main py-3 rounded-xl font-bold hover:bg-primary hover:text-bg-main transition-all duration-300 flex items-center justify-center"
              >
                Get Directions
              </a>
            </div>
          </div>
        ))}

        {/* Coming Soon Card */}
        <div className="bg-bg-card border border-border-subtle border-dashed rounded-[2rem] p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
          <div className="bg-bg-input p-6 rounded-full">
            <MapPin className="w-10 h-10 text-text-muted/40" />
          </div>
          <h3 className="text-xl font-bold text-text-main opacity-50">More Branches Coming Soon</h3>
          <p className="text-sm text-text-muted opacity-50">We are expanding to bring Mizan Tech Zone closer to you.</p>
        </div>
      </div>
    </div>
  );
};

export default Branches;

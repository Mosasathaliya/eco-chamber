"use client";

import { Waves } from 'lucide-react';

const Header = () => {
  return (
    <header className="w-full py-6 px-4 md:px-8 flex items-center justify-center shadow-md bg-card sticky top-0 z-50">
      <div className="flex items-center space-x-3 logo">
        <Waves className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-headline font-bold text-primary">Echo Chamber</h1>
      </div>
    </header>
  );
};

export default Header;

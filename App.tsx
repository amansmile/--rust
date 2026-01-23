import React from 'react';
import DesktopPet from './components/DesktopPet';

const App: React.FC = () => {
  return (
    <div 
      className="w-screen h-screen relative overflow-hidden" 
      style={{ background: 'transparent' }}
    >
      <DesktopPet initialPosition={{ x: 50, y: 50 }} />
    </div>
  );
};

export default App;
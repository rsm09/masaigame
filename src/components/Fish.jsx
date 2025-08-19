import React, { useEffect, useRef, memo } from 'react';

const Fish = ({ position, rotation, gameActive }) => {
  const fishRef = useRef(null);

  useEffect(() => {
    if (fishRef.current) {
      fishRef.current.style.transform = `translateY(${position}px) rotate(${rotation}deg)`;
    }
  }, [position, rotation]);

  // Calculate responsive sizes based on viewport width
  const getResponsiveSizes = () => {
    const viewportWidth = window.innerWidth;
    let fishWidth, fishHeight;
    
    if (viewportWidth < 500) {
      // Mobile
      fishWidth = 40;
      fishHeight = 25;
    } else if (viewportWidth < 768) {
      // Tablet
      fishWidth = 50;
      fishHeight = 30;
    } else {
      // Desktop
      fishWidth = 60;
      fishHeight = 35;
    }
    
    return { fishWidth, fishHeight };
  };
  
  const { fishWidth, fishHeight } = getResponsiveSizes();
  
  return (
    <div
      ref={fishRef}
      className="fish"
      style={{
        position: 'absolute',
        left: '50px',
        width: `${fishWidth}px`,
        height: `${fishHeight}px`,
        backgroundColor: '#FF8C00', /* Changed to orange to match theme */
        borderRadius: '50% 50% 50% 50%',
        transition: gameActive ? 'transform 0.1s' : 'none',
        boxShadow: '0 0 10px rgba(255, 140, 0, 0.5)', /* Updated shadow to match */
        border: '2px solid #E67300', /* Darker orange border */
      }}
    >
      <div 
        style={{
          position: 'absolute',
          left: '-15px',
          top: '12px',
          width: '20px',
          height: '12px',
          backgroundColor: '#FF8C00', /* Changed to orange */
          borderRadius: '50% 0 0 50%',
          border: '1px solid #E67300', /* Darker orange border */
          borderRight: 'none',
        }}
      />
      <div 
        style={{
          position: 'absolute',
          right: '10px',
          top: '7px',
          width: '12px',
          height: '12px',
          backgroundColor: 'white',
          borderRadius: '50%',
          border: '2px solid black',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-10px',
          right: '25px',
          width: '15px',
          height: '15px',
          backgroundColor: '#FF8C00', /* Changed to orange */
          clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
          border: '1px solid #E67300', /* Darker orange border */
        }}
      />
    </div>
  );
};

export default memo(Fish);
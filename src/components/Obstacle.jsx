import React, { memo, useEffect, useState } from 'react';

const Obstacle = ({ position, height, isTop }) => {
  // Calculate responsive sizes based on viewport width
  const [obstacleWidth, setObstacleWidth] = useState(80);
  
  useEffect(() => {
    const handleResize = () => {
      const viewportWidth = window.innerWidth;
      
      if (viewportWidth < 500) {
        // Mobile
        setObstacleWidth(60);
      } else if (viewportWidth < 768) {
        // Tablet
        setObstacleWidth(70);
      } else {
        // Desktop
        setObstacleWidth(80);
      }
    };
    
    // Set initial width
    handleResize();
    
    // Add event listener for window resize
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  const obstacleStyle = {
    position: 'absolute',
    width: `${obstacleWidth}px`,
    backgroundColor: '#2E8B57',
    border: '3px solid #1a5c38',
    borderRadius: '8px',
    boxShadow: '0 0 10px rgba(0,0,0,0.3)',
    left: `${position}px`,
  };

  if (isTop) {
    obstacleStyle.top = 0;
    obstacleStyle.height = `${height}px`;
  } else {
    obstacleStyle.bottom = 0;
    obstacleStyle.height = `${height}px`;
  }

  return (
    <div style={obstacleStyle}>
      <div 
        style={{
          position: 'absolute',
          width: `${obstacleWidth + 10}px`,
          height: '25px',
          backgroundColor: '#2E8B57',
          border: '3px solid #1a5c38',
          left: '-5px',
          [isTop ? 'bottom' : 'top']: '0px',
          borderRadius: '8px',
        }}
      />
    </div>
  );
};

export default memo(Obstacle);
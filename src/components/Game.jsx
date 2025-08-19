import React, { useState, useEffect, useRef, useCallback } from 'react';
import Fish from './Fish';
import Obstacle from './Obstacle';

const Game = () => {
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [fishPosition, setFishPosition] = useState(250);
  const [fishRotation, setFishRotation] = useState(0);
  const [obstacles, setObstacles] = useState([]);
  const gameAreaRef = useRef(null);
  const gameLoopRef = useRef(null);
  const obstacleIdRef = useRef(0);
  
  // Use state to track game area dimensions based on screen size
  const [gameAreaWidth, setGameAreaWidth] = useState(800);
  const [gameAreaHeight, setGameAreaHeight] = useState(500);
  const gravity = 0.005; // Reduced gravity to make fish fall slower
  const jumpStrength = - 50; // Reduced jump strength for more control
  const [obstacleSpeed, setObstacleSpeed] = useState(5); // Slowed down obstacles
  const gapSize = 180;
  
  const startGame = () => {
    setGameActive(true);
    setGameOver(false);
    setScore(0);
    setFishPosition(250);
    setFishRotation(0);
    setObstacles([]);
    obstacleIdRef.current = 0;
    
    // Add a series of small jumps to keep the fish stable at the beginning
    setTimeout(() => {
      setFishPosition(prev => prev - 5);
      setFishRotation(-15);
      
      // Add more small jumps to give player time to react
      setTimeout(() => {
        setFishPosition(prev => prev - 3);
        setFishRotation(-10);
        
        setTimeout(() => {
          setFishPosition(prev => prev - 3);
          setFishRotation(-10);
        }, 300);
      }, 300);
    }, 50);
  };

  const handleClick = useCallback(() => {
    if (gameOver) {
      startGame();
      return;
    }
    
    if (!gameActive) {
      startGame();
    } else {
      // Jump
      setFishRotation(-30);
      setFishPosition(prev => prev + jumpStrength);
    }
  }, [gameActive, gameOver]);

  const handleKeyDown = useCallback((e) => {
    if (e.code === 'Space') {
      handleClick();
    }
  }, [handleClick]);

  // Load high score from localStorage on component mount
  useEffect(() => {
    const savedHighScore = localStorage.getItem('flappyFishHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  // Handle window resize to make the game responsive
  useEffect(() => {
    const handleResize = () => {
      // Get the viewport width
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Calculate new game area dimensions based on screen size
      let newWidth, newHeight, newSpeed;
      
      if (viewportWidth < 500) {
        // Mobile devices
        newWidth = Math.min(viewportWidth - 40, 350);
        newHeight = Math.min(viewportHeight - 200, 400);
        newSpeed = 3; // Slower speed for smaller screens
      } else if (viewportWidth < 768) {
        // Tablets
        newWidth = Math.min(viewportWidth - 60, 500);
        newHeight = Math.min(viewportHeight - 200, 450);
        newSpeed = 4;
      } else {
        // Desktops
        newWidth = Math.min(viewportWidth - 80, 800);
        newHeight = Math.min(viewportHeight - 200, 500);
        newSpeed = 5;
      }
      
      setGameAreaWidth(newWidth);
      setGameAreaHeight(newHeight);
      setObstacleSpeed(newSpeed);
    };
    
    // Set initial dimensions
    handleResize();
    
    // Add event listener for window resize
    window.addEventListener('resize', handleResize);
    
    // Add event listener for keydown
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]); // Ensure handleKeyDown is in the dependency array

  useEffect(() => {
    if (!gameActive) return;

    let velocity = 0;
    let obstacleTimer = 0;

    const gameLoop = () => {
      // Update fish position with gravity
      velocity += gravity;
      setFishPosition(prev => {
        const newPosition = prev + velocity;
        
        // Gradually rotate the fish downward, but more slowly
        setFishRotation(prev => Math.min(prev + 1.5, 45));
        
        // Check if fish hits the ground or ceiling
        if (newPosition >= gameAreaHeight - 30 || newPosition <= 0) {
          setGameActive(false);
          setGameOver(true);
          return prev;
        }
        
        return newPosition;
      });

      // Update obstacles
      setObstacles(prev => {
        // Move obstacles
        const updatedObstacles = prev.map(obs => ({
          ...obs,
          position: obs.position - obstacleSpeed,
        }));

        // Remove obstacles that are off-screen
        const filteredObstacles = updatedObstacles.filter(obs => obs.position > -100);

        // Check for collisions
        const fishHitbox = {
          left: 50,
          right: 90,
          top: fishPosition,
          bottom: fishPosition + 30,
        };

        for (const obs of filteredObstacles) {
          // Top obstacle
          if (
            fishHitbox.right > obs.position &&
            fishHitbox.left < obs.position + 60 &&
            fishHitbox.top < obs.topHeight
          ) {
            setGameActive(false);
            setGameOver(true);
          }

          // Bottom obstacle
          if (
            fishHitbox.right > obs.position &&
            fishHitbox.left < obs.position + 60 &&
            fishHitbox.bottom > gameAreaHeight - obs.bottomHeight
          ) {
            setGameActive(false);
            setGameOver(true);
          }

          // Increase score when fish passes an obstacle
          if (obs.position + 60 < fishHitbox.left && !obs.passed) {
            obs.passed = true;
            setScore(prev => {
              const newScore = prev + 1;
              // Update high score if current score is higher
              if (newScore > highScore) {
                setHighScore(newScore);
                localStorage.setItem('flappyFishHighScore', newScore.toString());
              }
              return newScore;
            });
          }
        }

        return filteredObstacles;
      });

      // Add new obstacles with a delay at the start
      obstacleTimer++;
      if (obstacleTimer >= 150) {
        obstacleTimer = 0;
        const topHeight = Math.floor(Math.random() * (gameAreaHeight - gapSize - 120)) + 60;
        const bottomHeight = gameAreaHeight - topHeight - gapSize;

        setObstacles(prev => [
          ...prev,
          {
            id: obstacleIdRef.current++,
            position: gameAreaWidth + 100, // Start obstacles further to the right
            topHeight,
            bottomHeight,
            passed: false,
          },
        ]);
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameActive]);

  return (
    <div 
      ref={gameAreaRef}
      className="game-area"
      onClick={handleClick}
      style={{
        position: 'relative',
        width: `${gameAreaWidth}px`,
        height: `${gameAreaHeight}px`,
        background: 'linear-gradient(to bottom, #87CEEB, #1E90FF)',
        overflow: 'hidden',
        cursor: 'pointer',
        borderRadius: '10px',
        boxShadow: '0 0 20px rgba(0, 0, 0, 0.3)',
        border: '4px solid #4682B4',
        margin: '0 auto', // Center the game area
        maxWidth: '100%', // Ensure it doesn't overflow the viewport
      }}
    >
      <Fish 
        position={fishPosition} 
        rotation={fishRotation}
        gameActive={gameActive}
      />
      
      {obstacles.map(obstacle => (
        <React.Fragment key={obstacle.id}>
          <Obstacle 
            position={obstacle.position} 
            height={obstacle.topHeight} 
            isTop={true} 
          />
          <Obstacle 
            position={obstacle.position} 
            height={obstacle.bottomHeight} 
            isTop={false} 
          />
        </React.Fragment>
      ))}

      {/* Water surface effect */}
      <div 
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '20px',
          background: 'linear-gradient(to bottom, rgba(0,119,182,0.3), rgba(0,119,182,0.6))',
        }}
      />

      {/* Score display */}
      <div className="score">
        Score: {score} | High Score: {highScore}
      </div>

      {/* Start screen */}
      {!gameActive && !gameOver && (
        <div className="game-message">
          Click to Start
        </div>
      )}

      {/* Game over screen */}
      {gameOver && (
        <div className="game-message">
          Game Over! Score: {score}
          <br />
          {score === highScore && score > 0 && (
            <div style={{ color: '#FFD700', marginTop: '10px', fontSize: '24px', fontWeight: 'bold' }}>
              🏆 New High Score! 🏆
            </div>
          )}
          <div style={{ marginTop: '5px' }}>
            High Score: {highScore}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              startGame();
            }}
            style={{
              marginTop: '20px',
              padding: '12px 24px',
              fontSize: '18px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#45a049';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#4CAF50';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};

export default Game;
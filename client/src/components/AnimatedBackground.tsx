import React, { useEffect, useState } from 'react';
import './LoginScreen.css';

const AnimatedBackground = ({ children }: { children: React.ReactNode }) => {
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);

  useEffect(() => {
    const updateDimensions = () => {
      setScreenWidth(window.innerWidth);
      setScreenHeight(window.innerHeight);
    };
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const horizontal = () => {
    const horizontal = screenWidth / 50;
    const elements = [];

    for (let index = 0; index < horizontal; index++) {
      elements.push(
        <div 
          key={index} 
          className="boxColor" 
          style={{ 
            height: '50px', 
            width: '50px', 
            backgroundColor: '#1f1f1f', 
            marginRight: '4px', 
            display: 'inline-block' 
          }}
        ></div>
      )
    }
    return elements;
  }

  const showBoxes = () => {
    const vertical = screenHeight / 50;
    const elements = [];

    for (let index = 0; index < vertical; index++) {
      elements.push(
        <div key={index} className="boxCover">
          {horizontal()}
        </div>
      )
    }
    return elements;
  }

  function resetBoxColor(element: HTMLElement) {
    element.style.backgroundColor = "#1f1f1f";
  }

  useEffect(() => {
    const boxes = document.querySelectorAll(".boxColor");

    boxes.forEach((box) => {
      const element = box as HTMLElement;
      element.addEventListener("mouseover", () => {
        element.style.backgroundColor = "#00f700"; 
      });

      element.addEventListener("mouseout", () => {
        setTimeout(() => {
          resetBoxColor(element);
        }, 400);
      });
    });
  }, [screenWidth, screenHeight]);

  return (
    <div className="fullScreen">
      {showBoxes()}
      
      <div className="loginContainer">
        {children}
      </div>
    </div>
  );
};

export default AnimatedBackground;

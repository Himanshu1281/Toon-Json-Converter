import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../components/LoginScreen.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);
  const navigate = useNavigate();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="fullScreen">
      {showBoxes()}

      <div className="loginContainer">
        <div className="loginContent">
          <h1 className="welcomeText">Welcome Back</h1>
          
          {error && <p className="text-red-400 mb-4 text-xs">{error}</p>}

          <form onSubmit={handleSubmit} className="loginForm">
            <input
              type="email"
              placeholder="Username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="inputField"
              required
            />
            
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="inputField"
              required
            />

            <button type="submit" className="loginButton">Login</button>
          </form>

          <p className="mt-8 text-gray-500 text-xs">
            Don't have an account? <Link to="/register" className="text-[#0077ff] hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

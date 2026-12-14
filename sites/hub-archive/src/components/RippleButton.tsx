import React, { useState } from 'react';

interface RippleWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

/**
 * Click-origin ink fill ripple (inspired by onetake ui-reel §9 `pressFill`).
 */
export const RippleButton: React.FC<RippleButtonProps> = ({
  children,
  className = '',
  onClick,
  ...rest
}) => {
  const [waves, setWaves] = useState<RippleWave[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * 2.1;
    const id = Date.now() + Math.random();
    setWaves((prev) => [...prev.slice(-2), { id, x, y, size }]);
    window.setTimeout(() => {
      setWaves((prev) => prev.filter((w) => w.id !== id));
    }, 520);
    onClick?.(e);
  };

  return (
    <button
      {...rest}
      className={`ripple-btn ${className}`}
      onClick={handleClick}
    >
      {waves.map((w) => (
        <span
          key={w.id}
          className="ripple-wave"
          style={{
            left: w.x,
            top: w.y,
            width: w.size,
            height: w.size,
          }}
        />
      ))}
      <span className="ripple-label">{children}</span>
    </button>
  );
};

import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import ImageZoom from './src/components/ui/ImageZoom';

const App = () => {
  const [src, setSrc] = useState('https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop');
  return (
    <div style={{ display: 'flex', gap: '20px', padding: '50px' }}>
      <div style={{ width: '400px' }}>
        <ImageZoom src={src} alt="test" />
      </div>
      <div>
        <button onClick={() => setSrc('https://images.unsplash.com/photo-1416879598555-23c467a90947?w=600&h=600&fit=crop')}>Img 2</button>
        <button onClick={() => setSrc('https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop')}>Img 1</button>
      </div>
    </div>
  );
};

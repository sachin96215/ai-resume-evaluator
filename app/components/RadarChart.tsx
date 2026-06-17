import React, { useEffect, useState } from 'react';

interface RadarData {
  [key: string]: number; // key: metric name, value: score 0-100
}

export const RadarChart = ({ data }: { data: RadarData }) => {
  const metrics = Object.keys(data);
  const numMetrics = metrics.length;
  const radius = 120;
  const center = 160; // 320x320 SVG
  const angleStep = (Math.PI * 2) / numMetrics;

  const getPoint = (value: number, index: number) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const [animatedData, setAnimatedData] = useState<number[]>(Array(numMetrics).fill(0));

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAnimatedData(Object.values(data));
    }, 100);
    return () => clearTimeout(timeout);
  }, [data]);

  const points = animatedData.map((val, i) => getPoint(val, i));
  const pointsString = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-3xl border border-gray-100 shadow-sm relative w-full justify-center no-print my-4 hover:shadow-lg transition-shadow duration-300">
      <h3 className="text-xl font-bold text-gray-800 mb-6 absolute top-6 left-8">Skills Analysis</h3>
      <svg width="320" height="320" className="overflow-visible mt-8">
        {/* Draw background grid */}
        {[20, 40, 60, 80, 100].map((level) => {
          const bgPoints = metrics.map((_, i) => getPoint(level, i));
          const bgPointsString = bgPoints.map((p) => `${p.x},${p.y}`).join(' ');
          return (
            <polygon
              key={level}
              points={bgPointsString}
              fill={level % 40 === 0 ? "rgba(243, 244, 246, 0.5)" : "none"}
              stroke="#e5e7eb"
              strokeWidth="1"
              strokeDasharray={level < 100 ? "4 4" : "none"}
            />
          );
        })}
        
        {/* Draw axes */}
        {metrics.map((_, i) => {
          const p = getPoint(100, i);
          return (
            <line
              key={`axis-${i}`}
              x1={center}
              y1={center}
              x2={p.x}
              y2={p.y}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          );
        })}

        {/* Draw data polygon */}
        <polygon
          points={pointsString}
          fill="rgba(96, 107, 235, 0.25)"
          stroke="#606beb"
          strokeWidth="3"
          strokeLinejoin="round"
          className="transition-all duration-1000 ease-out"
        />

        {/* Draw data points */}
        {points.map((p, i) => (
          <circle
            key={`dot-${i}`}
            cx={p.x}
            cy={p.y}
            r="4"
            fill="#fff"
            stroke="#606beb"
            strokeWidth="2"
            className="transition-all duration-1000 ease-out"
          />
        ))}

        {/* Draw labels */}
        {metrics.map((metric, i) => {
          // Push labels outside the 100% radius
          const p = getPoint(128, i);
          
          // Adjust text anchoring based on position
          let anchor = "middle";
          if (p.x < center - 10) anchor = "end";
          if (p.x > center + 10) anchor = "start";

          return (
            <text
              key={`label-${i}`}
              x={p.x}
              y={p.y}
              textAnchor={anchor}
              alignmentBaseline="middle"
              className="text-sm font-semibold fill-gray-600"
            >
              {metric}
            </text>
          );
        })}
      </svg>
    </div>
  );
};

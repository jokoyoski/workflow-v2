import React from 'react'

interface PieChartData {
  name: string
  value: number
  color: string
  percentage: number
}

interface PieChartProps {
  data: PieChartData[]
  size?: number
  strokeWidth?: number
}

const PieChart: React.FC<PieChartProps> = ({ data, size = 200, strokeWidth = 30 }) => {
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  // Filter out items with 0 values
  const filteredData = data.filter(item => item.value > 0)
  
  if (filteredData.length === 0) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e9ecef"
            strokeWidth={strokeWidth}
          />
        </svg>
        <div className="text-center mt-2">
          <div className="fw-bold text-success">All Clear!</div>
          <small className="text-muted">No pending work</small>
        </div>
      </div>
    )
  }

  let cumulativePercentage = 0

  return (
    <div className="d-flex flex-column align-items-center">
      <svg width={size} height={size} className="pie-chart">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        
        {/* Data segments */}
        {filteredData.map((item, index) => {
          const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`
          const strokeDashoffset = -cumulativePercentage * circumference / 100
          cumulativePercentage += item.percentage

          return (
            <circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
              style={{
                transition: 'stroke-dasharray 0.3s ease-in-out',
              }}
            />
          )
        })}

        {/* Center text */}
        <text
          x={center}
          y={center - 10}
          textAnchor="middle"
          className="fw-bold"
          fontSize="18"
          fill="#1e293b"
        >
          {filteredData.reduce((sum, item) => sum + item.value, 0)}
        </text>
        <text
          x={center}
          y={center + 8}
          textAnchor="middle"
          fontSize="12"
          fill="#64748b"
        >
          Total Items
        </text>
      </svg>

      {/* Legend */}
      <div className="mt-3" style={{ maxWidth: size }}>
        {filteredData.map((item, index) => (
          <div key={index} className="d-flex align-items-center mb-2">
            <div
              className="rounded-circle me-2"
              style={{
                width: '12px',
                height: '12px',
                backgroundColor: item.color,
                minWidth: '12px'
              }}
            />
            <div className="flex-grow-1 d-flex justify-content-between align-items-center">
              <span className="small fw-medium">{item.name}</span>
              <div className="text-end ms-2">
                <span className="small fw-bold">{item.value}</span>
                <span className="small text-muted ms-1">({item.percentage}%)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PieChart 
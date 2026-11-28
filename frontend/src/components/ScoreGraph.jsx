import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const SEVERITY_COLORS = {
  None: '#22c55e',
  Mild: '#eab308',
  Moderate: '#f97316',
  Severe: '#ef4444'
}

function ScoreGraph({ result, type = 'bar' }) {
  if (!result) return null
  
  const { probabilities, phq9_total, severity_score, predicted_level } = result
  
  const barData = Object.entries(probabilities).map(([level, probability]) => ({
    name: level,
    probability: (probability * 100).toFixed(1),
    fill: SEVERITY_COLORS[level]
  }))
  
  const pieData = Object.entries(probabilities).map(([level, probability]) => ({
    name: level,
    value: parseFloat((probability * 100).toFixed(1)),
    color: SEVERITY_COLORS[level]
  }))
  
  if (type === 'pie') {
    return (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({ name, value }) => `${name}: ${value}%`}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-3xl font-bold text-primary-600">{phq9_total}</p>
          <p className="text-sm text-gray-500">PHQ-9 Score</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-3xl font-bold" style={{ color: SEVERITY_COLORS[predicted_level] }}>
            {severity_score.toFixed(0)}%
          </p>
          <p className="text-sm text-gray-500">Severity Score</p>
        </div>
        <div className={`rounded-xl p-4 severity-${predicted_level.toLowerCase()}`}>
          <p className="text-2xl font-bold">{predicted_level}</p>
          <p className="text-sm opacity-75">Predicted Level</p>
        </div>
      </div>
      
      <div className="h-64">
        <p className="text-sm font-medium text-gray-700 mb-2">Probability Distribution</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[0, 100]} unit="%" />
            <YAxis type="category" dataKey="name" width={80} />
            <Tooltip formatter={(value) => `${value}%`} />
            <Bar dataKey="probability" radius={[0, 4, 4, 0]}>
              {barData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default ScoreGraph

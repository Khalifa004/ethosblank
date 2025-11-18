import { ReactNode } from 'react'

interface MetricProps {
  label: string
  value: string | ReactNode
  className?: string
}

export default function Metric({ label, value, className = '' }: MetricProps) {
  return (
    <div className={className}>
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className="text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  )
}



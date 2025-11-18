interface InfoRowProps {
  label: string
  value: string
  className?: string
}

export default function InfoRow({ label, value, className = '' }: InfoRowProps) {
  return (
    <div className={`flex justify-between items-center py-3 border-b border-gray-200/50 last:border-0 ${className}`}>
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}


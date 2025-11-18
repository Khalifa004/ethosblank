import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export default function Card({ children, className = '' }: CardProps) {
  const hasPadding = !className.includes('p-0')
  return (
    <div className={`bg-gray-50 rounded-3xl neumorphic-card ${hasPadding ? 'p-8' : ''} ${className}`}>
      {children}
    </div>
  )
}


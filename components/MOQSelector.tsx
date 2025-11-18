'use client'

import { useState, useEffect } from 'react'

interface MOQSelectorProps {
  minimum: number
  presetOptions?: number[]
  value?: number | null
  onChange?: (value: number | null) => void
}

export default function MOQSelector({ minimum = 50, presetOptions = [50, 100, 250, 500, 1000], value: controlledValue, onChange }: MOQSelectorProps) {
  const [selectedValue, setSelectedValue] = useState<number | null>(null)
  const [customValue, setCustomValue] = useState<string>('')
  const [error, setError] = useState<string>('')

  // Sync with controlled value if provided
  useEffect(() => {
    if (controlledValue !== undefined) {
      if (controlledValue === null) {
        setSelectedValue(null)
        setCustomValue('')
      } else {
        // Check if it's a preset value
        if (presetOptions.includes(controlledValue)) {
          setSelectedValue(controlledValue)
          setCustomValue('')
        } else {
          setSelectedValue(null)
          setCustomValue(controlledValue.toString())
        }
      }
      setError('')
    }
  }, [controlledValue, presetOptions])

  const handlePresetClick = (value: number) => {
    setSelectedValue(value)
    setCustomValue('')
    setError('')
    onChange?.(value)
  }

  const handleCustomInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomValue(value)
    setSelectedValue(null)
    
    if (value === '') {
      setError('')
      onChange?.(null)
      return
    }

    const numValue = parseInt(value, 10)
    if (isNaN(numValue)) {
      setError('Please enter a valid number')
      onChange?.(null)
    } else if (numValue < minimum) {
      setError(`Minimum order quantity is ${minimum} units`)
      onChange?.(null)
    } else {
      setError('')
      onChange?.(numValue)
    }
  }

  const currentQuantity = selectedValue || (customValue && !error ? parseInt(customValue, 10) : null)

  return (
    <div>
      <div className="mb-2">
        <h2 className="text-base font-semibold text-gray-900 mb-0.5">Select MOQ</h2>
        <p className="text-xs text-gray-500">Min. {minimum} units</p>
      </div>

      {/* Quick Select Buttons - Compact inline */}
      <div className="mb-2 flex flex-wrap gap-1.5">
        {presetOptions
          .filter(option => option >= minimum)
          .map((option) => (
            <button
              key={option}
              onClick={() => handlePresetClick(option)}
              className={`py-1 px-2.5 rounded-lg text-xs font-medium transition-all ${
                selectedValue === option
                  ? 'bg-gray-900 text-white shadow-lg'
                  : 'neumorphic-button text-gray-700'
              }`}
            >
              {option.toLocaleString()}
            </button>
          ))}
      </div>

      {/* Custom Input */}
      <div>
        <div className="relative">
          <input
            id="custom-moq"
            type="number"
            min={minimum}
            value={customValue}
            onChange={handleCustomInput}
            placeholder={`Or enter custom (min. ${minimum})`}
            className={`w-full py-2 px-3 rounded-xl text-xs transition-all neumorphic-input ${
              error
                ? '!bg-red-50 !shadow-[inset_4px_4px_8px_rgba(239,68,68,0.1),inset_-4px_-4px_8px_rgba(255,255,255,0.7)]'
                : ''
            }`}
          />
          {currentQuantity && !error && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className="text-xs text-gray-500">units</span>
            </div>
          )}
        </div>
        {error && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </p>
        )}
        {currentQuantity && !error && (
          <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {currentQuantity.toLocaleString()} units selected
          </p>
        )}
      </div>
    </div>
  )
}


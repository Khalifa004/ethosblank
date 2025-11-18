'use client'

import { useState, useEffect } from 'react'
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface Batch {
  id: number
  quantity: number
}

interface BatchManagerProps {
  totalQuantity: number | null
  minimum?: number
}

export default function BatchManager({ totalQuantity, minimum = 1 }: BatchManagerProps) {
  const [batches, setBatches] = useState<Batch[]>([])
  const [errors, setErrors] = useState<Record<number, string>>({})

  // Initialize with default batch when total quantity is set
  useEffect(() => {
    if (totalQuantity && batches.length === 0) {
      setBatches([{ id: 1, quantity: totalQuantity }])
      setErrors({})
    } else if (totalQuantity && batches.length > 0) {
      // Update existing batches if total quantity changes
      const totalAllocated = batches.reduce((sum, batch) => sum + batch.quantity, 0)
      if (totalAllocated !== totalQuantity) {
        // Adjust the first batch to match total
        const newBatches = [...batches]
        const remaining = totalQuantity - batches.slice(1).reduce((sum, batch) => sum + batch.quantity, 0)
        if (remaining >= minimum) {
          newBatches[0].quantity = remaining
          setBatches(newBatches)
          setErrors({})
        }
      }
    } else if (!totalQuantity) {
      // Clear batches if no quantity selected
      setBatches([])
      setErrors({})
    }
  }, [totalQuantity, minimum])

  const getRemainingQuantity = (): number => {
    if (!totalQuantity) return 0
    const allocated = batches.reduce((sum, batch) => sum + batch.quantity, 0)
    return totalQuantity - allocated
  }

  const handleBatchQuantityChange = (id: number, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value, 10)
    
    // Validate
    if (value === '') {
      setBatches(prevBatches => {
        return prevBatches.map(batch => {
          if (batch.id === id) {
            return { ...batch, quantity: 0 }
          }
          return batch
        })
      })
      setErrors(prev => ({ ...prev, [id]: '' }))
      return
    }

    if (isNaN(numValue) || numValue < minimum) {
      setBatches(prevBatches => {
        return prevBatches.map(batch => {
          if (batch.id === id) {
            return { ...batch, quantity: isNaN(numValue) ? 0 : numValue }
          }
          return batch
        })
      })
      setErrors(prev => ({ ...prev, [id]: `Minimum is ${minimum} units` }))
      return
    }

    // Calculate with the new value
    setBatches(prevBatches => {
      const newBatches = prevBatches.map(batch => {
        if (batch.id === id) {
          return { ...batch, quantity: numValue }
        }
        return batch
      })
      
      // Validate total
      const newTotal = newBatches.reduce((sum, b) => sum + b.quantity, 0)
      const remaining = (totalQuantity || 0) - prevBatches.filter(b => b.id !== id).reduce((sum, b) => sum + b.quantity, 0)

      if (newTotal > (totalQuantity || 0)) {
        setErrors(prev => ({ ...prev, [id]: `Exceeds available quantity. Remaining: ${remaining}` }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors[id]
          return newErrors
        })
      }
      
      return newBatches
    })
  }

  const handleAddBatch = () => {
    const remaining = getRemainingQuantity()
    if (remaining >= minimum) {
      const newId = batches.length > 0 ? Math.max(...batches.map(b => b.id)) + 1 : 1
      setBatches([...batches, { id: newId, quantity: remaining }])
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[newId]
        return newErrors
      })
    }
  }

  const handleRemoveBatch = (id: number) => {
    if (batches.length > 1) {
      setBatches(batches.filter(b => b.id !== id))
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[id]
        return newErrors
      })
    }
  }

  const remaining = getRemainingQuantity()

  if (!totalQuantity) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-500">Select a quantity to create batches</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Remaining Quantity Display */}
      {remaining > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs font-medium text-blue-900">
              {remaining.toLocaleString()} units remaining
            </span>
          </div>
          {remaining >= minimum && (
            <button
              onClick={handleAddBatch}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>Add Batch</span>
            </button>
          )}
        </div>
      )}

      {/* Batches List */}
      <div className="space-y-3">
        {batches.map((batch, index) => {
          const batchRemaining = getRemainingQuantity() + batch.quantity
          return (
            <div
              key={batch.id}
              className="bg-gray-50 rounded-2xl p-4 border border-gray-200/50"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">Batch {index + 1}</span>
                  {batches.length > 1 && (
                    <button
                      onClick={() => handleRemoveBatch(batch.id)}
                      className="p-1 hover:bg-red-100 rounded-lg transition-colors group"
                      title="Remove batch"
                    >
                      <XMarkIcon className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                    </button>
                  )}
                </div>
                {batch.quantity > 0 && !errors[batch.id] && (
                  <span className="text-xs text-gray-500">
                    {batch.quantity.toLocaleString()} units
                  </span>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Quantity
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={minimum}
                    max={batchRemaining}
                    value={batch.quantity || ''}
                    onChange={(e) => handleBatchQuantityChange(batch.id, e.target.value)}
                    placeholder={`Enter quantity (max: ${batchRemaining})`}
                    className={`w-full py-2 px-3 rounded-xl text-xs transition-all neumorphic-input ${
                      errors[batch.id]
                        ? '!bg-red-50 !shadow-[inset_4px_4px_8px_rgba(239,68,68,0.1),inset_-4px_-4px_8px_rgba(255,255,255,0.7)]'
                        : ''
                    }`}
                  />
                  {batch.quantity > 0 && !errors[batch.id] && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <span className="text-xs text-gray-500">units</span>
                    </div>
                  )}
                </div>
                {errors[batch.id] && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors[batch.id]}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Batch Button - Show when there's remaining quantity */}
      {remaining >= minimum && batches.length > 0 && (
        <button
          onClick={handleAddBatch}
          className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center gap-2 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-900 neumorphic-button transition-all"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Add Another Batch ({remaining.toLocaleString()} available)</span>
        </button>
      )}

      {/* Summary */}
      {batches.length > 0 && remaining === 0 && !Object.keys(errors).length && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-xs font-medium text-green-900">
            All {totalQuantity.toLocaleString()} units allocated across {batches.length} batch{batches.length > 1 ? 'es' : ''}
          </span>
        </div>
      )}
    </div>
  )
}


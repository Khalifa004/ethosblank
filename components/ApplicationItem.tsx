'use client'

import { useState, useEffect } from 'react'
import { ChevronDownIcon, ChevronUpIcon, PhotoIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface Batch {
  id: number
  quantity: number
}

interface ApplicationItemProps {
  name: string
  active?: boolean
  icon?: React.ReactNode
  totalQuantity?: number | null
  batches?: Batch[]
  onBatchesChange?: (batches: Batch[]) => void
  minimum?: number
}

export default function ApplicationItem({ 
  name, 
  active = false, 
  icon,
  totalQuantity = null,
  batches: controlledBatches,
  onBatchesChange,
  minimum = 1
}: ApplicationItemProps) {
  const [isOpen, setIsOpen] = useState(active)
  const [images, setImages] = useState<string[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [errors, setErrors] = useState<Record<number, string>>({})

  // Sync with controlled batches if provided
  useEffect(() => {
    if (controlledBatches !== undefined) {
      setBatches(controlledBatches)
    }
  }, [controlledBatches])

  // Initialize with default batch when total quantity is set and active
  useEffect(() => {
    if (active && totalQuantity) {
      // Only initialize if controlled batches are empty
      const currentBatches = controlledBatches !== undefined ? controlledBatches : batches
      if (currentBatches.length === 0) {
        const initialBatches = [{ id: 1, quantity: totalQuantity }]
        if (controlledBatches === undefined) {
          setBatches(initialBatches)
        } else {
          onBatchesChange?.(initialBatches)
        }
        setErrors({})
      }
    } else if (!active || !totalQuantity) {
      const currentBatches = controlledBatches !== undefined ? controlledBatches : batches
      if (currentBatches.length > 0) {
        if (controlledBatches === undefined) {
          setBatches([])
        } else {
          onBatchesChange?.([])
        }
        setErrors({})
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, totalQuantity, controlledBatches])

  const handleAddImage = () => {
    setImages([...images, `image-${images.length + 1}`])
  }

  const getRemainingQuantity = (): number => {
    if (!totalQuantity) return 0
    const allocated = batches.reduce((sum, batch) => sum + batch.quantity, 0)
    return totalQuantity - allocated
  }

  const handleBatchQuantityChange = (id: number, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value, 10)
    
    if (value === '') {
      const newBatches = batches.map(batch => {
        if (batch.id === id) {
          return { ...batch, quantity: 0 }
        }
        return batch
      })
      setBatches(newBatches)
      onBatchesChange?.(newBatches)
      setErrors(prev => ({ ...prev, [id]: '' }))
      return
    }

    if (isNaN(numValue) || numValue < minimum) {
      const newBatches = batches.map(batch => {
        if (batch.id === id) {
          return { ...batch, quantity: isNaN(numValue) ? 0 : numValue }
        }
        return batch
      })
      setBatches(newBatches)
      onBatchesChange?.(newBatches)
      setErrors(prev => ({ ...prev, [id]: `Minimum is ${minimum} units` }))
      return
    }

    const newBatches = batches.map(batch => {
      if (batch.id === id) {
        return { ...batch, quantity: numValue }
      }
      return batch
    })
    
    const newTotal = newBatches.reduce((sum, b) => sum + b.quantity, 0)
    const remaining = (totalQuantity || 0) - batches.filter(b => b.id !== id).reduce((sum, b) => sum + b.quantity, 0)

    if (newTotal > (totalQuantity || 0)) {
      setErrors(prev => ({ ...prev, [id]: `Exceeds available. Remaining: ${remaining}` }))
    } else {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[id]
        return newErrors
      })
    }
    
    setBatches(newBatches)
    onBatchesChange?.(newBatches)
  }

  const handleAddBatch = () => {
    const remaining = getRemainingQuantity()
    if (remaining >= minimum) {
      const newId = batches.length > 0 ? Math.max(...batches.map(b => b.id)) + 1 : 1
      const newBatches = [...batches, { id: newId, quantity: remaining }]
      setBatches(newBatches)
      onBatchesChange?.(newBatches)
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[newId]
        return newErrors
      })
    }
  }

  const handleRemoveBatch = (id: number) => {
    if (batches.length > 1) {
      const newBatches = batches.filter(b => b.id !== id)
      setBatches(newBatches)
      onBatchesChange?.(newBatches)
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[id]
        return newErrors
      })
    }
  }

  const remaining = getRemainingQuantity()
  const totalBatchesQuantity = batches.reduce((sum, b) => sum + b.quantity, 0)

  // Default icon if none provided
  const defaultIcon = (
    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center neumorphic-button ${active ? 'bg-gray-900 text-white shadow-lg' : ''}`}>
      <svg className={`w-5 h-5 ${active ? 'text-white' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    </div>
  )

  return (
    <div className={`bg-gray-50 rounded-3xl transition-all neumorphic-card ${active ? 'ring-2 ring-gray-900 ring-opacity-20' : ''}`}>
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon || defaultIcon}
            <h3 className={`font-semibold ${active ? 'text-gray-900' : 'text-gray-600'}`}>{name}</h3>
          </div>
          {active && (
            <span className="px-3 py-1 bg-gray-900 text-white text-xs font-medium rounded-full shadow-lg">
              Active
            </span>
          )}
        </div>
      </div>

      {/* Expanded Content - Only show if active */}
      {isOpen && active && (
        <div className="p-4 border-t border-gray-200/50 space-y-4">
          {/* Batch Quantity Section */}
          {totalQuantity ? (
            <div className="space-y-3">
              {batches.length > 0 && (
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-700">Batch Quantities</span>
                  {totalBatchesQuantity > 0 && (
                    <span className="text-xs text-gray-500">
                      {totalBatchesQuantity.toLocaleString()} / {totalQuantity.toLocaleString()} units
                    </span>
                  )}
                </div>
              )}
              
              {/* Batches List */}
              <div className="space-y-2">
                {batches.map((batch, index) => {
                  const batchRemaining = remaining + batch.quantity
                  return (
                    <div
                      key={batch.id}
                      className="bg-white rounded-xl p-3 border border-gray-200/50"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-900">
                          Batch {index + 1}
                        </span>
                        {batches.length > 1 && (
                          <button
                            onClick={() => handleRemoveBatch(batch.id)}
                            className="p-1 hover:bg-red-100 rounded-lg transition-colors group"
                            title="Remove batch"
                          >
                            <XMarkIcon className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-600" />
                          </button>
                        )}
                      </div>
                      
                      <div className="relative">
                        <input
                          type="number"
                          min={minimum}
                          max={batchRemaining}
                          value={batch.quantity || ''}
                          onChange={(e) => handleBatchQuantityChange(batch.id, e.target.value)}
                          placeholder={`Enter quantity (max: ${batchRemaining})`}
                          className={`w-full py-2 px-3 rounded-lg text-xs transition-all neumorphic-input ${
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
                  )
                })}
              </div>

              {/* Add Batch Button */}
              {remaining >= minimum && (
                <button
                  onClick={handleAddBatch}
                  className="w-full py-2.5 px-4 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center gap-2 text-xs text-gray-600 hover:border-gray-400 hover:text-gray-900 neumorphic-button transition-all"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>Add Batch ({remaining.toLocaleString()} available)</span>
                </button>
              )}

              {/* Remaining Quantity Display */}
              {remaining > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 flex items-center gap-2">
                  <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs font-medium text-blue-900">
                    {remaining.toLocaleString()} units remaining
                  </span>
                </div>
              )}

              {/* All Allocated */}
              {remaining === 0 && batches.length > 0 && !Object.keys(errors).length && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-2.5 flex items-center gap-2">
                  <svg className="w-3.5 h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-xs font-medium text-green-900">
                    All {totalQuantity.toLocaleString()} units allocated
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-gray-500">Select a quantity to create batches</p>
            </div>
          )}

          {/* Images Section */}
          <div className="pt-4 border-t border-gray-200/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">Images</span>
              {images.length > 0 && (
                <span className="text-xs text-gray-500">{images.length} added</span>
              )}
            </div>
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {images.map((img, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-gray-200 rounded-md flex items-center justify-center relative group overflow-hidden"
                  >
                    <PhotoIcon className="h-6 w-6 text-gray-400" />
                    <button
                      onClick={() => setImages(images.filter((_, i) => i !== index))}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs shadow-sm"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={handleAddImage}
              className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center gap-2 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-900 neumorphic-button transition-all"
            >
              <PlusIcon className="h-5 w-5" />
              <span>Add Image</span>
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button - Only show if active */}
      {active && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full py-2 px-4 border-t border-gray-200/50 flex items-center justify-center gap-2 text-xs text-gray-600 neumorphic-button transition-all"
        >
          {isOpen ? (
            <>
              <span>Show Less</span>
              <ChevronUpIcon className="h-4 w-4" />
            </>
          ) : (
            <>
              <span>Show More</span>
              <ChevronDownIcon className="h-4 w-4" />
            </>
          )}
        </button>
      )}
    </div>
  )
}


'use client'

import { XMarkIcon, PhotoIcon, PlusIcon } from '@heroicons/react/24/outline'

interface BatchCardProps {
  batchNumber: number
  totalQuantity: number | null
  quantity: number
  selectedMethods: string[]
  images: string[]
  isActive?: boolean
  onQuantityChange: (quantity: number) => void
  onMethodChange: (methods: string[]) => void
  onImagesChange: (images: string[]) => void
  onActivate?: () => void
  onRemove?: () => void
  canRemove?: boolean
  minimum?: number
  globalRemaining?: number
}

const DECORATION_METHODS = [
  'Screen-printing',
  'Direct-to-Garment',
  'Embroidery'
]

export default function BatchCard({
  batchNumber,
  totalQuantity,
  quantity,
  selectedMethods,
  images,
  isActive = false,
  onQuantityChange,
  onMethodChange,
  onImagesChange,
  onActivate,
  onRemove,
  canRemove = false,
  minimum = 1,
  globalRemaining = 0
}: BatchCardProps) {
  const handleAddImage = () => {
    onImagesChange([...images, `image-${images.length + 1}`])
  }

  const handleRemoveImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index))
  }

  const handleMethodToggle = (method: string, e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    
    if (selectedMethods.includes(method)) {
      // Remove method - parent component will handle clearing images
      const newMethods = selectedMethods.filter(m => m !== method)
      onMethodChange(newMethods)
    } else {
      // Add method
      onMethodChange([...selectedMethods, method])
    }
  }

  return (
    <div 
      className="bg-gray-50 rounded-3xl neumorphic-card p-6 space-y-4 cursor-pointer transition-all"
      onClick={onActivate}
    >
      {/* Batch Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-gray-900">
            Batch {batchNumber}
          </h3>
          {isActive && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
              Active
            </span>
          )}
        </div>
        {canRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRemove?.()
            }}
            className="p-1.5 hover:bg-red-100 rounded-lg transition-colors group"
            title="Remove batch"
          >
            <XMarkIcon className="w-5 h-5 text-gray-400 group-hover:text-red-600" />
          </button>
        )}
      </div>

      {/* Quantity Input at Top */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Quantity
        </label>
        <div className="relative">
          <input
            type="number"
            min={minimum}
            max={globalRemaining + quantity}
            value={quantity || ''}
            onChange={(e) => {
              e.stopPropagation()
              const value = e.target.value === '' ? 0 : parseInt(e.target.value, 10)
              if (!isNaN(value) && value >= 0) {
                onQuantityChange(value)
              } else if (e.target.value === '') {
                onQuantityChange(0)
              }
            }}
            onClick={(e) => e.stopPropagation()}
            placeholder="Enter quantity"
            className="w-full py-2.5 px-3 rounded-xl text-sm transition-all neumorphic-input"
          />
          {quantity > 0 && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className="text-xs text-gray-500">units</span>
            </div>
          )}
        </div>
        {totalQuantity && (
          <p className="text-xs text-gray-500">
            {quantity.toLocaleString()} / {totalQuantity.toLocaleString()} units
          </p>
        )}
      </div>

      {/* Decoration Methods Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Decoration Method
        </label>
        <div className="space-y-2">
          {DECORATION_METHODS.map((method) => {
            const isSelected = selectedMethods.includes(method)
            const isScreenPrinting = method === 'Screen-printing'
            
            return (
              <div key={method} className="space-y-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleMethodToggle(method, e)
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all text-left ${
                    isSelected
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'neumorphic-button text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {method}
                </button>
                
                {/* Image Selector for Screen-printing - right under the button */}
                {isScreenPrinting && isSelected && (
                  <div className="ml-2 space-y-2 pl-4 border-l-2 border-gray-300">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-gray-600">
                        Images
                      </label>
                      {images.length > 0 && (
                        <span className="text-xs text-gray-500">{images.length} added</span>
                      )}
                    </div>
                    {images.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        {images.map((img, index) => (
                          <div
                            key={index}
                            className="aspect-square bg-gray-200 rounded-md flex items-center justify-center relative group overflow-hidden"
                          >
                            <PhotoIcon className="h-5 w-5 text-gray-400" />
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleRemoveImage(index)
                              }}
                              className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs shadow-sm"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddImage()
                      }}
                      className="w-full py-2 px-3 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center gap-2 text-xs text-gray-600 hover:border-gray-400 hover:text-gray-900 neumorphic-button transition-all"
                    >
                      <PlusIcon className="h-4 w-4" />
                      <span>Add Image</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Remaining Quantity Display */}
      {totalQuantity && globalRemaining > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-xs font-medium text-blue-900">
            {globalRemaining.toLocaleString()} units remaining across all batches
          </span>
        </div>
      )}
    </div>
  )
}


'use client'

import { useState, useEffect } from 'react'
import Card from '@/components/Card'
import Metric from '@/components/Metric'
import InfoRow from '@/components/InfoRow'
import MOQSelector from '@/components/MOQSelector'
import ImpactBreakdown from '@/components/ImpactBreakdown'
import BatchCard from '@/components/BatchCard'
import { PlusIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'

interface Batch {
  id: number
  quantity: number
  selectedMethods: string[]
  images: string[]
  artworkInfo?: {
    placement: string
    size: string
  }
}

export default function DashboardPage() {
  const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null)
  const [batches, setBatches] = useState<Batch[]>([])
  const [activeBatchId, setActiveBatchId] = useState<number | null>(null)

  // Initialize with default batch when quantity is selected
  useEffect(() => {
    if (selectedQuantity && batches.length === 0) {
      const newBatch = { 
        id: 1, 
        quantity: selectedQuantity,
        selectedMethods: [],
        images: [],
        artworkInfo: { placement: 'Front', size: '12" x 14"' }
      }
      setBatches([newBatch])
      setActiveBatchId(1)
    } else if (!selectedQuantity && batches.length > 0) {
      setBatches([])
      setActiveBatchId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedQuantity])

  // Auto-activate first batch when it's created
  useEffect(() => {
    if (batches.length > 0 && !activeBatchId) {
      setActiveBatchId(batches[0].id)
    }
  }, [batches, activeBatchId])

  const handleAddBatch = () => {
    const newId = batches.length > 0 ? Math.max(...batches.map(b => b.id)) + 1 : 1
    setBatches([...batches, { 
      id: newId, 
      quantity: 0,
      selectedMethods: [],
      images: [],
      artworkInfo: { placement: 'Front', size: '12" x 14"' }
    }])
  }

  const handleRemoveBatch = (id: number) => {
    const newBatches = batches.filter(b => b.id !== id)
    setBatches(newBatches)
    // If removing active batch, activate another one or clear
    if (activeBatchId === id) {
      setActiveBatchId(newBatches.length > 0 ? newBatches[0].id : null)
    }
  }

  const handleBatchQuantityChange = (id: number, quantity: number) => {
    setBatches(batches.map(batch => 
      batch.id === id 
        ? { ...batch, quantity }
        : batch
    ))
  }

  const handleBatchMethodsChange = (id: number, methods: string[]) => {
    setBatches(batches.map(batch => {
      if (batch.id === id) {
        // Clear images if Screen-printing is removed
        const hadScreenPrinting = batch.selectedMethods.includes('Screen-printing')
        const hasScreenPrinting = methods.includes('Screen-printing')
        return {
          ...batch,
          selectedMethods: methods,
          images: hasScreenPrinting ? batch.images : (hadScreenPrinting ? [] : batch.images)
        }
      }
      return batch
    }))
  }

  const handleBatchImagesChange = (id: number, images: string[]) => {
    setBatches(batches.map(batch => 
      batch.id === id 
        ? { ...batch, images }
        : batch
    ))
  }

  const handleBatchActivate = (id: number) => {
    setActiveBatchId(id)
  }

  const activeBatch = batches.find(b => b.id === activeBatchId)

  const getRemainingQuantity = (): number => {
    if (!selectedQuantity) return 0
    const totalAllocated = batches.reduce((sum, batch) => sum + batch.quantity, 0)
    return selectedQuantity - totalAllocated
  }

  const remaining = getRemainingQuantity()
  return (
    <div className="flex flex-col h-screen relative overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-8 py-4 pb-4">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <Image
            src="/ethoslogo.png"
            alt="Ethos Logo"
            width={120}
            height={36}
            className="h-9 w-auto"
            priority
          />
          <button className="bg-gray-900 text-white px-4 py-1.5 rounded-xl text-xs font-medium hover:bg-gray-800 transition-colors shadow-lg">
            Directory
          </button>
        </div>
      </div>

      {/* Main Grid - Fixed height with independent scrolling */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 px-8 pb-8 overflow-hidden max-w-[1920px] mx-auto w-full min-h-0">
        {/* Left Column Container */}
        <div className="pr-2 lg:col-span-3 min-h-0 flex flex-col gap-8">
          {/* Top Grid: Impact Score */}
          <div className="flex-shrink-0">
            <Card className="flex flex-col overflow-hidden">
              <div className="overflow-y-auto pr-2 scrollbar-hide">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Automated Impact Score</h2>
                <div className="flex items-center justify-center py-6">
                  <div className="relative">
                    {/* Outer circle with gradient */}
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 160 160">
                      {/* Background circle */}
                      <circle
                        cx="80"
                        cy="80"
                        r="72"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                      />
                      {/* Progress circle with gradient */}
                      <circle
                        cx="80"
                        cy="80"
                        r="72"
                        fill="none"
                        stroke="url(#scoreGradient)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 72}`}
                        strokeDashoffset={`${2 * Math.PI * 72 * (1 - 0.78)}`}
                        className="transition-all duration-1000 ease-out"
                      />
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#6b7280" />
                          <stop offset="50%" stopColor="#059669" />
                          <stop offset="100%" stopColor="#065f46" />
                        </linearGradient>
                      </defs>
                    </svg>
                    {/* Center content */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-gray-600 via-emerald-600 to-emerald-800 bg-clip-text text-transparent">78</div>
                        <div className="text-xs text-gray-500 mt-0.5 font-medium">Impact Score</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Bottom Grid: Report Area */}
          <div className="flex-1 min-h-0 flex flex-col">
            <Card className="h-full flex flex-col overflow-hidden">
              <div className="overflow-y-auto pr-2 scrollbar-hide flex-1 min-h-0">
                {/* Impact Breakdown Section */}
                <div>
                  <ImpactBreakdown />
                </div>

                {/* Life Cycle Report Button */}
                <div className="mt-6 pt-6 border-t border-gray-200/50">
                  <button className="w-full py-2.5 px-4 neumorphic-button rounded-2xl text-sm font-medium text-gray-700">
                    Life Cycle Report
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Center Column Container */}
        <div className="flex flex-col gap-8 overflow-hidden lg:col-span-6 min-h-0">
          {/* Product Image Card */}
          <div className="flex-[3] min-h-0 flex flex-col">
            <Card className="p-0 h-full flex flex-col overflow-hidden">
              <div className="flex flex-col h-full overflow-y-auto scrollbar-hide">
                {/* Product Image - Full Container */}
                <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px]">
                  <Image
                    src="/hoodiebl.webp"
                    alt="Hoodie"
                    width={350}
                    height={350}
                    className="object-contain w-full h-auto max-w-sm"
                    priority
                  />
                  {/* Artwork Information Overlay - Top Left */}
                  <div className="absolute top-4 left-4 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-sm font-semibold text-gray-900">Artwork Information</h3>
                      <span className="text-xs text-gray-500 italic">(real time)</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-medium text-gray-600">Placement:</span>
                        <span className="text-xs font-semibold text-gray-900">
                          {activeBatch?.artworkInfo?.placement || 'Front'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-medium text-gray-600">Size (W x H):</span>
                        <span className="text-xs font-semibold text-gray-900">
                          {activeBatch?.artworkInfo?.size || '12" x 14"'}
                        </span>
                      </div>
                      {activeBatch && activeBatch.selectedMethods.includes('Screen-printing') && activeBatch.images.length > 0 && (
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-200/50">
                          <span className="text-xs font-medium text-gray-600">Images:</span>
                          <span className="text-xs font-semibold text-gray-900">
                            {activeBatch.images.length} {activeBatch.images.length === 1 ? 'image' : 'images'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Batch Indicator - Top Right */}
                  {activeBatch && (
                    <div className="absolute top-4 right-4">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-gray-200/50">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-bold text-gray-900 tracking-tight">
                          Batch {batches.findIndex(b => b.id === activeBatchId) + 1}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {/* Vendor Info */}
                <div className="px-8 pb-6 border-t border-gray-200/50">
                  <div className="text-center">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</span>
                    <p className="text-base font-bold text-gray-900 mt-1.5">Toronto Hoodie Supplier</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Product Details Container - Full Width */}
          <div className="flex-1 min-h-0 flex flex-col">
            <Card className="h-full flex flex-col overflow-hidden">
              <div className="overflow-y-auto pr-2 scrollbar-hide flex-1 min-h-0">
                <h2 className="text-sm font-semibold text-gray-900 mb-5">Product Details</h2>
                <div className="space-y-3">
                  <InfoRow label="Product" value="Organic Cotton Hoodie" />
                  <InfoRow label="Vendor" value="Toronto Supplier" />
                  <InfoRow label="Category" value="Apparel" />
                  <InfoRow label="Material" value="100% Organic Cotton" />
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column: Separate floating containers */}
        <div className="pr-2 lg:col-span-3 min-h-0 flex flex-col">
          <div className="flex flex-col gap-8 flex-1 min-h-0">
            {/* Quantity Container */}
            <div className="flex-shrink-0">
              <Card className="flex flex-col overflow-hidden">
                <div className="overflow-y-auto pr-2 scrollbar-hide">
                  <MOQSelector 
                    minimum={50} 
                    presetOptions={[50, 100, 250, 500, 1000]} 
                    value={selectedQuantity}
                    onChange={setSelectedQuantity}
                  />
                </div>
              </Card>
            </div>

            {/* Decoration Method Section */}
            <div className="flex-1 min-h-0 flex flex-col">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Decoration Method</h2>
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="overflow-y-auto pr-2 scrollbar-hide flex-1 min-h-0 space-y-4">
                  {batches.map((batch, index) => (
                    <BatchCard
                      key={batch.id}
                      batchNumber={index + 1}
                      totalQuantity={selectedQuantity}
                      quantity={batch.quantity}
                      selectedMethods={batch.selectedMethods}
                      images={batch.images}
                      isActive={activeBatchId === batch.id}
                      onQuantityChange={(quantity) => handleBatchQuantityChange(batch.id, quantity)}
                      onMethodChange={(methods) => handleBatchMethodsChange(batch.id, methods)}
                      onImagesChange={(images) => handleBatchImagesChange(batch.id, images)}
                      onActivate={() => handleBatchActivate(batch.id)}
                      onRemove={batches.length > 1 ? () => handleRemoveBatch(batch.id) : undefined}
                      canRemove={batches.length > 1}
                      minimum={1}
                      globalRemaining={remaining}
                    />
                  ))}

                  {/* Add Batch Button */}
                  {selectedQuantity && remaining > 0 && (
                    <button
                      onClick={handleAddBatch}
                      className="w-full py-4 px-4 border-2 border-dashed border-gray-300 rounded-3xl flex items-center justify-center gap-2 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-900 neumorphic-button transition-all"
                    >
                      <PlusIcon className="h-5 w-5" />
                      <span>Add Batch ({remaining.toLocaleString()} units available)</span>
                    </button>
                  )}

                  {/* No quantity selected message */}
                  {!selectedQuantity && (
                    <div className="text-center py-8">
                      <p className="text-sm text-gray-500">Select a quantity to create batches</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar - Fixed at bottom, overlaying grid content */}
      <div className="fixed bottom-0 left-0 right-0 px-8 py-6 bg-transparent z-50 pointer-events-none">
        <div className="max-w-[1920px] mx-auto flex items-center justify-center gap-3 pointer-events-auto">
          {/* Left: Go back to mood board */}
          <button className="flex items-center gap-2 py-2.5 px-5 neumorphic-button rounded-2xl text-sm font-medium text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Mood board</span>
          </button>

          {/* Middle: Update Card */}
          <button className="flex items-center gap-2 py-2.5 px-6 bg-green-600 text-white rounded-2xl text-sm font-medium hover:bg-green-700 transition-colors shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Update Card</span>
          </button>

          {/* Right: Save to Project */}
          <button className="flex items-center gap-2 py-2.5 px-5 neumorphic-button rounded-2xl text-sm font-medium text-gray-700">
            <span>Save to Project</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}


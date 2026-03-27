'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertTriangle,
  CheckCircle2,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import ConfidenceGauge from './confidence-gauge';
import type { ScanResult } from '@/app/page';

interface AnalysisViewProps {
  imageData: string;
  isLoading: boolean;
  result: ScanResult | null;
  onReset: () => void;
}

export default function AnalysisView({
  imageData,
  isLoading,
  result,
  onReset,
}: AnalysisViewProps) {
  const isHighConfidence = result && result.confidence > 75;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <Button
        onClick={onReset}
        variant="outline"
        className="gap-2 text-gray-600 border-gray-200 hover:bg-gray-50 bg-transparent"
      >
        <ArrowLeft className="w-4 h-4" />
        New Scan
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Preview */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="overflow-hidden bg-gray-50 border-gray-200">
            <div className="aspect-square w-full bg-gray-100 relative">
              <img
                src={imageData || "/placeholder.svg"}
                alt="Uploaded skin image"
                className="w-full h-full object-cover"
              />
              {isLoading && (
                <div className="absolute inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [0.8, 1.2, 0.8] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-white text-center space-y-2"
                  >
                    <div className="w-16 h-16 rounded-full border-4 border-white/30 border-t-white mx-auto" />
                    <p className="text-sm font-medium">Analyzing...</p>
                  </motion.div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="space-y-6"
        >
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Enhanced Loading State */}
              <Card className="bg-white border-gray-200 p-6">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Processing Image
                  </h2>
                  <p className="text-sm text-gray-600">
                    Our AI is analyzing your skin image...
                  </p>

                  {/* Animated Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Image Analysis</span>
                      <span className="font-medium">75%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '75%' }}
                        transition={{ duration: 2, ease: 'easeInOut' }}
                        className="bg-indigo-600 h-2 rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Feature Extraction</span>
                      <span className="font-medium">45%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '45%' }}
                        transition={{ duration: 2.5, ease: 'easeInOut' }}
                        className="bg-indigo-500 h-2 rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Condition Detection</span>
                      <span className="font-medium">20%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '20%' }}
                        transition={{ duration: 3.5, ease: 'easeInOut' }}
                        className="bg-indigo-400 h-2 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : result ? (
            <>
              {/* Result Header */}
              <Card
                className={`p-6 border-2 ${
                  isHighConfidence
                    ? 'bg-green-50 border-green-200'
                    : 'bg-orange-50 border-orange-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  {isHighConfidence ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3
                      className={`font-semibold mb-1 ${
                        isHighConfidence
                          ? 'text-green-900'
                          : 'text-orange-900'
                      }`}
                    >
                      {isHighConfidence
                        ? 'High Confidence Result'
                        : 'Doctor Consultation Recommended'}
                    </h3>
                    <p
                      className={`text-sm ${
                        isHighConfidence
                          ? 'text-green-700'
                          : 'text-orange-700'
                      }`}
                    >
                      {result.recommendation}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Condition Card */}
              <Card className="p-6 bg-white border-gray-200">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-2">
                      Detected Condition
                    </h3>
                    <p className="text-2xl font-bold text-gray-900">
                      {result.condition}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium text-gray-700">
                        Confidence Score
                      </span>
                      <span className="text-lg font-bold text-indigo-600">
                        {result.confidence}%
                      </span>
                    </div>
                    <ConfidenceGauge confidence={result.confidence} />
                  </div>
                </div>
              </Card>

              {/* Actions */}
              <div className="space-y-2">
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                  <Zap className="w-4 h-4" />
                  Schedule Consultation
                </Button>
                <Button
                  onClick={onReset}
                  variant="outline"
                  className="w-full bg-transparent"
                >
                  Run Another Scan
                </Button>
              </div>
            </>
          ) : null}
        </motion.div>
      </div>
    </motion.div>
  );
}

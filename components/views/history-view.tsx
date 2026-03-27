import { motion } from 'framer-motion';
import { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Calendar, TrendingUp, Loader2 } from 'lucide-react';
import type { ScanResult } from '@/app/page';

interface HistoryViewProps {
  username: string;
}


export default function HistoryView({ username }: HistoryViewProps) {
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/logs?username=${username}`);
      if (!res.ok) throw new Error('Failed to fetch history');
      const data = await res.json();

      // Map API log entry to ScanResult
      const mappedLogs: ScanResult[] = data.logs.map((log: any, idx: number) => ({
        id: `log-${idx}`,
        condition: log.condition,
        confidence: log.confidence,
        timestamp: new Date(log.timestamp),
        image: null, // Images aren't stored in this simple MongoDB setup yet
        recommendation: log.product_recommendation || log.description
      }));

      setHistory(mappedLogs);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 85) return 'bg-green-100 text-green-800';
    if (confidence >= 75) return 'bg-blue-100 text-blue-800';
    if (confidence >= 60) return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-800';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p>Loading your history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          Scan History
        </h1>
        <p className="text-gray-600">
          Track your skin analysis results over time for <span className="font-semibold text-indigo-600">{username}</span>
        </p>
      </motion.div>

      {/* History List */}
      {history.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Empty>
            <EmptyMedia variant="icon">
              <TrendingUp className="w-6 h-6" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle>No scans yet</EmptyTitle>
              <EmptyDescription>
                Start by uploading a skin image to begin your analysis journey
              </EmptyDescription>
            </EmptyContent>
          </Empty>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="space-y-3"
        >
          {history.map((scan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer group bg-white border-gray-200">
                <div className="flex items-start gap-4 p-4 md:p-6">
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {scan.condition}
                      </h3>
                      <Badge
                        className={`w-fit ${getConfidenceBadgeColor(
                          scan.confidence
                        )}`}
                      >
                        {scan.confidence}% Confidence
                      </Badge>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center gap-2 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(scan.timestamp)}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-700">
                      {scan.recommendation}
                    </p>
                  </div>

                  {/* Confidence Indicator */}
                  <div className="hidden md:flex flex-col items-end justify-center">
                    <div className="relative w-16 h-16">
                      <svg
                        className="transform -rotate-90 w-full h-full"
                        viewBox="0 0 40 40"
                      >
                        <circle
                          cx="20"
                          cy="20"
                          r="15"
                          fill="none"
                          stroke="#f3f4f6"
                          strokeWidth="2"
                        />
                        <motion.circle
                          cx="20"
                          cy="20"
                          r="15"
                          fill="none"
                          stroke={
                            scan.confidence >= 75
                              ? '#10b981'
                              : '#f59e0b'
                          }
                          strokeWidth="2"
                          strokeDasharray={2 * Math.PI * 15}
                          strokeDashoffset={
                            2 *
                            Math.PI *
                            15 *
                            (1 - scan.confidence / 100)
                          }
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-bold text-gray-900">
                          {scan.confidence}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Summary Stats */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 p-6">
            <p className="text-sm text-gray-600 font-medium mb-2">
              Total Scans
            </p>
            <p className="text-3xl font-bold text-indigo-600">
              {history.length}
            </p>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 p-6">
            <p className="text-sm text-gray-600 font-medium mb-2">
              Avg. Confidence
            </p>
            <p className="text-3xl font-bold text-green-600">
              {Math.round(
                history.reduce((sum, s) => sum + s.confidence, 0) /
                history.length
              )}
              %
            </p>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 p-6">
            <p className="text-sm text-gray-600 font-medium mb-2">
              Last Scan
            </p>
            <p className="text-sm font-semibold text-orange-600">
              {history[0]?.condition}
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

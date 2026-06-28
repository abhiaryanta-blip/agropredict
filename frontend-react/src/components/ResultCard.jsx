import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sprout, BadgeCheck } from 'lucide-react';
import { getCropName } from '../utils/crops';
import { getCropImage } from '../utils/cropImages';
import { getCluster } from '../utils/clusters';
import { getSuitabilityScore } from '../utils/suitability';
import Badge from './ui/Badge';
import AIInsightCard from './prediction/AIInsightCard';
import ParameterMetrics from './prediction/ParameterMetrics';
import SuitabilityRing from './prediction/SuitabilityRing';

const ResultCard = ({ result }) => {
  const [imgSrc, setImgSrc] = useState(() => getCropImage(result?.hasil_rf));

  useEffect(() => {
    if (!result?.hasil_rf) return;
    const fetchRealImage = async () => {
      try {
        const mlUrl = import.meta.env.VITE_ML_URL || 'http://localhost:5000';
        const res = await fetch(`${mlUrl}/crops/images`);
        const data = await res.json();
        const cropKey = result.hasil_rf.toLowerCase().replace(/ /g, '_');
        if (data.map && data.map[cropKey]) {
          setImgSrc(`${mlUrl}/crops/image/${data.map[cropKey]}`);
        }
      } catch (err) {
        // silently fallback to static image
      }
    };
    fetchRealImage();
  }, [result?.hasil_rf]);

  if (!result) return null;

  const cropName = getCropName(result.hasil_rf);
  const cluster = getCluster(result.cluster_id);
  const clData = result.cluster_info || result.clusterInfo;
  const clusterVariant = result.cluster_id === 1 ? 'warning' : result.cluster_id === 2 ? 'success' : 'info';
  const score = getSuitabilityScore(result);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      className="sf-card overflow-hidden p-0"
    >
      {/* Hero */}
      <div className="relative h-[240px] sm:h-[320px] md:h-[360px] overflow-hidden">
        <motion.img
          key={imgSrc}
          src={imgSrc}
          alt={cropName}
          onError={() => setImgSrc(getCropImage(null))}
          className="absolute inset-0 w-full h-full object-cover"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: 'easeOut' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.75) 100%)',
          }}
        />
        <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-medium">
              <Sprout className="w-3.5 h-3.5" strokeWidth={1.75} />
              Rekomendasi
            </span>
            <Badge variant={clusterVariant} className="!bg-white/90">
              {clData?.nama_cluster || `Cluster ${result.cluster_id}`}
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">{cropName}</h2>
          <p className="text-white/70 text-xs sm:text-sm capitalize mt-1 font-medium">{result.hasil_rf}</p>
          <div className="flex items-center gap-2 mt-2 sm:mt-3">
            <BadgeCheck className="w-4 h-4 text-emerald-300" strokeWidth={1.75} />
            <span className="text-sm text-white/80 font-medium">
              Kesesuaian {score}% · {cluster.name}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 md:p-8 space-y-6">
        <AIInsightCard cropName={cropName} />

        <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
          <SuitabilityRing score={score} />
          <div className="flex-1 w-full">
            <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide mb-3">
              Parameter Lahan
            </p>
            <ParameterMetrics result={result} />
          </div>
        </div>

        {clData?.karakteristik && (
          <div
            className="p-4 rounded-xl"
            style={{ background: 'var(--sf-bg-surface-2)', border: '1px solid var(--sf-border)' }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wide mb-1"
              style={{ color: 'var(--sf-text-secondary)' }}
            >
              Karakteristik Lahan
            </p>
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--sf-text-primary)' }}
            >{clData.karakteristik}</p>
            {clData.tanaman_cocok && (
              <p className="text-sm font-medium text-green-500 dark:text-green-400 mt-2">{clData.tanaman_cocok}</p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ResultCard;

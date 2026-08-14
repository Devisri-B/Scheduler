import React, { useEffect } from 'react';
import { Droplet, Check, Clock } from 'lucide-react';
import { playWaterBubbleSound } from '../utils/soundEngine';

export default function HydrationAlertModal({ isOpen, onClose, onLogGlass, onSnooze }) {
  useEffect(() => {
    if (isOpen) {
      playWaterBubbleSound();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content card hydration-alert-card">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Droplet className="text-cyan" size={24} />
            <h2>HYDRATION ALERT</h2>
          </div>
        </div>

        <div className="hydration-alert-body">
          <div className="alert-water-icon-circle">
            <Droplet size={36} color="#06B6D4" fill="#ECFEFF" />
          </div>
          <h3>Time to drink a glass of water!</h3>
          <p className="modal-subtext">
            Staying hydrated keeps your focus high, prevents fatigue, and boosts mental performance.
          </p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onSnooze}>
            <Clock size={16} /> Snooze 10m
          </button>
          <button
            type="button"
            className="btn btn-water-submit"
            onClick={() => {
              onLogGlass();
              onClose();
            }}
          >
            <Check size={18} /> I Drank Water (+1 Glass 💧)
          </button>
        </div>
      </div>
    </div>
  );
}

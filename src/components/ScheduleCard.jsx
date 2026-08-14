import React from 'react';
import { Edit3, Clock } from 'lucide-react';

export function getActiveBlockForTime(blocks, dateObj = new Date()) {
  const currentMins = dateObj.getHours() * 60 + dateObj.getMinutes();

  for (const block of blocks) {
    if (block.startMinutes && block.endMinutes) {
      if (currentMins >= block.startMinutes && currentMins < block.endMinutes) {
        return block;
      }
    } else if (block.time) {
      // Parse time string e.g., "13:30 – 18:00"
      const parts = block.time.split(/[-–—]/);
      if (parts.length === 2) {
        const [startStr, endStr] = parts.map((s) => s.trim());
        const parseTimeStr = (t) => {
          const [h, m] = t.split(':').map((n) => parseInt(n, 10));
          return (h || 0) * 60 + (m || 0);
        };
        const startMins = parseTimeStr(startStr);
        const endMins = parseTimeStr(endStr);
        if (currentMins >= startMins && currentMins < endMins) {
          return block;
        }
      }
    }
  }
  return null;
}

export default function ScheduleCard({
  scheduleBlocks,
  activeBlockId,
  onSelectBlock,
  onOpenPlanner
}) {
  const realTimeActiveBlock = getActiveBlockForTime(scheduleBlocks);

  return (
    <div className="card schedule-card">
      <div className="card-header-row">
        <h2 className="card-title">YOUR SCHEDULE</h2>
        <button className="btn-text" onClick={onOpenPlanner} title="Plan Daily Schedule">
          <Edit3 size={15} /> Plan Schedule
        </button>
      </div>

      <div className="schedule-list">
        {scheduleBlocks && scheduleBlocks.length > 0 ? (
          scheduleBlocks.map((block) => {
            const isSelected = activeBlockId && block.id === activeBlockId;
            const isCurrentRealTime = realTimeActiveBlock && realTimeActiveBlock.id === block.id;

            return (
              <div
                key={block.id}
                className={`schedule-row ${isSelected ? 'active' : ''} ${isCurrentRealTime ? 'is-now' : ''}`}
                onClick={() => onSelectBlock(block)}
              >
                <div className="schedule-time-col">
                  <span className="schedule-time">{block.time}</span>
                  {isCurrentRealTime && <span className="now-chip">NOW</span>}
                </div>
                <div className="schedule-info">
                  <div className="schedule-item-title">{block.title}</div>
                  {block.subtitle && <div className="schedule-item-subtitle">{block.subtitle}</div>}
                </div>
              </div>
            );
          })
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '2.5rem 1rem',
              border: '2px dashed #E2E8F0',
              borderRadius: '14px',
              backgroundColor: '#F8FAFC',
              margin: '0.25rem 0'
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>📅</div>
            <div style={{ fontWeight: '800', color: '#1E293B', fontSize: '0.98rem' }}>No Schedule Planned Today</div>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.25rem', marginBottom: '1.1rem' }}>
              Create custom time blocks to organize your deep work routines and breaks!
            </p>
            <button
              type="button"
              className="btn btn-primary-sm"
              onClick={onOpenPlanner}
              style={{ margin: '0 auto' }}
            >
              <Edit3 size={15} /> Plan Today's Schedule
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

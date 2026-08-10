import React from 'react';
import { Clock, Plus, CheckCircle, Edit3 } from 'lucide-react';

export default function OvertimeModal({
  isOpen,
  onClose,
  activeBlock,
  onCompleteBlock,
  onAddOvertime,
  onOpenPlanner
}) {
  if (!isOpen || !activeBlock) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content card overtime-modal-card">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Clock className="text-drift" size={24} />
            <h2>SCHEDULE BLOCK TIME EXPIRED</h2>
          </div>
        </div>

        <div className="overtime-body">
          <p className="modal-subtext">
            Scheduled time for <strong>"{activeBlock.title}"</strong> ({activeBlock.time}) has ended. Select an action to adjust your schedule:
          </p>

          <div className="overtime-options">
            <button
              className="option-card option-complete"
              onClick={() => {
                onCompleteBlock();
                onClose();
              }}
            >
              <CheckCircle size={20} className="text-success" />
              <div>
                <strong>Mark Complete & Move to Next Block</strong>
                <span>Finish current block and highlight next scheduled task</span>
              </div>
            </button>

            <button
              className="option-card option-extend"
              onClick={() => {
                onAddOvertime(15);
                onClose();
              }}
            >
              <Plus size={20} className="text-drift" />
              <div>
                <strong>Add +15 Mins Overtime</strong>
                <span>Extend current block & automatically shift remaining schedule +15m</span>
              </div>
            </button>

            <button
              className="option-card option-extend"
              onClick={() => {
                onAddOvertime(30);
                onClose();
              }}
            >
              <Plus size={20} className="text-drift" />
              <div>
                <strong>Add +30 Mins Overtime</strong>
                <span>Extend current block & automatically shift remaining schedule +30m</span>
              </div>
            </button>

            <button
              className="option-card option-plan"
              onClick={() => {
                onClose();
                onOpenPlanner();
              }}
            >
              <Edit3 size={20} className="text-muted" />
              <div>
                <strong>Re-plan Remaining Schedule</strong>
                <span>Open Morning Schedule Builder to edit start & end times</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

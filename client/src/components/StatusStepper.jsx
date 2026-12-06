import React from 'react';

export const ORDER_FLOW = ['Placed', 'Preparing', 'Ready for Pickup', 'Collected'];

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Placed':
      return 'status-badge status-placed';
    case 'Preparing':
      return 'status-badge status-preparing';
    case 'Ready for Pickup':
      return 'status-badge status-ready';
    case 'Collected':
      return 'status-badge status-collected';
    default:
      return 'status-badge';
  }
}

export function StatusBadge({ status }) {
  return <span className={getStatusBadgeClass(status)}>{status}</span>;
}

export default function StatusStepper({ status }) {
  const currentIdx = ORDER_FLOW.indexOf(status);

  return (
    <div className="status-stepper" aria-label="Order status progress">
      {ORDER_FLOW.map((step, index) => {
        let stateClass = '';
        if (index < currentIdx) stateClass = 'done';
        if (index === currentIdx) stateClass = 'current';
        return (
          <div key={step} className={`stepper-step ${stateClass}`}>
            {step}
          </div>
        );
      })}
    </div>
  );
}

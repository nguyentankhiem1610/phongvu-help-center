export default function ProgressTracker({ steps, currentStep }) {
  return (
    <div className="progress-tracker">
      {steps.map((step, index) => (
        <div
          key={index}
          className={`progress-step ${index <= currentStep ? 'active' : ''}`}
        >
          <div className="step-number">{index + 1}</div>
          <span className="step-label">{step}</span>
        </div>
      ))}
    </div>
  );
}


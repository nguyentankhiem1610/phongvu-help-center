export default function Loading({ size = 'medium', text = 'Đang tải...' }) {
  return (
    <div className={`loading loading-${size}`}>
      <div className="loading-spinner" />
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
}


import { useState } from 'react';

export default function TrackingPage() {
  const [trackingCode, setTrackingCode] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    // TODO: Implement tracking search
  };

  return (
    <div className="tracking-page">
      <h1>Tra cứu tiến độ</h1>
      <form className="tracking-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Nhập mã đơn hàng..."
          value={trackingCode}
          onChange={(e) => setTrackingCode(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Tra cứu</button>
      </form>
    </div>
  );
}


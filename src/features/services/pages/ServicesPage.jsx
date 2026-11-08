export default function ServicesPage() {
  const services = [
    { id: 1, name: 'Sửa chữa laptop', description: 'Sửa chữa, thay thế linh kiện laptop các hãng', icon: '💻' },
    { id: 2, name: 'Sửa chữa PC', description: 'Lắp ráp, nâng cấp, sửa chữa máy tính bàn', icon: '🖥️' },
    { id: 3, name: 'Cài đặt phần mềm', description: 'Cài đặt hệ điều hành, phần mềm, driver', icon: '⚙️' },
    { id: 4, name: 'Tư vấn kỹ thuật', description: 'Tư vấn cấu hình, giải pháp công nghệ', icon: '📞' },
  ];

  return (
    <div className="services-page">
      <h1>Dịch vụ của chúng tôi</h1>
      <div className="services-grid">
        {services.map((service) => (
          <div key={service.id} className="service-card">
            <span className="service-icon">{service.icon}</span>
            <h3>{service.name}</h3>
            <p>{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


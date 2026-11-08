import { ArrowLeft, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <div className="container page-space not-found-page"><div><span><SearchX size={32} /></span><strong>404</strong><h1>Không tìm thấy trang</h1><p>Đường dẫn có thể đã thay đổi hoặc không còn tồn tại.</p><Link className="home-button" to="/"><ArrowLeft size={16} /> Về trang chủ</Link></div></div>;
}

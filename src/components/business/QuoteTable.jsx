import { formatCurrency } from '../../utils/formatCurrency';

export default function QuoteTable({ quotes = [] }) {
  const total = quotes.reduce((sum, item) => {
    const price = Number(item.unit_price ?? item.price ?? 0);
    return sum + Number(item.line_total ?? item.quantity * price);
  }, 0);

  return <div className="quote-table-wrapper">
    <table className="quote-table">
      <thead><tr><th>Hạng mục</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
      <tbody>{quotes.map((item, index) => {
        const price = Number(item.unit_price ?? item.price ?? 0);
        const lineTotal = Number(item.line_total ?? item.quantity * price);
        return <tr key={item.id || index}><td>{item.item_name || item.name}</td><td>{item.quantity}</td><td>{formatCurrency(price)}</td><td>{formatCurrency(lineTotal)}</td></tr>;
      })}</tbody>
      <tfoot><tr><th colSpan="3">Tổng báo giá</th><th>{formatCurrency(total)}</th></tr></tfoot>
    </table>
  </div>;
}

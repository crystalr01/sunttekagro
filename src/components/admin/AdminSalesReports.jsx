import React, { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, Download, TrendingUp, DollarSign, ShoppingBag, Package } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

// Colors for charts
const COLORS = ['#10523C', '#E8612C', '#FFB800', '#4CAF50', '#2196F3', '#9C27B0', '#00BCD4'];

const AdminSalesReports = ({ ordersList, products }) => {
  const [dateRange, setDateRange] = useState('all'); // 'daily', 'weekly', 'monthly', 'all', 'custom'
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Compute filtered orders
  const filteredOrders = useMemo(() => {
    let filtered = ordersList || [];
    
    if (dateRange !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      if (dateRange === 'daily') {
        startDate.setHours(0,0,0,0);
      } else if (dateRange === 'weekly') {
        startDate.setDate(now.getDate() - 7);
      } else if (dateRange === 'monthly') {
        startDate.setMonth(now.getMonth() - 1);
      } else if (dateRange === 'custom' && customStartDate && customEndDate) {
        startDate = new Date(customStartDate);
        const endDate = new Date(customEndDate);
        endDate.setHours(23,59,59,999);
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= startDate && orderDate <= endDate;
        });
        startDate = null; // Skip the generic filter below
      }

      if (startDate) {
        filtered = filtered.filter(order => new Date(order.createdAt) >= startDate);
      }
    }
    
    // Only include CONFIRMED, PACKING, PACKED, SHIPPED, OUT_FOR_DELIVERY, DELIVERED
    // Exclude CANCELLED and uncompleted PENDING online payment attempts
    return filtered.filter(order => order.status !== 'CANCELLED' && order.status !== 'PENDING' && (order.paymentMethod === 'cod' || order.paymentStatus === 'PAID'));
  }, [ordersList, dateRange, customStartDate, customEndDate]);

  // Aggregate product sales
  const productSalesMap = useMemo(() => {
    const map = {};
    filteredOrders.forEach(order => {
      (order.items || []).forEach(item => {
        if (!map[item.productId]) {
          const product = products.find(p => p.id === item.productId);
          map[item.productId] = {
            id: item.productId,
            name: item.name,
            category: product ? product.category : 'Unknown',
            unitsSold: 0,
            revenue: 0,
            ordersCount: new Set(),
            stock: product ? product.stock || 'N/A' : 'N/A'
          };
        }
        map[item.productId].unitsSold += item.quantity;
        map[item.productId].revenue += (item.price * item.quantity);
        map[item.productId].ordersCount.add(order.id);
      });
    });
    return Object.values(map).map(p => ({
      ...p,
      ordersCount: p.ordersCount.size,
      avgPrice: p.unitsSold > 0 ? (p.revenue / p.unitsSold).toFixed(2) : 0
    }));
  }, [filteredOrders, products]);

  // Apply category filter to product stats
  const finalProductStats = useMemo(() => {
    if (categoryFilter === 'All') return productSalesMap;
    return productSalesMap.filter(p => p.category === categoryFilter);
  }, [productSalesMap, categoryFilter]);

  // Sort products
  const topProducts = [...finalProductStats].sort((a, b) => b.unitsSold - a.unitsSold);
  const totalRevenue = finalProductStats.reduce((sum, p) => sum + p.revenue, 0);
  const totalUnitsSold = finalProductStats.reduce((sum, p) => sum + p.unitsSold, 0);
  const topProduct = topProducts[0];

  // Chart Data: Category Distribution
  const categoryData = useMemo(() => {
    const map = {};
    finalProductStats.forEach(p => {
      map[p.category] = (map[p.category] || 0) + p.revenue;
    });
    return Object.keys(map).map(k => ({ name: k, value: map[k] }));
  }, [finalProductStats]);

  // Chart Data: Sales Trend
  const salesTrendData = useMemo(() => {
    const map = {};
    filteredOrders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString();
      if (!map[date]) map[date] = { date, revenue: 0, orders: 0 };
      map[date].revenue += order.totalAmount;
      map[date].orders += 1;
    });
    // Sort chronologically
    return Object.values(map).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [filteredOrders]);

  const categories = ['All', ...new Set(products.map(p => p.category))];

  // Exports
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(finalProductStats.map(p => ({
      'Product Name': p.name,
      'Category': p.category,
      'Units Sold': p.unitsSold,
      'Total Orders': p.ordersCount,
      'Total Revenue (₹)': parseFloat(p.revenue.toFixed(2)),
      'Average Price (₹)': parseFloat(p.avgPrice)
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Analytics");
    XLSX.writeFile(workbook, "Sales_Report.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Sales Report & Analytics", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22);
    
    doc.autoTable({
      startY: 30,
      head: [['Product Name', 'Category', 'Units Sold', 'Orders', 'Revenue (₹)', 'Avg Price (₹)']],
      body: finalProductStats.map(p => [p.name, p.category, p.unitsSold, p.ordersCount, p.revenue.toFixed(2), p.avgPrice]),
    });
    doc.save("Sales_Report.pdf");
  };

  return (
    <div style={{ padding: '24px 12px', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-dark)', fontWeight: 700 }}>Sales Analytics</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={exportToExcel} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: '#107c41', color: '#fff', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            <Download size={18} /> Export Excel
          </button>
          <button onClick={exportToPDF} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: '#d32f2f', color: '#fff', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            <Download size={18} /> Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: 'var(--white)', padding: 20, borderRadius: 'var(--radius-lg)', marginBottom: 24, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-end', border: '1px solid var(--border-light)' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-medium)', marginBottom: 8 }}>Date Range</label>
          <select value={dateRange} onChange={e => setDateRange(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', outline: 'none' }}>
            <option value="all">All Time</option>
            <option value="daily">Today</option>
            <option value="weekly">Last 7 Days</option>
            <option value="monthly">Last 30 Days</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        
        {dateRange === 'custom' && (
          <>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-medium)', marginBottom: 8 }}>Start Date</label>
              <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', outline: 'none' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-medium)', marginBottom: 8 }}>End Date</label>
              <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', outline: 'none' }} />
            </div>
          </>
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-medium)', marginBottom: 8 }}>Category</label>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', outline: 'none' }}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 24 }}>
        <div style={{ background: 'var(--white)', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, color: 'var(--text-medium)' }}><DollarSign size={20} /> <span style={{ fontWeight: 600 }}>Total Revenue</span></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-dark)' }}>₹{totalRevenue.toLocaleString()}</div>
        </div>
        <div style={{ background: 'var(--white)', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, color: 'var(--text-medium)' }}><ShoppingBag size={20} /> <span style={{ fontWeight: 600 }}>Total Orders</span></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-dark)' }}>{filteredOrders.length}</div>
        </div>
        <div style={{ background: 'var(--white)', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, color: 'var(--text-medium)' }}><Package size={20} /> <span style={{ fontWeight: 600 }}>Units Sold</span></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-dark)' }}>{totalUnitsSold}</div>
        </div>
        <div style={{ background: 'var(--white)', padding: 20, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, color: 'var(--text-medium)' }}><TrendingUp size={20} /> <span style={{ fontWeight: 600 }}>Top Product</span></div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-primary)' }}>{topProduct ? topProduct.name : 'N/A'}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: 4 }}>{topProduct ? `${topProduct.unitsSold} units` : ''}</div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        <div style={{ background: 'var(--white)', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-dark)' }}>Revenue Trend</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="date" tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <RechartsTooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="revenue" stroke="var(--green-primary)" strokeWidth={3} dot={{r: 4, fill: 'var(--green-primary)'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={{ background: 'var(--white)', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-dark)' }}>Category Share</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <RechartsTooltip formatter={value => `₹${value}`} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Products Bar Chart */}
      <div style={{ background: 'var(--white)', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', marginBottom: 24 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-dark)' }}>Top Selling Products</h3>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts.slice(0, 7)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="name" tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
              <RechartsTooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="unitsSold" fill="var(--orange-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
        <div style={{ padding: 20, borderBottom: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-dark)' }}>Detailed Product Performance</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc' }}>
              <tr>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Product</th>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Units Sold</th>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Orders</th>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Revenue</th>
                <th style={{ padding: '12px 20px', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Avg Price</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-dark)', fontWeight: 500 }}>{p.name}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-medium)' }}>{p.category}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-dark)', fontWeight: 600 }}>{p.unitsSold}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-medium)' }}>{p.ordersCount}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--green-dark)', fontWeight: 700 }}>₹{p.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td style={{ padding: '16px 20px', fontSize: '0.9rem', color: 'var(--text-medium)' }}>₹{p.avgPrice}</td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>No sales found for this period.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminSalesReports;

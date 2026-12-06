const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export function fetchCanteens() {
  return request('/canteens');
}

export function fetchCanteenMenu(canteenId) {
  return request(`/canteens/${encodeURIComponent(canteenId)}/menu`);
}

export function createOrder(payload) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function fetchOrders({ canteenId = 'all', status = 'all', studentId = '' } = {}) {
  const params = new URLSearchParams();
  if (canteenId && canteenId !== 'all') params.set('canteenId', canteenId);
  if (status && status !== 'all') params.set('status', status);
  if (studentId && studentId.trim()) params.set('studentId', studentId.trim());

  const query = params.toString();
  return request(`/orders${query ? `?${query}` : ''}`);
}

export function fetchOrderByIdOrNumber(idOrNumber) {
  return request(`/orders/${encodeURIComponent(idOrNumber)}`);
}

export function updateOrderStatus(orderId, status) {
  return request(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
}

export function toggleMenuItemAvailability(itemId, available) {
  return request(`/menu/${itemId}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ available })
  });
}

export function resetDemoData() {
  return request('/demo/reset', {
    method: 'POST'
  });
}

function getApiUrl(): string {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (window.location.hostname === 'localhost') {
    return 'http://localhost:4000';
  }
  return '';
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function login(email: string, password: string) {
  const res = await fetch(`${getApiUrl()}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

function clearToken() {
  if (typeof window !== 'undefined') localStorage.removeItem('token');
}

export async function fetchStations() {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`${getApiUrl()}/api/stations`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearToken();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch stations');
  return data;
}

export type DataSource = 'api' | 'db';
export type DataType = 'aws' | 'ews' | 'both';

export interface DataRow {
  serviceType: 'AWS' | 'EWS';
  timestamp: string;
  dt: string;
  recordId: string | number;
  senderId: string;
  stationData: string;
}

export interface DataResponse {
  data: DataRow[];
  total: number;
  page: number;
  limit: number;
}

export async function fetchData(
  source: DataSource,
  type: DataType,
  page: number,
  limit: number,
  stationId?: string,
  stationName?: string,
  start?: string,
  end?: string
): Promise<DataResponse> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const headers = { Authorization: `Bearer ${token}` };

  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (stationId) params.set('stationId', stationId);
  if (stationName) params.set('stationName', stationName);
  if (start) params.set('start', start);
  if (end) params.set('end', end);
  const q = params.toString();

  if (source === 'api') {
    if (type === 'aws') {
      const res = await fetch(`${getApiUrl()}/api/data/aws-live?${q}`, { headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) clearToken();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch AWS live');
      return data;
    }
    if (type === 'ews') {
      const res = await fetch(`${getApiUrl()}/api/data/ews-live?${q}`, { headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) clearToken();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch EWS live');
      return data;
    }
    const [awsRes, ewsRes] = await Promise.all([
      fetch(`${getApiUrl()}/api/data/aws-live?${q}`, { headers }),
      fetch(`${getApiUrl()}/api/data/ews-live?${q}`, { headers }),
    ]);
    if (awsRes.status === 401 || ewsRes.status === 401) clearToken();
    const awsData = await awsRes.json().catch(() => ({})) as DataResponse & { error?: string };
    const ewsData = await ewsRes.json().catch(() => ({})) as DataResponse & { error?: string };
    if (!awsRes.ok) throw new Error(awsData.error || 'Failed to fetch AWS live');
    if (!ewsRes.ok) throw new Error(ewsData.error || 'Failed to fetch EWS live');
    const data = [...(awsData.data || []), ...(ewsData.data || [])];
    data.sort((a, b) => new Date(b.dt).getTime() - new Date(a.dt).getTime());
    const total = (awsData.total || 0) + (ewsData.total || 0);
    const pageOffset = (page - 1) * limit;
    return { data: data.slice(pageOffset, pageOffset + limit), total, page, limit };
  }

  if (type === 'aws') {
    const res = await fetch(`${getApiUrl()}/api/data/aws?${q}`, { headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) clearToken();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch AWS');
    return data;
  }
  if (type === 'ews') {
    const res = await fetch(`${getApiUrl()}/api/data/ews?${q}`, { headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) clearToken();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch EWS');
    return data;
  }
  const [awsRes, ewsRes] = await Promise.all([
    fetch(`${getApiUrl()}/api/data/aws?${q}`, { headers }),
    fetch(`${getApiUrl()}/api/data/ews?${q}`, { headers }),
  ]);
  if (awsRes.status === 401 || ewsRes.status === 401) clearToken();
  const awsData = await awsRes.json().catch(() => ({})) as DataResponse & { error?: string };
  const ewsData = await ewsRes.json().catch(() => ({})) as DataResponse & { error?: string };
  if (!awsRes.ok) throw new Error(awsData.error || 'Failed to fetch AWS');
  if (!ewsRes.ok) throw new Error(ewsData.error || 'Failed to fetch EWS');
  const data = [...(awsData.data || []), ...(ewsData.data || [])];
  data.sort((a, b) => new Date(b.dt).getTime() - new Date(a.dt).getTime());
  const total = (awsData.total || 0) + (ewsData.total || 0);
  const pageOffset = (page - 1) * limit;
  return { data: data.slice(pageOffset, pageOffset + limit), total, page, limit };
}

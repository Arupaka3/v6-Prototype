const STORAGE_KEY = 'prototype_db';
const AUTH_KEY = 'prototype_session';

type Row = Record<string, any>;

function loadDB(): Record<string, Row[]> {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch { /* ignore */ }
  return {};
}

function saveDB(db: Record<string, Row[]>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getTable(name: string): Row[] {
  return loadDB()[name] || [];
}

function setTable(name: string, rows: Row[]) {
  const db = loadDB();
  db[name] = rows;
  saveDB(db);
}

let authCallbacks: ((event: string, session: any) => void)[] = [];

function getStoredSession() {
  try {
    const data = localStorage.getItem(AUTH_KEY);
    if (data) return JSON.parse(data);
  } catch { /* ignore */ }
  return null;
}

function setStoredSession(session: any) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  authCallbacks.forEach(cb => cb('SIGNED_IN', session));
}

function clearStoredSession() {
  localStorage.removeItem(AUTH_KEY);
  authCallbacks.forEach(cb => cb('SIGNED_OUT', null));
}

class QueryBuilder {
  private tableName: string;
  private operation: 'select' | 'insert' | 'update' | 'delete' | 'upsert';
  private filters: Array<{ field: string; op: string; value: any }> = [];
  private _orderBy: { field: string; ascending: boolean } | null = null;
  private _limit: number | null = null;
  private _single = false;
  private _data: any = null;
  private _upsertOptions: any = null;
  private _returnData = false;

  constructor(tableName: string, operation: 'select' | 'insert' | 'update' | 'delete' | 'upsert', data?: any, options?: any) {
    this.tableName = tableName;
    this.operation = operation;
    this._data = data;
    this._upsertOptions = options;
  }

  select(_fields?: string) {
    if (this.operation !== 'select') this._returnData = true;
    return this;
  }

  eq(field: string, value: any) {
    this.filters.push({ field, op: 'eq', value });
    return this;
  }

  gte(field: string, value: any) {
    this.filters.push({ field, op: 'gte', value });
    return this;
  }

  lt(field: string, value: any) {
    this.filters.push({ field, op: 'lt', value });
    return this;
  }

  not(field: string, _op: string, _value: any) {
    this.filters.push({ field, op: 'not_null', value: null });
    return this;
  }

  order(field: string, options?: { ascending?: boolean }) {
    this._orderBy = { field, ascending: options?.ascending ?? true };
    return this;
  }

  limit(count: number) {
    this._limit = count;
    return this;
  }

  single() {
    this._single = true;
    return this;
  }

  private matchesFilters(row: Row): boolean {
    return this.filters.every(f => {
      const val = row[f.field];
      switch (f.op) {
        case 'eq': return val === f.value;
        case 'gte': return val >= f.value;
        case 'lt': return val < f.value;
        case 'not_null': return val != null;
        default: return true;
      }
    });
  }

  then(resolve: (result: { data: any; error: any }) => void, reject?: (err: any) => void) {
    try {
      let rows = getTable(this.tableName);

      switch (this.operation) {
        case 'select': {
          rows = rows.filter(r => this.matchesFilters(r));
          if (this._orderBy) {
            const { field, ascending } = this._orderBy;
            rows.sort((a, b) => {
              if (a[field] < b[field]) return ascending ? -1 : 1;
              if (a[field] > b[field]) return ascending ? 1 : -1;
              return 0;
            });
          }
          if (this._limit) rows = rows.slice(0, this._limit);
          if (this._single) {
            resolve(rows.length > 0
              ? { data: rows[0], error: null }
              : { data: null, error: { code: 'PGRST116', message: 'No rows found' } });
            return;
          }
          resolve({ data: rows, error: null });
          break;
        }

        case 'insert': {
          const items = Array.isArray(this._data) ? this._data : [this._data];
          const newRows = items.map(item => ({
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            ...item,
          }));
          setTable(this.tableName, [...rows, ...newRows]);
          resolve({ data: this._returnData ? newRows : null, error: null });
          break;
        }

        case 'update': {
          rows = rows.map(r => this.matchesFilters(r) ? { ...r, ...this._data } : r);
          setTable(this.tableName, rows);
          resolve({ data: null, error: null });
          break;
        }

        case 'delete': {
          rows = rows.filter(r => !this.matchesFilters(r));
          setTable(this.tableName, rows);
          resolve({ data: null, error: null });
          break;
        }

        case 'upsert': {
          const upsertItems = Array.isArray(this._data) ? this._data : [this._data];
          const conflictKey = this._upsertOptions?.onConflict || 'id';
          const conflictFields = conflictKey.split(',').map((f: string) => f.trim());
          const ignoreDuplicates = this._upsertOptions?.ignoreDuplicates ?? false;

          for (const item of upsertItems) {
            const idx = rows.findIndex(r =>
              conflictFields.every((f: string) => r[f] === item[f])
            );
            if (idx >= 0) {
              if (!ignoreDuplicates) rows[idx] = { ...rows[idx], ...item };
            } else {
              rows.push({ id: item.id || crypto.randomUUID(), created_at: new Date().toISOString(), ...item });
            }
          }
          setTable(this.tableName, rows);
          resolve({ data: null, error: null });
          break;
        }
      }
    } catch (e) {
      if (reject) reject(e);
      else resolve({ data: null, error: e });
    }
  }
}

export const supabase = {
  auth: {
    getSession: () => Promise.resolve({ data: { session: getStoredSession() } }),

    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      authCallbacks.push(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authCallbacks = authCallbacks.filter(cb => cb !== callback);
            },
          },
        },
      };
    },

    signUp: ({ email }: { email: string; password: string }) => {
      const session = { user: { id: 'prototype-user-001', email }, access_token: 'mock' };
      setStoredSession(session);
      return Promise.resolve({ data: { user: session.user, session }, error: null });
    },

    signInWithPassword: ({ email }: { email: string; password: string }) => {
      const session = { user: { id: 'prototype-user-001', email }, access_token: 'mock' };
      setStoredSession(session);
      return Promise.resolve({ error: null });
    },

    signOut: () => {
      clearStoredSession();
      return Promise.resolve({ error: null });
    },

    updateUser: (_updates: any) => Promise.resolve({ error: null }),
  },

  from: (table: string) => ({
    select: (_fields?: string) => new QueryBuilder(table, 'select'),
    insert: (data: any) => new QueryBuilder(table, 'insert', data),
    update: (data: any) => new QueryBuilder(table, 'update', data),
    delete: () => new QueryBuilder(table, 'delete'),
    upsert: (data: any, options?: any) => new QueryBuilder(table, 'upsert', data, options),
  }),

  rpc: (fn: string, params: any) => {
    if (fn === 'upsert_my_item') {
      const rows = getTable('my_items');
      const existing = rows.find(r => r.user_id === params.p_user_id && r.name === params.p_name);
      if (existing) {
        existing.use_count = (existing.use_count || 0) + 1;
      } else {
        rows.push({
          id: crypto.randomUUID(),
          user_id: params.p_user_id,
          name: params.p_name,
          category: params.p_category || 'その他',
          use_count: 1,
          created_at: new Date().toISOString(),
        });
      }
      setTable('my_items', rows);
    }
    return Promise.resolve({ data: null, error: null });
  },
};

import { seedIfNeeded } from '../data/sampleData';
seedIfNeeded();

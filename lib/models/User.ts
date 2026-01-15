import { supabase } from '../supabase';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'accountant' | 'viewer';
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export const UserModel = {
  async create(data: Partial<User>): Promise<User> {
    const { generateId } = require('../auth');
    const id = generateId();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('users')
      .insert({
        id,
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role || 'viewer',
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (error) throw error;
    return data as User;
  },

  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return data as User;
  },

  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) return null;
    return data as User;
  },

  async updateLastLogin(id: string): Promise<void> {
    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', id);
  },

  async findAll(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as User[];
  },
};
